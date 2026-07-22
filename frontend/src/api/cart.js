import { apiFetch } from "./client";

export const getCartRequest = () => apiFetch("/cart");

export const addToCartRequest = (listingId, qty = 1) =>
  apiFetch("/cart", { method: "POST", body: { listingId, qty } });

export const updateCartItemRequest = (listingId, qty) =>
  apiFetch(`/cart/${listingId}`, { method: "PUT", body: { qty } });

export const removeFromCartRequest = (listingId) =>
  apiFetch(`/cart/${listingId}`, { method: "DELETE" });
