export class ApiError extends Error {
  constructor(message, status = 0, code = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const SESSION_KEY = "ll_session";
const mockUsers = [{
  id: "mock-user-1",
  fullName: "Alyssa Sy",
  email: "alyssa.sy@adnu.edu.ph",
  password: "password123",
  role: "STUDENT"
}];
const mockItems = [
  {
    _id: "mock-item-1",
    title: "MacBook Air M1",
    description: "A reliable laptop in excellent condition for presentations, coding, or campus work.",
    category: "Electronics",
    condition: "LIKE_NEW",
    dailyRate: 120,
    status: "AVAILABLE",
    owner: { _id: "mock-owner-1", fullName: "Miguel Santos" },
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    _id: "mock-item-2",
    title: "Sony WH-1000XM4",
    description: "Noise-cancelling headphones with a carrying case and charging cable.",
    category: "Electronics",
    condition: "GOOD",
    dailyRate: 60,
    status: "AVAILABLE",
    owner: { _id: "mock-owner-2", fullName: "Bea Mendoza" },
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    _id: "mock-item-3",
    title: "Fujifilm X-T20",
    description: "Mirrorless camera with two lenses for photography projects and campus events.",
    category: "Photography",
    condition: "GOOD",
    dailyRate: 200,
    status: "AVAILABLE",
    owner: { _id: "mock-owner-3", fullName: "Paolo Reyes" },
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    _id: "mock-item-4",
    title: "Scientific Calculator",
    description: "Casio class calculator in working condition with a spare set of batteries.",
    category: "School supplies",
    condition: "LIKE_NEW",
    dailyRate: 25,
    status: "AVAILABLE",
    owner: { _id: "mock-owner-1", fullName: "Miguel Santos" },
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];
let nextMockId = 100;

export function getSession() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function setSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

function useMock() {
  return new URLSearchParams(window.location.search).get("mock") === "1" ||
    localStorage.getItem("ll_mock") === "1";
}

async function request(method, path, body, authenticated = false) {
  const baseUrl = (localStorage.getItem("ll_api_base") ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000").replace(/\/$/, "");
  const session = getSession();
  if (authenticated && !session?.token) {
    throw new ApiError("Sign in to continue.", 401);
  }
  const headers = { "Content-Type": "application/json" };
  if (authenticated) headers.Authorization = `Bearer ${session.token}`;
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  } catch {
    throw new ApiError("Cannot reach the LendLoop API. Make sure the backend is running.");
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      if (response.ok) throw new ApiError("The LendLoop API returned an invalid response.", response.status);
    }
  }
  if (!response.ok) {
    throw new ApiError(payload?.message || payload?.error || `Request failed with status ${response.status}`,
      response.status, payload?.code || null);
  }
  return payload && typeof payload === "object" && "data" in payload ? payload.data : payload;
}

async function mockAuth(mode, payload) {
  await new Promise((resolve) => window.setTimeout(resolve, 100));
  const email = String(payload.email || "").trim().toLowerCase();
  if (mode === "register") {
    if (!/^[a-z0-9._%+-]+@adnu\.edu\.ph$/.test(email)) {
      throw new ApiError("Only @adnu.edu.ph email addresses are allowed.");
    }
    if (mockUsers.some((user) => user.email === email)) {
      throw new ApiError("Email is already registered.", 409);
    }
    mockUsers.push({
      id: `mock-user-${mockUsers.length + 1}`,
      fullName: String(payload.fullName).trim(),
      email,
      password: String(payload.password),
      role: "STUDENT"
    });
    return { message: "Registration successful! Check your email.", email, emailSent: true };
  }
  const user = mockUsers.find((entry) => entry.email === email && entry.password === payload.password);
  if (!user) throw new ApiError("Invalid email or password.", 401);
  return {
    message: "Login successful!",
    token: `mock-token-${user.id}`,
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
  };
}

async function authenticate(mode, payload) {
  const path = mode === "register" ? "/api/auth/register" : "/api/auth/login";
  return useMock() ? mockAuth(mode, payload) : request("POST", path, payload);
}

function requireMockSession() {
  if (!getSession()?.token) throw new ApiError("Sign in to continue.", 401);
}

async function mockListItems(params = {}) {
  requireMockSession();
  await new Promise((resolve) => window.setTimeout(resolve, 100));
  const items = mockItems.filter((item) => item.status === "AVAILABLE");
  return {
    items,
    pagination: { currentPage: Number(params.page) || 1, totalPages: 1, totalItems: items.length }
  };
}

async function mockSearchItems(params = {}) {
  requireMockSession();
  await new Promise((resolve) => window.setTimeout(resolve, 100));
  const keyword = String(params.keyword || "").toLowerCase();
  const category = String(params.category || "").toLowerCase();
  const condition = String(params.condition || "");
  const items = mockItems.filter((item) => {
    const text = `${item.title} ${item.description} ${item.category}`.toLowerCase();
    return item.status === "AVAILABLE" &&
      (!keyword || text.includes(keyword)) &&
      (!category || item.category.toLowerCase() === category) &&
      (!condition || item.condition === condition);
  });
  return { count: items.length, items };
}

async function mockGetItem(id) {
  requireMockSession();
  await new Promise((resolve) => window.setTimeout(resolve, 100));
  const item = mockItems.find((entry) => entry._id === id);
  if (!item) throw new ApiError("Item not found or unavailable.", 404);
  return { item };
}

async function mockBorrowRequest(payload) {
  requireMockSession();
  await new Promise((resolve) => window.setTimeout(resolve, 100));
  if (!payload.userId || !payload.itemId || !payload.borrowDate || !payload.returnDate) {
    throw new ApiError("All fields are required.");
  }
  if (!mockItems.some((item) => item._id === payload.itemId && item.status === "AVAILABLE")) {
    throw new ApiError("Item not found or unavailable.", 404);
  }
  return { id: nextMockId++, ...payload, status: "pending" };
}

export const api = {
  get useMock() {
    return useMock();
  },
  register: (payload) => authenticate("register", payload),
  login: (payload) => authenticate("login", payload),
  listItems: (params) => {
    const query = params
      ? `?${new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]))}`
      : "";
    return useMock() ? mockListItems(params) : request("GET", `/api/items${query}`, undefined, true);
  },
  searchItems: (params) => {
    const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
    return useMock()
      ? mockSearchItems(params)
      : request("GET", `/api/items/search?${query}`, undefined, true);
  },
  getItem: (id) => useMock()
    ? mockGetItem(id)
    : request("GET", `/api/items/${encodeURIComponent(id)}`, undefined, true),
  createBorrowRequest: (payload) => useMock()
    ? mockBorrowRequest(payload)
    : request("POST", "/api/borrow-requests/request", payload, true)
};
