export class ApiError extends Error {
  constructor(message, status = 0, code = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

async function request(path, { method = "GET", body, token } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  } catch {
    throw new ApiError("Cannot reach the LendLoop API. Check that the backend is running.");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new ApiError(payload.message || `Request failed (${response.status}).`, response.status, payload.code);
    throw error;
  }
  return payload;
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  verifyEmail: (token) => request("/api/auth/verify-email", { method: "POST", body: { token } }),
  getItems: (token, filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim()) params.set(key, value);
    });
    const query = params.toString();
    return request(`/api/items${query ? `?${query}` : ""}`, { token });
  },
  searchItems: (token, filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim()) params.set(key, value);
    });
    return request(`/api/items/search?${params.toString()}`, { token });
  },
  getItem: (token, id) => request(`/api/items/${encodeURIComponent(id)}`, { token }),
  createItem: (token, payload) => request("/api/items", { method: "POST", body: payload, token }),
  updateItem: (token, id, payload) => request(`/api/items/${encodeURIComponent(id)}`, { method: "PATCH", body: payload, token }),
  createBorrowRequest: (token, payload) => request("/api/borrow-requests", { method: "POST", body: payload, token }),
  getBorrowRequests: (token) => request("/api/borrow-requests", { token })
};
