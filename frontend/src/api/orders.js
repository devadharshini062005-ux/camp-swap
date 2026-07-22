import { apiFetch } from "./client";

export const placeOrderRequest = (payload) => apiFetch("/orders", { method: "POST", body: payload });

export const getMyOrdersRequest = () => apiFetch("/orders/mine");
