import { apiFetch } from "./client";

export const registerRequest = (payload) =>
  apiFetch("/auth/register", { method: "POST", body: payload, auth: false });

export const verifyOtpRequest = (payload) =>
  apiFetch("/auth/verify-otp", { method: "POST", body: payload, auth: false });

export const resendOtpRequest = (payload) =>
  apiFetch("/auth/resend-otp", { method: "POST", body: payload, auth: false });

export const loginRequest = (payload) =>
  apiFetch("/auth/login", { method: "POST", body: payload, auth: false });

export const googleAuthRequest = (payload) =>
  apiFetch("/auth/google", { method: "POST", body: payload, auth: false });

export const getMeRequest = () => apiFetch("/auth/me");

export const updateMeRequest = (payload) => apiFetch("/auth/me", { method: "PUT", body: payload });
