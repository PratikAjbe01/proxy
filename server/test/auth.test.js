// server/tests/auth.test.js
import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../index.js';
import { User } from '../models/User.js';


beforeAll(async () => {
  const testDbUri = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-attendance-test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testDbUri);
  }
});

// Clean up datcabase after all tests finish
afterAll(async () => {
  await User.deleteMany({});
  await mongoose.connection.close();
});

describe('Module 2: Authentication & User Scenarios', () => {
  const validStudent = {
    name: 'Pratik Test',
    email: 'pratik.test@example.com',
    password: 'Password123!',
    role: 'student',
    rollNumber: 'MCA2026'
  };

  const validFaculty = {
    name: 'Dr. Sharma',
    email: 'sharma.faculty@example.com',
    password: 'SecurePass456!',
    role: 'faculty'
  };

  let studentCookie; // To persist the session token for protected routes

  describe('1. Signup Scenarios (POST /api/auth/signup)', () => {
    it('Should successfully register a new student', async () => {
      const res = await request(app).post('/api/auth/signup').send(validStudent);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(validStudent.email);
      expect(res.body.user).not.toHaveProperty('password'); 
      expect(res.headers['set-cookie']).toBeDefined(); 
    });

    it('Should successfully register a new faculty member', async () => {
      const res = await request(app).post('/api/auth/signup').send(validFaculty);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('faculty');
    });

    it('Should fail if required fields are missing', async () => {
      const res = await request(app).post('/api/auth/signup').send({
        email: 'incomplete@example.com' 
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/required/i);
    });

    it('Should fail if email is already registered', async () => {
      const res = await request(app).post('/api/auth/signup').send(validStudent);
      
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('User already exists');
    });
  });

  describe('2. Login Scenarios (POST /api/auth/login)', () => {
    it('Should successfully log in with correct credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: validStudent.email,
        password: validStudent.password,
        role: validStudent.role
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.headers['set-cookie']).toBeDefined();
      
      // Save cookie for subsequent protected route 
      studentCookie = res.headers['set-cookie'];
    });

    it('Should fail with an incorrect password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: validStudent.email,
        password: 'WrongPassword!!!'
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid credentials!');
    });

    it('Should fail with an unregistered email', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('Should block a Student trying to log in as Faculty (Role Enforcement)', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: validStudent.email,
        password: validStudent.password,
        role: 'faculty' // Student trying to access faculty portal
      });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Account mismatch/i);
    });
  });

  describe('3. Protected Routes & Middleware Scenarios (GET /api/auth/check)', () => {
    it('Should access protected route successfully with a valid token cookie', async () => {
      const res = await request(app)
        .get('/api/auth/check')
        .set('Cookie', studentCookie); // Inject the saved JWT

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(validStudent.email);
    });

    it('Should deny access if no token is provided', async () => {
      const res = await request(app).get('/api/auth/check');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/No token provided/i);
    });

    it('Should deny access if token is invalid or tampered with', async () => {
      const res = await request(app)
        .get('/api/auth/check')
        .set('Cookie', ['token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid_payload.signature']);

      expect(res.status).toBe(401); // Or 500 depending on how jwt.verify error is caught
      expect(res.body.success).toBe(false);
    });
  });

  describe('4. Logout Scenarios (POST /api/auth/logout)', () => {
    it('Should successfully log out and clear the cookie', async () => {
      const res = await request(app).post('/api/auth/logout');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      
      // Verify cookie is cleared (max-age=0 or expires in past)
      const cookieHeader = res.headers['set-cookie'][0];
      expect(cookieHeader).toMatch(/token=;/);
    });
  });
});