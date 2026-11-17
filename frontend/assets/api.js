/*
 * LendLoop frontend API client.
 *
 * Two modes:
 *  - "real": talks to the Express backend described by the LL-BE-* branches.
 *  - "mock": local, in-memory adapter used only for isolated frontend
 *    development before the backend branches are integrated. Mock responses
 *    are clearly labelled and never presented as production behaviour.
 *
 * Activate mock mode with `?mock=1` on the page URL or
 * `localStorage.setItem('ll_mock', '1')`.
 */
(function (global) {
  "use strict";

  var DEFAULT_BASE_URL = "http://localhost:5000";

  function getBaseUrl() {
    return (
      global.localStorage.getItem("ll_api_base") ||
      global.LL_API_BASE_URL ||
      DEFAULT_BASE_URL
    ).replace(/\/$/, "");
  }

  function isMockForced() {
    var params = new URLSearchParams(global.location.search);
    return params.get("mock") === "1" || global.localStorage.getItem("ll_mock") === "1";
  }

  var MOCK_DELAY = 450;

  /* ------------------------------------------------------------------ */
  /* Session                                                             */
  /* ------------------------------------------------------------------ */

  var SESSION_KEY = "ll_session";

  function getSession() {
    try {
      var raw = global.localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function setSession(session) {
    if (session) {
      global.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      global.localStorage.removeItem(SESSION_KEY);
    }
  }

  function authHeader() {
    var session = getSession();
    return session && session.token ? { Authorization: "Bearer " + session.token } : {};
  }

  /* ------------------------------------------------------------------ */
  /* HTTP helper                                                         */
  /* ------------------------------------------------------------------ */

  function ApiError(message, status, code) {
    this.name = "ApiError";
    this.message = message;
    this.status = status || 0;
    this.code = code || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  async function request(method, path, body) {
    var url = getBaseUrl() + path;
    var options = {
      method: method,
      headers: Object.assign({ "Content-Type": "application/json" }, authHeader())
    };

    if (body !== undefined && method !== "GET") {
      options.body = JSON.stringify(body);
    }

    var response;

    try {
      response = await fetch(url, options);
    } catch (networkError) {
      throw new ApiError(
        "Cannot reach the LendLoop API. Make sure the backend is running.",
        0
      );
    }

    var text = await response.text();
    var payload = null;

    try {
      payload = text ? JSON.parse(text) : null;
    } catch (parseError) {
      payload = null;
    }

    if (!response.ok) {
      var message =
        (payload && (payload.message || payload.error)) ||
        "Request failed with status " + response.status;
      var code = payload && payload.code ? payload.code : null;
      throw new ApiError(message, response.status, code);
    }

    // Backends use both the apiResponse envelope ({ data }) and bare bodies.
    if (payload && Object.prototype.hasOwnProperty.call(payload, "data")) {
      return payload.data;
    }

    return payload;
  }

  /* ------------------------------------------------------------------ */
  /* Mock adapter (isolated frontend development only)                  */
  /* ------------------------------------------------------------------ */

  var mockState = null;

  function seedMock() {
    if (mockState) {
      return mockState;
    }

    var now = Date.now();

    mockState = {
      users: [
        {
          id: "mock-user-1",
          fullName: "Alyssa Sy",
          email: "alyssa.sy@gbox.adnu.edu.ph",
          role: "STUDENT",
          password: "password123"
        }
      ],
      items: [
        {
          _id: "mock-item-1",
          title: "MacBook Air M1",
          description:
            "A reliable MacBook Air in excellent condition. Perfect for presentations, coding sessions, or finishing a paper on campus.",
          category: "Electronics",
          condition: "LIKE_NEW",
          dailyRate: 120,
          status: "AVAILABLE",
          owner: { _id: "mock-owner-1", fullName: "Miguel Santos" },
          createdAt: new Date(now - 86400000 * 2).toISOString()
        },
        {
          _id: "mock-item-2",
          title: "Sony WH-1000XM4",
          description:
            "Noise-cancelling headphones, great for library study sessions. Includes carrying case and charging cable.",
          category: "Electronics",
          condition: "GOOD",
          dailyRate: 60,
          status: "AVAILABLE",
          owner: { _id: "mock-owner-2", fullName: "Bea Mendoza" },
          createdAt: new Date(now - 86400000 * 3).toISOString()
        },
        {
          _id: "mock-item-3",
          title: "Fujifilm X-T20",
          description:
            "Mirrorless camera with two lenses. Ideal for photography projects and campus events.",
          category: "Photography",
          condition: "GOOD",
          dailyRate: 200,
          status: "AVAILABLE",
          owner: { _id: "mock-owner-3", fullName: "Paolo Reyes" },
          createdAt: new Date(now - 86400000 * 4).toISOString()
        },
        {
          _id: "mock-item-4",
          title: "Scientific Calculator",
          description:
            "Casio fx-991EX classwiz. Fully working with a spare set of batteries. Accepted for exams.",
          category: "School supplies",
          condition: "LIKE_NEW",
          dailyRate: 25,
          status: "AVAILABLE",
          owner: { _id: "mock-owner-1", fullName: "Miguel Santos" },
          createdAt: new Date(now - 86400000 * 1).toISOString()
        },
        {
          _id: "mock-item-5",
          title: "Introduction to Psychology",
          description:
            "Gerrig & Zimbardo, 18th edition. Some highlighting, otherwise clean. Useful for psych electives.",
          category: "Books",
          condition: "FAIR",
          dailyRate: 15,
          status: "UNAVAILABLE",
          owner: { _id: "mock-owner-2", fullName: "Bea Mendoza" },
          createdAt: new Date(now - 86400000 * 5).toISOString()
        }
      ],
      borrowRequests: [],
      notifications: [
        {
          id: "mock-notif-1",
          type: "BORROW_APPROVED",
          title: "Your request was approved",
          message: "Miguel approved your request for \u201cScientific Calculator\u201d.",
          isRead: false,
          createdAt: new Date(now - 12 * 60 * 1000).toISOString()
        },
        {
          id: "mock-notif-2",
          type: "DUE_REMINDER",
          title: "Upcoming return date",
          message: "Your calculator is due tomorrow at 5:00 PM.",
          isRead: false,
          createdAt: new Date(now - 60 * 60 * 1000).toISOString()
        },
        {
          id: "mock-notif-3",
          type: "REWARD",
          title: "You earned 50 Loop Points",
          message: "On-time returns build your score and unlock badges.",
          isRead: true,
          createdAt: new Date(now - 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      creditScore: 86,
      rewards: {
        points: 1240,
        history: [
          { id: "mock-reward-1", label: "On-time return", points: 50, createdAt: new Date(now - 24 * 3600000).toISOString() },
          { id: "mock-reward-2", label: "First lend", points: 100, createdAt: new Date(now - 72 * 3600000).toISOString() }
        ]
      },
      reports: [],
      nextId: 100
    };

    return mockState;
  }

  function delay() {
    return new Promise(function (resolve) {
      setTimeout(resolve, MOCK_DELAY);
    });
  }

  function mockRequest(method, path, body) {
    var state = seedMock();
    var url = path.split("?")[0];
    var query = path.indexOf("?") >= 0 ? new URLSearchParams(path.split("?")[1]) : new URLSearchParams();

    var result;

    /* ---- auth ---- */
    if (url === "/api/auth/register" && method === "POST") {
      var email = (body.email || "").trim().toLowerCase();
      if (!body.fullName || !email || !body.password) {
        throw new ApiError("Please complete all required fields.", 400);
      }
      if (!/^[a-z0-9._%+-]+@adnu\.edu\.ph$/.test(email)) {
        throw new ApiError("Only @adnu.edu.ph email addresses are allowed.", 400);
      }
      if (body.password.length < 8) {
        throw new ApiError("Password must contain at least 8 characters", 400);
      }
      if (state.users.some(function (u) { return u.email === email; })) {
        throw new ApiError("Email is already registered.", 409);
      }
      var user = {
        id: "mock-user-" + state.nextId++,
        fullName: body.fullName.trim(),
        email: email,
        role: "STUDENT"
      };
      state.users.push(Object.assign({ password: body.password }, user));
      result = { message: "Registration successful! Check your email.", emailSent: true, email: email };
    } else if (url === "/api/auth/login" && method === "POST") {
      var found = state.users.filter(function (u) {
        return u.email === (body.email || "").trim().toLowerCase();
      })[0];
      if (!found || found.password !== body.password) {
        throw new ApiError("Invalid email or password.", 401);
      }
      result = {
        message: "Login successful!",
        token: "mock-token-" + found.id,
        user: { id: found.id, fullName: found.fullName, email: found.email, role: found.role }
      };
    } else if (url === "/api/auth/me" && method === "GET") {
      result = { user: state.users[0] };
    } else if (url === "/api/auth/verify-email" && method === "POST") {
      result = { message: "Email successfully verified! You can now log in." };
    } else if (url === "/api/auth/resend-verification" && method === "POST") {
      result = { message: "If an eligible unverified account exists, a verification email will be sent." };
    } else if (url === "/api/items/search" && method === "GET") {
      var keyword = (query.get("keyword") || "").trim().toLowerCase();
      var category = (query.get("category") || "").trim().toLowerCase();
      var condition = (query.get("condition") || "").trim();
      var filtered = state.items.filter(function (item) {
        if (item.status !== "AVAILABLE") {
          return false;
        }
        if (category && item.category.toLowerCase() !== category) {
          return false;
        }
        if (condition && item.condition !== condition) {
          return false;
        }
        if (keyword) {
          var haystack = (item.title + " " + item.description + " " + item.category).toLowerCase();
          if (haystack.indexOf(keyword) === -1) {
            return false;
          }
        }
        return true;
      });
      result = { count: filtered.length, items: filtered };
    } else if (url === "/api/items" && method === "GET") {
      result = {
        items: state.items.filter(function (item) { return item.status === "AVAILABLE"; }),
        pagination: { currentPage: 1, totalPages: 1, totalItems: 5, limit: 10 }
      };
    } else if (url === "/api/items" && method === "POST") {
      var created = {
        _id: "mock-item-" + state.nextId++,
        title: body.title,
        description: body.description,
        category: body.category,
        condition: body.condition,
        dailyRate: body.dailyRate,
        status: "AVAILABLE",
        owner: { _id: "mock-user-1", fullName: "Alyssa Sy" },
        createdAt: new Date().toISOString()
      };
      state.items.unshift(created);
      result = { message: "Item listing created successfully.", item: created };
    } else if (url.indexOf("/api/items/") === 0 && method === "GET") {
      var itemId = url.split("/")[3];
      var match = state.items.filter(function (item) { return item._id === itemId; })[0];
      if (!match) {
        throw new ApiError("Item not found or unavailable.", 404);
      }
      result = { message: "Item retrieved successfully.", item: match };
    } else if (url.indexOf("/api/items/") === 0 && (method === "PUT" || method === "PATCH")) {
      var editId = url.split("/")[3];
      var editMatch = state.items.filter(function (item) { return item._id === editId; })[0];
      if (!editMatch) {
        throw new ApiError("Item not found.", 404);
      }
      Object.assign(editMatch, body, { updatedAt: new Date().toISOString() });
      result = { message: "Item updated successfully.", item: editMatch };
    } else if (url.indexOf("/api/items/") === 0 && method === "DELETE") {
      var deleteId = url.split("/")[3];
      var before = state.items.length;
      state.items = state.items.filter(function (item) { return item._id !== deleteId; });
      if (state.items.length === before) {
        throw new ApiError("Item not found.", 404);
      }
      result = { message: "Item deleted successfully." };
    } else if (url === "/api/borrow-requests/request" && method === "POST") {
      if (!body.userId || !body.itemId || !body.borrowDate || !body.returnDate) {
        throw new ApiError("All fields are required", 400);
      }
      var borrow = {
        id: state.nextId++,
        userId: body.userId,
        itemId: body.itemId,
        borrowDate: body.borrowDate,
        returnDate: body.returnDate,
        status: "pending"
      };
      state.borrowRequests.push(borrow);
      result = borrow;
    } else if (url === "/api/borrow-requests" && method === "GET") {
      result = state.borrowRequests;
    } else if (url.indexOf("/api/borrow-requests/") === 0 && method === "PUT") {
      var approvalId = Number(url.split("/")[3]);
      var approval = state.borrowRequests.filter(function (r) { return r.id === approvalId; })[0];
      if (!approval) {
        throw new ApiError("Borrowing request not found", 404);
      }
      approval.status = body.status;
      result = approval;
    } else if (url === "/api/notifications" && method === "GET") {
      result = state.notifications;
    } else if (url.indexOf("/api/notifications/") === 0 && method === "PATCH") {
      var notifId = url.split("/")[3];
      var notif = state.notifications.filter(function (n) { return n.id === notifId; })[0];
      if (!notif) {
        throw new ApiError("Notification not found", 404);
      }
      notif.isRead = true;
      result = notif;
    } else if (url === "/api/students/me/credit-score" && method === "GET") {
      result = { creditScore: state.creditScore };
    } else if (url === "/api/students/me/rewards" && method === "GET") {
      result = state.rewards;
    } else if (url === "/api/reports" && method === "POST") {
      if (!body.category || !body.description) {
        throw new ApiError("Report category and description are required.", 400);
      }
      var report = {
        id: "RPT-" + state.nextId++,
        category: body.category,
        description: body.description,
        relatedTransaction: body.relatedTransaction || null,
        status: "UNDER_REVIEW",
        createdAt: new Date().toISOString()
      };
      state.reports.push(report);
      result = { message: "Report submitted successfully.", report: report };
    } else {
      throw new ApiError("No mock route for " + method + " " + url, 404);
    }

    return result;
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  var api = {
    get baseUrl() {
      return getBaseUrl();
    },

    get useMock() {
      return isMockForced();
    },

    getSession: getSession,
    setSession: setSession,
    clearSession: function () {
      setSession(null);
    },

    async call(method, path, body) {
      if (isMockForced()) {
        await delay();
        return mockRequest(method, path, body);
      }
      return request(method, path, body);
    },

    /* Auth */
    register: function (payload) {
      return api.call("POST", "/api/auth/register", payload);
    },
    login: function (payload) {
      return api.call("POST", "/api/auth/login", payload);
    },
    verifyEmail: function (token) {
      return api.call("POST", "/api/auth/verify-email", { token: token });
    },
    resendVerification: function (email) {
      return api.call("POST", "/api/auth/resend-verification", { email: email });
    },
    me: function () {
      return api.call("GET", "/api/auth/me");
    },

    /* Items */
    listItems: function (params) {
      var qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return api.call("GET", "/api/items" + qs);
    },
    searchItems: function (params) {
      return api.call("GET", "/api/items/search?" + new URLSearchParams(params).toString());
    },
    getItem: function (id) {
      return api.call("GET", "/api/items/" + encodeURIComponent(id));
    },
    createItem: function (payload) {
      return api.call("POST", "/api/items", payload);
    },
    updateItem: function (id, payload) {
      return api.call("PUT", "/api/items/" + encodeURIComponent(id), payload);
    },
    deleteItem: function (id) {
      return api.call("DELETE", "/api/items/" + encodeURIComponent(id));
    },

    /* Borrowing */
    createBorrowRequest: function (payload) {
      return api.call("POST", "/api/borrow-requests/request", payload);
    },
    listBorrowRequests: function () {
      return api.call("GET", "/api/borrow-requests");
    },
    setBorrowDecision: function (id, status) {
      return api.call("PUT", "/api/borrow-requests/" + encodeURIComponent(id) + "/approval", { status: status });
    },

    /* Notifications */
    listNotifications: function () {
      return api.call("GET", "/api/notifications");
    },
    markNotificationRead: function (id) {
      return api.call("PATCH", "/api/notifications/" + encodeURIComponent(id), { isRead: true });
    },

    /* Credit score & rewards (backend contract pending) */
    getCreditScore: function () {
      return api.call("GET", "/api/students/me/credit-score");
    },
    getRewards: function () {
      return api.call("GET", "/api/students/me/rewards");
    },

    /* Reports (backend contract pending) */
    submitReport: function (payload) {
      return api.call("POST", "/api/reports", payload);
    }
  };

  global.LL = global.LL || {};
  global.LL.api = api;
  global.LL.ApiError = ApiError;
})(window);
