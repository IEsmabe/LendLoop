export class ApiError extends Error {
    status;
    code;
    constructor(message, status = 0, code = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }
}
const SESSION_KEY = "ll_session";
const DEFAULT_BASE_URL = "http://localhost:5000";
function getBaseUrl() {
    return (localStorage.getItem("ll_api_base") ||
        import.meta.env.VITE_API_BASE_URL ||
        DEFAULT_BASE_URL).replace(/\/$/, "");
}
function isMockForced() {
    return (new URLSearchParams(window.location.search).get("mock") === "1" ||
        localStorage.getItem("ll_mock") === "1");
}
export function getSession() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw)
        return null;
    try {
        return JSON.parse(raw);
    }
    catch {
        localStorage.removeItem(SESSION_KEY);
        return null;
    }
}
export function setSession(session) {
    if (session)
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else
        localStorage.removeItem(SESSION_KEY);
}
async function request(method, path, body) {
    const session = getSession();
    const headers = { "Content-Type": "application/json" };
    if (session?.token)
        headers.Authorization = `Bearer ${session.token}`;
    let response;
    try {
        response = await fetch(`${getBaseUrl()}${path}`, {
            method,
            headers,
            ...(body === undefined || method === "GET" ? {} : { body: JSON.stringify(body) })
        });
    }
    catch {
        throw new ApiError("Cannot reach the LendLoop API. Make sure the backend is running.");
    }
    const text = await response.text();
    let payload = null;
    if (text) {
        try {
            payload = JSON.parse(text);
        }
        catch {
            if (response.ok) {
                throw new ApiError("The LendLoop API returned an invalid response.", response.status);
            }
        }
    }
    if (!response.ok) {
        const data = payload;
        throw new ApiError(data?.message || data?.error || `Request failed with status ${response.status}`, response.status, data?.code || null);
    }
    if (payload && typeof payload === "object" && "data" in payload) {
        return payload.data;
    }
    return payload;
}
const mockUsers = [
    {
        id: "mock-user-1",
        fullName: "Alyssa Sy",
        email: "alyssa.sy@adnu.edu.ph",
        role: "STUDENT",
        password: "password123"
    }
];
const mockOwner = { _id: "mock-owner-1", fullName: "Miguel Santos" };
const mockItems = [
    {
        _id: "mock-item-1", title: "MacBook Air M1",
        description: "A reliable laptop in excellent condition for presentations, coding, or campus work.",
        category: "Electronics", condition: "LIKE_NEW", dailyRate: 120, status: "AVAILABLE",
        owner: mockOwner, createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
        _id: "mock-item-2", title: "Sony WH-1000XM4",
        description: "Noise-cancelling headphones with a carrying case and charging cable.",
        category: "Electronics", condition: "GOOD", dailyRate: 60, status: "AVAILABLE",
        owner: { _id: "mock-owner-2", fullName: "Bea Mendoza" },
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
    },
    {
        _id: "mock-item-3", title: "Fujifilm X-T20",
        description: "Mirrorless camera with two lenses for photography projects and campus events.",
        category: "Photography", condition: "GOOD", dailyRate: 200, status: "AVAILABLE",
        owner: { _id: "mock-owner-3", fullName: "Paolo Reyes" },
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
    },
    {
        _id: "mock-item-4", title: "Scientific Calculator",
        description: "Casio class calculator in working condition with a spare set of batteries.",
        category: "School supplies", condition: "LIKE_NEW", dailyRate: 25, status: "AVAILABLE",
        owner: mockOwner, createdAt: new Date(Date.now() - 86400000).toISOString()
    }
];
const mockNotifications = [
    {
        id: "mock-notif-1", type: "BORROW_APPROVED", title: "Your request was approved",
        message: "Miguel approved your request for “Scientific Calculator”.",
        isRead: false, createdAt: new Date(Date.now() - 12 * 60000).toISOString()
    },
    {
        id: "mock-notif-2", type: "DUE_REMINDER", title: "Upcoming return date",
        message: "Your calculator is due tomorrow at 5:00 PM.",
        isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
        id: "mock-notif-3", type: "REWARD", title: "You earned 50 Loop Points",
        message: "On-time returns build your score and unlock badges.",
        isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString()
    }
];
const mockBorrowRequests = [];
const mockReports = [];
let nextMockId = 100;
function mockError(message, status = 400) {
    throw new ApiError(message, status);
}
async function mockRequest(method, path, body) {
    await new Promise((resolve) => window.setTimeout(resolve, 200));
    const url = new URL(path, window.location.origin);
    const data = body || {};
    let result;
    if (url.pathname === "/api/auth/register" && method === "POST") {
        const email = String(data.email || "").trim().toLowerCase();
        if (!data.fullName || !email || !data.password)
            mockError("Please complete all required fields.");
        if (!/^[a-z0-9._%+-]+@adnu\.edu\.ph$/.test(email))
            mockError("Only @adnu.edu.ph email addresses are allowed.");
        if (String(data.password).length < 8)
            mockError("Password must contain at least 8 characters.");
        if (mockUsers.some((user) => user.email === email))
            mockError("Email is already registered.", 409);
        mockUsers.push({
            id: `mock-user-${nextMockId++}`,
            fullName: String(data.fullName).trim(),
            email,
            role: "STUDENT",
            password: String(data.password)
        });
        result = { message: "Registration successful! Check your email.", email, emailSent: true };
    }
    else if (url.pathname === "/api/auth/login" && method === "POST") {
        const user = mockUsers.find((entry) => entry.email === String(data.email || "").trim().toLowerCase());
        if (!user || user.password !== data.password)
            mockError("Invalid email or password.", 401);
        result = {
            message: "Login successful!",
            token: `mock-token-${user.id}`,
            user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
        };
    }
    else if (url.pathname === "/api/items/search" && method === "GET") {
        const keyword = (url.searchParams.get("keyword") || "").toLowerCase();
        const category = (url.searchParams.get("category") || "").toLowerCase();
        const condition = url.searchParams.get("condition") || "";
        const items = mockItems.filter((item) => {
            const text = `${item.title} ${item.description} ${item.category}`.toLowerCase();
            return item.status === "AVAILABLE" &&
                (!keyword || text.includes(keyword)) &&
                (!category || item.category.toLowerCase() === category) &&
                (!condition || item.condition === condition);
        });
        result = { count: items.length, items };
    }
    else if (url.pathname === "/api/items" && method === "GET") {
        result = { items: mockItems.filter((item) => item.status === "AVAILABLE"), pagination: { currentPage: 1, totalPages: 1, totalItems: mockItems.length, limit: 50 } };
    }
    else if (url.pathname === "/api/items" && method === "POST") {
        const item = {
            _id: `mock-item-${nextMockId++}`,
            title: String(data.title),
            description: String(data.description),
            category: String(data.category),
            condition: data.condition,
            dailyRate: Number(data.dailyRate),
            status: "AVAILABLE",
            owner: { _id: "mock-user-1", fullName: "Alyssa Sy" },
            createdAt: new Date().toISOString()
        };
        mockItems.unshift(item);
        result = { message: "Item listing created successfully.", item };
    }
    else if (url.pathname.startsWith("/api/items/") && method === "GET") {
        const item = mockItems.find((entry) => entry._id === decodeURIComponent(url.pathname.split("/").pop() || ""));
        if (!item)
            mockError("Item not found or unavailable.", 404);
        result = { message: "Item retrieved successfully.", item };
    }
    else if (url.pathname.startsWith("/api/items/") && method === "PUT") {
        const item = mockItems.find((entry) => entry._id === decodeURIComponent(url.pathname.split("/").pop() || ""));
        if (!item)
            mockError("Item not found.", 404);
        Object.assign(item, data);
        result = { message: "Item updated successfully.", item };
    }
    else if (url.pathname === "/api/borrow-requests/request" && method === "POST") {
        if (!data.userId || !data.itemId || !data.borrowDate || !data.returnDate)
            mockError("All fields are required.");
        const request = { id: nextMockId++, ...data, status: "pending" };
        mockBorrowRequests.push(request);
        result = request;
    }
    else if (url.pathname === "/api/notifications" && method === "GET") {
        result = mockNotifications;
    }
    else if (url.pathname.startsWith("/api/notifications/") && method === "PATCH") {
        const id = decodeURIComponent(url.pathname.split("/").pop() || "");
        const notification = mockNotifications.find((entry) => (entry.id || entry._id) === id);
        if (!notification)
            mockError("Notification not found.", 404);
        notification.isRead = true;
        result = notification;
    }
    else if (url.pathname === "/api/students/me/credit-score" && method === "GET") {
        result = { creditScore: 86 };
    }
    else if (url.pathname === "/api/students/me/rewards" && method === "GET") {
        result = { points: 1240, history: [] };
    }
    else if (url.pathname === "/api/reports" && method === "POST") {
        if (!data.category || !data.description)
            mockError("Report category and description are required.");
        const report = {
            id: `RPT-${nextMockId++}`,
            category: String(data.category),
            description: String(data.description),
            status: "UNDER_REVIEW",
            createdAt: new Date().toISOString()
        };
        mockReports.push(report);
        result = { message: "Report submitted successfully.", report };
    }
    else {
        mockError(`No mock route for ${method} ${url.pathname}`, 404);
    }
    return result;
}
function call(method, path, body) {
    return isMockForced() ? mockRequest(method, path, body) : request(method, path, body);
}
export const api = {
    get useMock() {
        return isMockForced();
    },
    register: (payload) => call("POST", "/api/auth/register", payload),
    login: (payload) => call("POST", "/api/auth/login", payload),
    listItems: (params) => call("GET", `/api/items${params ? `?${new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]))}` : ""}`),
    searchItems: (params) => call("GET", `/api/items/search?${new URLSearchParams(params)}`),
    getItem: (id) => call("GET", `/api/items/${encodeURIComponent(id)}`),
    createItem: (payload) => call("POST", "/api/items", payload),
    updateItem: (id, payload) => call("PUT", `/api/items/${encodeURIComponent(id)}`, payload),
    createBorrowRequest: (payload) => call("POST", "/api/borrow-requests/request", payload),
    listNotifications: () => call("GET", "/api/notifications"),
    markNotificationRead: (id) => call("PATCH", `/api/notifications/${encodeURIComponent(id)}`, { isRead: true }),
    getCreditScore: () => call("GET", "/api/students/me/credit-score"),
    getRewards: () => call("GET", "/api/students/me/rewards"),
    submitReport: (payload) => call("POST", "/api/reports", payload)
};
