/*
 * LendLoop shared UI helpers: icons, shell layout, form validation,
 * item/notification renderers and feedback primitives.
 */
(function (global) {
  "use strict";

  var ICON_PATHS = {
    home: '<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    loans: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M8 11h8M8 15h5"/>',
    chat: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3 1.5-5A8 8 0 1 1 21 15Z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    flag: '<path d="M5 21V4m0 1c6-4 8 4 14 0v10c-6 4-8-4-14 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z M22 2 11 13"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4"/><path d="M6.6 6.6A17.3 17.3 0 0 0 2 12s3.5 7 10 7a10.6 10.6 0 0 0 4.2-.9"/>',
    alert: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 12H3m0 0 3-3m-3 3 3 3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>'
  };

  function icon(name, size) {
    var path = ICON_PATHS[name] || ICON_PATHS.info;
    size = size || 20;
    return (
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      path +
      "</svg>"
    );
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) {
      return "";
    }
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    if (!name) {
      return "?";
    }
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(function (part) { return part[0]; })
      .join("");
  }

  function formatRelativeTime(value) {
    if (!value) {
      return "";
    }
    var date = new Date(value);
    if (isNaN(date.getTime())) {
      return "";
    }
    var diff = Date.now() - date.getTime();
    var minutes = Math.round(diff / 60000);
    if (minutes < 1) {
      return "Just now";
    }
    if (minutes < 60) {
      return minutes + " min ago";
    }
    var hours = Math.round(minutes / 60);
    if (hours < 24) {
      return hours + " hr ago";
    }
    var days = Math.round(hours / 24);
    if (days < 7) {
      return days + (days === 1 ? " day ago" : " days ago");
    }
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function formatDateTime(value) {
    if (!value) {
      return "";
    }
    var date = new Date(value);
    if (isNaN(date.getTime())) {
      return "";
    }
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  /* ------------------------------------------------------------------ */
  /* Shell                                                               */
  /* ------------------------------------------------------------------ */

  var NAV_ITEMS = [
    { key: "Home", icon: "home", href: null },
    { key: "Discover", icon: "search", href: "items.html" },
    { key: "My loans", icon: "loans", href: null },
    { key: "Messages", icon: "chat", href: null },
    { key: "Notifications", icon: "bell", href: "notifications.html" },
    { key: "Profile", icon: "user", href: null },
    { key: "Reports", icon: "flag", href: "reports.html" }
  ];

  function renderShell(options) {
    options = options || {};
    var session = (global.LL && global.LL.api && global.LL.api.getSession()) || {};
    var user = session.user || options.user || null;
    var unread = options.unread || 0;
    var active = options.active || "";

    var navHtml = NAV_ITEMS.map(function (item) {
      var isActive = item.key === active;
      var badge = item.key === "Notifications" && unread > 0 ? "<b>" + unread + "</b>" : "";
      var label = item.key === "Reports" ? "Reports &amp; OSA" : escapeHtml(item.key);

      if (!item.href) {
        return (
          '<button type="button" class="nav-item disabled" data-unsupported="' + escapeHtml(item.key) + '" ' +
          'title="This screen is handled by another task branch">' +
          icon(item.icon) + "<span>" + label + "</span>" + badge + "</button>"
        );
      }

      return (
        '<a class="nav-item' + (isActive ? " active" : "") + '" href="' + item.href + '">' +
        icon(item.icon) + "<span>" + label + "</span>" + badge + "</a>"
      );
    }).join("");

    var html =
      '<div class="app-shell">' +
      '<aside class="sidebar" id="sidebar">' +
      '<div class="brand" data-nav="Home"><div class="brand-mark">L</div><div>Lend<span>Loop</span></div></div>' +
      "<nav>" +
      '<div class="nav-label">MENU</div>' +
      navHtml +
      '<div class="nav-label support">ACCOUNT</div>' +
      '<button type="button" class="nav-item" id="logout-btn">' + icon("logout") + "<span>Log out</span></button>" +
      "</nav>" +
      '<div class="sidebar-profile">' +
      '<div class="avatar">' + escapeHtml(initials(user && user.fullName)) + "</div>" +
      "<div><strong>" + escapeHtml((user && user.fullName) || "Student") + "</strong><small>Verified student</small></div>" +
      "</div>" +
      "</aside>" +
      "<main>" +
      '<header class="topbar">' +
      '<button type="button" class="menu-btn" id="menu-btn" aria-label="Open menu">' + icon("menu") + "</button>" +
      '<div class="mobile-brand">LendLoop</div>' +
      '<div class="header-actions" style="display:flex;align-items:center;gap:14px">' +
      '<span class="api-badge" id="api-badge">' + ((global.LL && global.LL.api && global.LL.api.useMock) ? "MOCK API" : "LIVE API") + "</span>" +
      '<a class="icon-btn" href="notifications.html" aria-label="Notifications">' + icon("bell") + (unread > 0 ? "<i></i>" : "") + "</a>" +
      '<a class="btn" href="list-item.html">' + icon("plus", 17) + "List an item</a>" +
      "</div>" +
      "</header>" +
      '<div class="content" id="page-content"></div>' +
      "</main>" +
      "</div>";

    var mount = document.getElementById("app");
    if (!mount) {
      mount = document.createElement("div");
      mount.id = "app";
      document.body.appendChild(mount);
    }
    mount.innerHTML = html;

    var menuBtn = document.getElementById("menu-btn");
    var sidebar = document.getElementById("sidebar");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", function () {
        sidebar.classList.toggle("open");
      });
    }

    var logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        if (global.LL && global.LL.api) {
          global.LL.api.clearSession();
        }
        global.location.href = "auth.html";
      });
    }

    document.querySelectorAll("[data-unsupported]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        toast(btn.getAttribute("data-unsupported") + " is handled by another task branch.", "info");
      });
    });

    document.querySelectorAll("[data-nav]").forEach(function (el) {
      el.addEventListener("click", function () {
        toast("This screen is handled by another task branch.", "info");
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Feedback                                                            */
  /* ------------------------------------------------------------------ */

  function toast(message, type) {
    type = type || "info";
    var wrap = document.querySelector(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      document.body.appendChild(wrap);
    }
    var node = document.createElement("div");
    node.className = "toast " + type;
    node.textContent = message;
    wrap.appendChild(node);
    setTimeout(function () {
      node.remove();
    }, 4000);
  }

  function showAlert(container, message, type) {
    if (!container) {
      return;
    }
    var alert = container.querySelector(".alert");
    if (!alert) {
      alert = document.createElement("div");
      alert.className = "alert";
      container.insertBefore(alert, container.firstChild);
    }
    alert.className = "alert " + type + " show";
    alert.textContent = message;
  }

  function clearAlert(container) {
    if (!container) {
      return;
    }
    var alert = container.querySelector(".alert");
    if (alert) {
      alert.remove();
    }
  }

  function setFieldError(field, message) {
    if (!field) {
      return;
    }
    field.setAttribute("aria-invalid", "true");
    var error = field.parentElement.querySelector(".field-error");
    if (!error) {
      error = field.parentElement.parentElement.querySelector(".field-error");
    }
    if (error) {
      error.textContent = message;
      error.classList.add("show");
    }
  }

  function clearFieldErrors(form) {
    form.querySelectorAll("[aria-invalid]").forEach(function (field) {
      field.removeAttribute("aria-invalid");
    });
    form.querySelectorAll(".field-error").forEach(function (error) {
      error.textContent = "";
      error.classList.remove("show");
    });
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                          */
  /* ------------------------------------------------------------------ */

  var ADNU_EMAIL = /^[a-zA-Z0-9._%+-]+@adnu\.edu\.ph$/;

  function isValidADNUEmail(email) {
    return ADNU_EMAIL.test((email || "").trim().toLowerCase());
  }

  function validateRequired(form, rules) {
    var firstInvalid = null;
    rules.forEach(function (rule) {
      var field = form.elements[rule.field];
      if (!field) {
        return;
      }
      var value = (field.value || "").trim();
      var message = null;

      if (!value) {
        message = rule.label + " is required.";
      } else if (rule.minLength && value.length < rule.minLength) {
        message = rule.label + " must be at least " + rule.minLength + " characters.";
      } else if (rule.maxLength && value.length > rule.maxLength) {
        message = rule.label + " must not exceed " + rule.maxLength + " characters.";
      } else if (rule.email && !isValidADNUEmail(value)) {
        message = rule.emailMessage || "Enter a valid @adnu.edu.ph email address.";
      }

      if (message) {
        setFieldError(field, message);
        if (!firstInvalid) {
          firstInvalid = field;
        }
      }
    });
    return firstInvalid;
  }

  function setLoading(button, loading, loadingText) {
    if (!button) {
      return;
    }
    if (loading) {
      button.dataset.originalText = button.innerHTML;
      button.disabled = true;
      button.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;margin:0"></span>' +
        (loadingText || "Please wait...");
    } else {
      button.disabled = false;
      if (button.dataset.originalText) {
        button.innerHTML = button.dataset.originalText;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Renderers                                                           */
  /* ------------------------------------------------------------------ */

  var CONDITION_LABELS = {
    NEW: "New",
    LIKE_NEW: "Like new",
    GOOD: "Good",
    FAIR: "Fair"
  };

  function conditionLabel(condition) {
    return CONDITION_LABELS[condition] || escapeHtml(condition || "");
  }

  function itemCard(item) {
    var available = item.status !== "UNAVAILABLE";
    var image = item.imageUrl || item.image || "";
    var imageHtml = image
      ? '<img src="' + escapeHtml(image) + '" alt="' + escapeHtml(item.title) + '" loading="lazy">'
      : '<div style="height:100%;display:grid;place-items:center;color:var(--muted);font-size:12px">No photo</div>';

    return (
      '<article class="item-card">' +
      '<div class="image-wrap">' + imageHtml +
      '<span class="availability' + (available ? "" : " unavailable") + '"><i></i>' +
      (available ? "Available" : "Unavailable") + "</span>" +
      "</div>" +
      '<div class="item-body">' +
      '<div class="eyebrow">' + escapeHtml(item.category || "Uncategorised") +
      (item.condition ? " \u00b7 " + conditionLabel(item.condition) : "") + "</div>" +
      '<div class="item-title">' + escapeHtml(item.title) + "</div>" +
      '<div class="owner"><span>' + escapeHtml(initials(item.owner && item.owner.fullName)) + "</span>" +
      "<div><strong>" + escapeHtml((item.owner && item.owner.fullName) || "Unknown owner") + "</strong>" +
      "<small>Verified student</small></div></div>" +
      '<a class="link-btn view-link" href="item-details.html?id=' + encodeURIComponent(item._id || item.id) + '">' +
      "View item " + icon("arrow", 16) + "</a>" +
      "</div>" +
      "</article>"
    );
  }

  var NOTIFICATION_ICONS = {
    BORROW_APPROVED: "check",
    BORROW_REJECTED: "close",
    BORROW_REQUESTED: "loans",
    DUE_REMINDER: "bell",
    REWARD: "check",
    REPORT_UPDATE: "flag",
    DEFAULT: "info"
  };

  function notificationRow(notification) {
    var iconName = NOTIFICATION_ICONS[notification.type] || NOTIFICATION_ICONS.DEFAULT;
    var unread = notification.isRead === false || notification.isRead === 0;
    return (
      '<div class="notification' + (unread ? " unread" : "") + '" data-id="' + escapeHtml(notification.id) + '">' +
      '<div class="activity-icon">' + icon(iconName) + "</div>" +
      "<div><strong>" + escapeHtml(notification.title) + "</strong><p>" + escapeHtml(notification.message) + "</p></div>" +
      "<time>" + escapeHtml(formatRelativeTime(notification.createdAt)) + "</time>" +
      (unread
        ? '<button type="button" class="btn secondary small mark-read" data-id="' + escapeHtml(notification.id) + '">Mark read</button>'
        : "") +
      "</div>"
    );
  }

  function stateBlock(type, title, message) {
    return (
      '<div class="state ' + type + '">' +
      (type === "loading" ? '<div class="spinner"></div>' : "") +
      "<strong>" + escapeHtml(title) + "</strong>" +
      escapeHtml(message) +
      "</div>"
    );
  }

  function errorState(message, retryCallbackName) {
    var retry = retryCallbackName
      ? '<div class="mt-16"><button type="button" class="btn secondary" onclick="' + retryCallbackName + '">Try again</button></div>'
      : "";
    return (
      '<div class="state error">' +
      "<strong>Something went wrong</strong>" +
      escapeHtml(message) +
      retry +
      "</div>"
    );
  }

  function emptyState(title, message) {
    return (
      '<div class="state">' +
      "<strong>" + escapeHtml(title) + "</strong>" +
      escapeHtml(message) +
      "</div>"
    );
  }

  function requireAuth() {
    var session = global.LL && global.LL.api && global.LL.api.getSession();
    if (!session || !session.token) {
      global.location.href = "auth.html";
      return null;
    }
    return session;
  }

  function logout() {
    if (global.LL && global.LL.api) {
      global.LL.api.clearSession();
    }
    global.location.href = "auth.html";
  }

  global.LL = global.LL || {};
  global.LL.ui = {
    icon: icon,
    escapeHtml: escapeHtml,
    initials: initials,
    formatRelativeTime: formatRelativeTime,
    formatDateTime: formatDateTime,
    renderShell: renderShell,
    toast: toast,
    showAlert: showAlert,
    clearAlert: clearAlert,
    setFieldError: setFieldError,
    clearFieldErrors: clearFieldErrors,
    isValidADNUEmail: isValidADNUEmail,
    validateRequired: validateRequired,
    setLoading: setLoading,
    itemCard: itemCard,
    notificationRow: notificationRow,
    conditionLabel: conditionLabel,
    stateBlock: stateBlock,
    errorState: errorState,
    emptyState: emptyState,
    requireAuth: requireAuth,
    logout: logout
  };
})(window);
