import { apiFetch } from "./client";

export const getMyThreadsRequest = () => apiFetch("/messages");

export const getThreadRequest = (listingId, otherUserId) =>
  apiFetch(`/messages/${listingId}/${otherUserId}`);

export const sendMessageRequest = (payload) => apiFetch("/messages", { method: "POST", body: payload });
