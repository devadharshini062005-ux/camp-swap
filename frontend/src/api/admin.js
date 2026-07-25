import { apiFetch } from "./client";

export const getAdminStatsRequest = () => apiFetch("/admin/stats");

export const getAllUsersRequest = () => apiFetch("/admin/users");

export const adminRemoveListingRequest = (id) => apiFetch(`/admin/listings/${id}`, { method: "DELETE" });

export const getAllOrdersRequest = () => apiFetch("/orders");

export const toggleBanUserRequest = (id) => apiFetch(`/admin/users/${id}/ban`, { method: "PUT" });

export const updateUserRoleRequest = (id, role) =>
  apiFetch(`/admin/users/${id}/role`, { method: "PUT", body: { role } });

export const updateOrderStatusRequest = (id, status) =>
  apiFetch(`/admin/orders/${id}/status`, { method: "PUT", body: { status } });
