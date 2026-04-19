const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const buildHeaders = (token) => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const registerUser = async (userData) => {
  const res = await fetch(`${API_URL}/auth/register`, {
    method:  "POST",
    headers: buildHeaders(),
    body:    JSON.stringify(userData),
  });
  return handleResponse(res);
};

export const loginUser = async (email, password, role) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method:  "POST",
    headers: buildHeaders(),
    body:    JSON.stringify({ email, password, role }),
  });
  return handleResponse(res);
};

export const logoutUser = async (token) => {
  const res = await fetch(`${API_URL}/auth/logout`, {
    method: "POST",
    headers: buildHeaders(token),
    credentials: "include",
  });
  return res.json();
};

/**
 * FIX #1 — was calling /auth/check (does not exist).
 * Correct endpoint is /auth/me. This is called on every page load
 * to rehydrate auth state from a persisted token.
 */
export const checkAuthStatus = async (token) => {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: buildHeaders(token),
  });
  return handleResponse(res);
};

export const checkSetup = async () => {
  const res = await fetch(`${API_URL}/auth/check-setup`, {
    headers: buildHeaders(),
  });
  return handleResponse(res);
};

export const setupAdmin = async (formData) => {
  const res = await fetch(`${API_URL}/auth/setup`, {
    method:  "POST",
    headers: buildHeaders(),
    body:    JSON.stringify(formData),
  });
  return handleResponse(res);
};

// ─── Admin ────────────────────────────────────────────────────────────────────

export const adminAPI = {
  getDashboard:   (token) =>
    fetch(`${API_URL}/admin/dashboard`, { headers: buildHeaders(token) }).then(handleResponse),

  // Students
  getStudents:    (token) =>
    fetch(`${API_URL}/admin/students`, { headers: buildHeaders(token) }).then(handleResponse),
  createStudent:  (token, body) =>
    fetch(`${API_URL}/admin/students`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  updateStudent:  (token, id, body) =>
    fetch(`${API_URL}/admin/students/${id}`, { method: "PUT", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  deleteStudent:  (token, id) =>
    fetch(`${API_URL}/admin/students/${id}`, { method: "DELETE", headers: buildHeaders(token) }).then(handleResponse),

  // Faculty
  getFaculty:     (token) =>
    fetch(`${API_URL}/admin/faculty`, { headers: buildHeaders(token) }).then(handleResponse),
  createFaculty:  (token, body) =>
    fetch(`${API_URL}/admin/faculty`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  updateFaculty:  (token, id, body) =>
    fetch(`${API_URL}/admin/faculty/${id}`, { method: "PUT", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  deleteFaculty:  (token, id) =>
    fetch(`${API_URL}/admin/faculty/${id}`, { method: "DELETE", headers: buildHeaders(token) }).then(handleResponse),

  // Subjects
  getSubjects:    (token) =>
    fetch(`${API_URL}/admin/subjects`, { headers: buildHeaders(token) }).then(handleResponse),
  createSubject:  (token, body) =>
    fetch(`${API_URL}/admin/subjects`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  updateSubject:  (token, id, body) =>
    fetch(`${API_URL}/admin/subjects/${id}`, { method: "PUT", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  deleteSubject:  (token, id) =>
    fetch(`${API_URL}/admin/subjects/${id}`, { method: "DELETE", headers: buildHeaders(token) }).then(handleResponse),

  // Classes
  getClasses:     (token) =>
    fetch(`${API_URL}/admin/classes`, { headers: buildHeaders(token) }).then(handleResponse),
  createClass:    (token, body) =>
    fetch(`${API_URL}/admin/classes`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  updateClass:    (token, id, body) =>
    fetch(`${API_URL}/admin/classes/${id}`, { method: "PUT", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  deleteClass:    (token, id) =>
    fetch(`${API_URL}/admin/classes/${id}`, { method: "DELETE", headers: buildHeaders(token) }).then(handleResponse),

  getReports:     (token) =>
    fetch(`${API_URL}/admin/reports`, { headers: buildHeaders(token) }).then(handleResponse),
  enrollStudent: (token, classId, studentId) =>
    fetch(`${API_URL}/admin/classes/${classId}/enroll`, {
      method: "POST",
      headers: buildHeaders(token),
      body: JSON.stringify({ studentId }),
    }).then(handleResponse),
};

// ─── Faculty ──────────────────────────────────────────────────────────────────

export const facultyAPI = {
  getMyClasses:   (token) =>
    fetch(`${API_URL}/faculty/my-classes`, { headers: buildHeaders(token) }).then(handleResponse),
  getClassById:   (token, id) =>
    fetch(`${API_URL}/faculty/my-classes/${id}`, { headers: buildHeaders(token) }).then(handleResponse),
  createClass:    (token, body) =>
    fetch(`${API_URL}/faculty/my-classes`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  updateClass:    (token, id, body) =>
    fetch(`${API_URL}/faculty/my-classes/${id}`, { method: "PUT", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  deleteClass:    (token, id) =>
    fetch(`${API_URL}/faculty/my-classes/${id}`, { method: "DELETE", headers: buildHeaders(token) }).then(handleResponse),

  removeStudentFromSession: (token, sessionId, studentId) =>
    fetch(`${API_URL}/faculty/session/${sessionId}/student/${studentId}`, { 
      method: "DELETE", 
      headers: buildHeaders(token) 
    }).then(handleResponse),

  getSubjects:    (token) =>
    fetch(`${API_URL}/faculty/subjects`, { headers: buildHeaders(token) }).then(handleResponse),
  getAllStudents:  (token) =>
    fetch(`${API_URL}/faculty/students`, { headers: buildHeaders(token) }).then(handleResponse),

  startSession:   (token, body) =>
    fetch(`${API_URL}/faculty/start-session`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  endSession:     (token, body) =>
    fetch(`${API_URL}/faculty/end-session`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
  getSessions:    (token) =>
    fetch(`${API_URL}/faculty/sessions`, { headers: buildHeaders(token) }).then(handleResponse),
  getReports:     (token) =>
    fetch(`${API_URL}/faculty/reports`, { headers: buildHeaders(token) }).then(handleResponse),
  addStudent: (token, classId, studentId) =>
    fetch(`${API_URL}/faculty/my-classes/${classId}/students`, {
      method: "POST",
      headers: buildHeaders(token),
      body: JSON.stringify({ studentId }),
    }).then(handleResponse),
};


// ─── Student ──────────────────────────────────────────────────────────────────

export const studentAPI = {
  getDashboard:       (token) =>
    fetch(`${API_URL}/student/dashboard`, { headers: buildHeaders(token) }).then(handleResponse),
  getAttendanceHistory: (token) =>
    fetch(`${API_URL}/student/attendance-history`, { headers: buildHeaders(token) }).then(handleResponse),
  markAttendance:     (token, body) =>
    fetch(`${API_URL}/attendance/mark`, { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) }).then(handleResponse),
};