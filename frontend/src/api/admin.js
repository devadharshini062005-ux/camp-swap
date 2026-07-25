import { apiFetch } from "./client";

export const getAdminStatsRequest = () => apiFetch("/admin/stats");

export const getAllUsersRequest = () => apiFetch("/admin/users");

export const adminRemoveListingRequest = (id) => apiFetch(`/admin/listings/${id}`, { method: "DELETE" });

export const getAllOrdersRequest = () => apiFetch("/orders"); // admin-only route, already protected on the backend
