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

async function request(method, path, body) {
  const baseUrl = (localStorage.getItem("ll_api_base") ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000").replace(/\/$/, "");
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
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

export const api = {
  get useMock() {
    return useMock();
  },
  register: (payload) => authenticate("register", payload),
  login: (payload) => authenticate("login", payload)
};
