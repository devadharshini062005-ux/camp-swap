import { apiFetch } from "./client";

export function getListingsRequest(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v && v !== "All") params.set(k, v);
  });
  const qs = params.toString();
  return apiFetch(`/listings${qs ? `?${qs}` : ""}`, { auth: false });
}

export const getListingByIdRequest = (id) => apiFetch(`/listings/${id}`, { auth: false });

export const getMyListingsRequest = () => apiFetch("/listings/mine/all");

export const createListingRequest = (payload) =>
  apiFetch("/listings", { method: "POST", body: payload });

export const updateListingRequest = (id, payload) =>
  apiFetch(`/listings/${id}`, { method: "PUT", body: payload });

export const deleteListingRequest = (id) => apiFetch(`/listings/${id}`, { method: "DELETE" });
