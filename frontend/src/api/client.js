const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Thin wrapper around fetch: attaches the JWT (if present), sets JSON headers,
// and throws a real Error with the backend's message on non-2xx responses.
export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = localStorage.getItem("campusswap_token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    Object.assign(err, data); // preserves flags like isNewUser / needsVerification / email
    throw err;
  }

  return data;
}
