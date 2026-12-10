export class ApiError extends Error {
  constructor(message, status = 0, code = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function fallbackMessage(status) {
  if (status === 400) return "Some of the information is invalid. Please check your entries.";
  if (status === 401) return "Your session is invalid or has expired. Please log in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "The requested information could not be found.";
  if (status === 409) return "This request conflicts with an existing record.";
  if (status === 413) return "The submitted data is too large.";
  if (status >= 500) return "Something went wrong on the server. Please try again later.";
  return `Request failed (HTTP ${status}). Please try again.`;
}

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
    throw new ApiError("Cannot connect to LendLoop. Check your internet connection and make sure the backend is running.");
  }

  const responseText = await response.text();
  let payload = {};
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      payload = { message: responseText.startsWith("<") ? "" : responseText };
    }
  }

  if (!response.ok) {
    if (token && response.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("lendloop:session-expired"));
    }
    throw new ApiError(
      typeof payload.message === "string" && payload.message.trim()
        ? payload.message
        : fallbackMessage(response.status),
      response.status,
      payload.code || null
    );
  }

  return payload;
}

function buildQuery(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim()) {
      params.set(key, String(value).trim());
    }
  });
  return params.toString();
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  verifyEmail: (token) => request("/api/auth/verify-email", { method: "POST", body: { token } }),
  resendVerification: (email) => request("/api/auth/resend-verification", { method: "POST", body: { email } }),
  getItems: (token, filters = {}) => {
    const query = buildQuery(filters);
    return request(`/api/items${query ? `?${query}` : ""}`, { token });
  },
  searchItems: (token, filters = {}) => {
    const query = buildQuery(filters);
    return request(`/api/items/search${query ? `?${query}` : ""}`, { token });
  },
  getItem: (token, id) => request(`/api/items/${encodeURIComponent(id)}`, { token }),
  getMyItems: (token) => request("/api/items/mine", { token }),
  archiveItem: (token, id) => request(`/api/items/${encodeURIComponent(id)}`, { method: "DELETE", token }),
  createItem: (token, payload) => request("/api/items", { method: "POST", body: payload, token }),
  updateItem: (token, id, payload) => request(`/api/items/${encodeURIComponent(id)}`, { method: "PATCH", body: payload, token }),
  createBorrowRequest: (token, payload) => request("/api/borrow-requests", { method: "POST", body: payload, token }),
  getBorrowRequests: (token) => request("/api/borrow-requests", { token }),
  updateBorrowRequestStatus: (token, requestId, status) => request(`/api/borrow-requests/${encodeURIComponent(requestId)}/status`, { method: "PATCH", body: { status }, token }),
  updateBorrowReturn: (token, requestId, action) => request(`/api/borrow-requests/${encodeURIComponent(requestId)}/return`, { method: "PATCH", body: { action }, token }),
  createChat: (token, recipientId, itemId) => request("/api/chats", { method: "POST", body: { recipientId, ...(itemId ? { itemId } : {}) }, token }),
  getChats: (token) => request("/api/chats", { token }),
  getChatMessages: (token, chatId) => request(`/api/chats/${encodeURIComponent(chatId)}/messages`, { token }),
  sendChatMessage: (token, chatId, content) => request(`/api/chats/${encodeURIComponent(chatId)}/messages`, { method: "POST", body: { content }, token }),
  getNotifications: (token) => request("/api/notifications", { token }),
  markNotificationRead: (token, id) => request(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH", token }),
  markAllNotificationsRead: (token) => request("/api/notifications/read-all", { method: "PATCH", token }),
  getMyCreditScore: (token) => request("/api/credit-score/me", { token }),
  getMyRewards: (token) => request("/api/rewards/me", { token }),
  submitReport: (token, payload) => request("/api/reports", { method: "POST", body: payload, token }),
  getReports: (token) => request("/api/reports", { token }),
  updateReportStatus: (token, id, status, notes = "") => request(`/api/reports/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status, notes }, token })
};
