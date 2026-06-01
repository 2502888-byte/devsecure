// ============================================================
//  DevSecure — api.js
//  What this file does: all communication with the backend
//  is written here in one place. Every page imports from here.
//  Think of it as the PHONE that calls the backend server.
// ============================================================

import axios from "axios";

// Backend is running on port 5000
const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// ── INTERCEPTOR ───────────────────────────────────────────────
// Before every request, automatically attach the JWT token
// So we don't have to manually add it on every single call
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── AUTH CALLS ────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser    = (data) => API.post("/auth/login", data);
export const getProfile   = ()     => API.get("/auth/profile");

// ── SCANNER CALLS ─────────────────────────────────────────────
export const analyzeCode  = (data) => API.post("/analyze", data);
export const getHistory   = ()     => API.get("/analyze/history");
export const getReport    = (id)   => API.get(`/analyze/report/${id}`);
