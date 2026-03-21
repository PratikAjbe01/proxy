const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const buildHeaders = (token) => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const getAllStudents = async (token) => {
  const res = await fetch(`${API_URL}/admin/students`, {
    headers: buildHeaders(token),
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const createSubject = async (payload, token) => {
  const res = await fetch(`${API_URL}/admin/subjects`, {
    method: "POST",
    headers: buildHeaders(token),
    credentials: "include",
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const createClass = async (payload, token) => {
  const res = await fetch(`${API_URL}/admin/classes`, {
    method: "POST",
    headers: buildHeaders(token),
    credentials: "include",
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};