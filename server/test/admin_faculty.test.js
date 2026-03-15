import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../index.js';
import { User } from '../models/User.js';
import { Subject } from '../models/Subject.js';
import { Class } from '../models/Class.js';

describe('Module 3: Academic Administrationc & Faculty Dashboard', () => {
  let adminCookie, facultyCookie, studentCookie;
  let subjectId, facultyId;

// Change the start of beforeAll to include a higher timeout
  beforeAll(async () => {
    await User.deleteMany({});
    await Subject.deleteMany({});
    await Class.deleteMany({});

    // 1. Create a set of users for testing roles
    const admin = await request(app).post('/api/auth/signup').send({
      name: 'Admin User', email: 'admin@college.com', password: 'password123', role: 'admin'
    });
    adminCookie = admin.headers['set-cookie'];

    const faculty = await request(app).post('/api/auth/signup').send({
      name: 'Dr. Smith', email: 'smith@college.com', password: 'password123', role: 'faculty'
    });
    facultyCookie = faculty.headers['set-cookie'];
    facultyId = faculty.body.user._id;

    const student = await request(app).post('/api/auth/signup').send({
      name: 'John Doe', email: 'john@student.com', password: 'password123', role: 'student'
    });
    studentCookie = student.headers['set-cookie'];
  }, 15000); // <--- Add this 15-second timeout here

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('1. Subject Creation (POST /api/admin/subjects)', () => {
    it('Should allow Admin to create a subject', async () => {
      const res = await request(app)
        .post('/api/admin/subjects')
        .set('Cookie', adminCookie)
        .send({ name: 'Computer Science', code: 'CS101' });

      expect(res.status).toBe(201);
      expect(res.body.subject.name).toBe('Computer Science');
      subjectId = res.body.subject._id;
    });

    it('Should block Faculty from creating a subject', async () => {
      const res = await request(app)
        .post('/api/admin/subjects')
        .set('Cookie', facultyCookie)
        .send({ name: 'Illegal Subject', code: 'ILL101' });

      expect(res.status).toBe(403);
    });
  });

  describe('2. Class Creation (POST /api/admin/classes)', () => {
    it('Should allow Admin to create a class and assign faculty', async () => {
      const res = await request(app)
        .post('/api/admin/classes')
        .set('Cookie', adminCookie)
        .send({
          name: 'MCA',
          section: 'A',
          curriculum: [{ subject: subjectId, faculty: facultyId }]
        });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('MCA');
    });

    it('Should fail if Admin tries to create duplicate Class/Section', async () => {
      const res = await request(app)
        .post('/api/admin/classes')
        .set('Cookie', adminCookie)
        .send({ name: 'MCA', section: 'A' });

      expect(res.status).toBe(400); // Mongoose unique index should trigger
    });
  });

  describe('3. Faculty Dashboard (GET /api/faculty/my-classes)', () => {
    it('Should return ONLY the classes assigned to the specific faculty', async () => {
      const res = await request(app)
        .get('/api/faculty/my-classes')
        .set('Cookie', facultyCookie);

      expect(res.status).toBe(200);
      expect(res.body.assignedClasses).toHaveLength(1);
      expect(res.body.assignedClasses[0].className).toBe('MCA - A');
    });

    it('Should return an empty list if faculty has no assignments', async () => {
        // Create a new teacher with no classes
        const newFaculty = await request(app).post('/api/auth/signup').send({
            name: 'Dr. NoClass', email: 'noclass@college.com', password: 'password123', role: 'faculty'
        });
        const newFacultyCookie = newFaculty.headers['set-cookie'];

        const res = await request(app)
            .get('/api/faculty/my-classes')
            .set('Cookie', newFacultyCookie);

        expect(res.status).toBe(200);
        expect(res.body.assignedClasses).toHaveLength(0);
    });
  });
});