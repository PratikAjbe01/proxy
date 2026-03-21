const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const buildHeaders = (token) => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

// ─── Faculty ─────────────────────────────────────────────────────────────────

export const getFacultyClasses = async (token) => {
  const res = await fetch(`${API_URL}/faculty/my-classes`, {
    headers: buildHeaders(token),
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const startAttendanceSession = async (classId, subjectId, token) => {
  const res = await fetch(`${API_URL}/faculty/start-session`, {
    method: "POST",
    headers: buildHeaders(token),
    credentials: "include",
    body: JSON.stringify({ classId, subjectId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const endAttendanceSession = async (sessionId, token) => {
  const res = await fetch(`${API_URL}/faculty/end-session`, {
    method: "POST",
    headers: buildHeaders(token),
    credentials: "include",
    body: JSON.stringify({ sessionId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const getFacultyReports = async (token) => {
  const res = await fetch(`${API_URL}/faculty/reports`, {
    headers: buildHeaders(token),
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

// ─── Student ──────────────────────────────────────────────────────────────────

export const markAttendance = async (sessionId, qrToken, token) => {
  const res = await fetch(`${API_URL}/attendance/mark`, {
    method: "POST",
    headers: buildHeaders(token),
    credentials: "include",
    body: JSON.stringify({ sessionId, qrToken }),
  });
  const data = await res.json();
  // Don't throw — we want to handle the response messages in the UI
  return { ok: res.ok, status: res.status, data };
};

export const getStudentAttendanceHistory = async (token) => {
  const res = await fetch(`${API_URL}/student/attendance-history`, {
    headers: buildHeaders(token),
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const getStudentDashboardData = async (token) => {
  const res = await fetch(`${API_URL}/student/dashboard`, {
    headers: buildHeaders(token),
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};