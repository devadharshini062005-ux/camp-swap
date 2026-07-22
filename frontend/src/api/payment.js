import { apiFetch } from "./client";

export const createRazorpayOrderRequest = () => apiFetch("/payment/create-order", { method: "POST" });

export const verifyPaymentRequest = (payload) =>
  apiFetch("/payment/verify", { method: "POST", body: payload });