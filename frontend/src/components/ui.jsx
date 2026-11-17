import { useState } from "react";
import { api, setSession } from "../api";

export function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />,
    flag: <path d="M5 21V4m0 1c6-4 8 4 14 0v10c-6 4-8-4-14 0" />,
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    camera: <><path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" /><circle cx="12" cy="13" r="3" /></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths[name] || paths.camera}
  </svg>;
}

export function Button({ children, secondary = false, className = "", type = "button", ...props }) {
  return <button {...props} type={type}
    className={`btn${secondary ? " secondary" : ""}${className ? ` ${className}` : ""}`}>
    {children}
  </button>;
}

export function Alert({ type, children }) {
  return <div className={`alert ${type} show`} role={type === "error" ? "alert" : "status"}>{children}</div>;
}

export function PageTitle({ title, text }) {
  return <div className="page-title"><div className="kicker">LENDLOOP</div><h1>{title}</h1><p>{text}</p></div>;
}

export function StateBlock({ type = "empty", title, message, action }) {
  return <div className={`state${type === "error" ? " error" : ""}`}>
    {type === "loading" && <span className="spinner" aria-hidden="true" />}
    <strong>{title}</strong>{message}{action && <div className="mt-16">{action}</div>}
  </div>;
}

export function AppShell({ active, session, navigate, children }) {
  const [mobile, setMobile] = useState(false);
  const nav = [
    { label: "Discover", path: "/items", icon: "search" },
    { label: "Notifications", path: "/notifications", icon: "bell" },
    { label: "Reports & OSA", path: "/reports", icon: "flag" }
  ];
  const go = (path) => {
    setMobile(false);
    navigate(path);
  };

  return <div className="app-shell">
    <aside className={`sidebar${mobile ? " open" : ""}`}>
      <button className="brand" type="button" onClick={() => go("/items")}>
        <span className="brand-mark">L</span>
        <span className="brand-word">Lend<span>Loop</span></span>
      </button>
      <nav aria-label="Main navigation">
        <div className="nav-label">MENU</div>
        {nav.map((item) => <button key={item.path} type="button"
          className={`nav-item${active === item.label ? " active" : ""}`} onClick={() => go(item.path)}>
          <Icon name={item.icon} /><span>{item.label}</span>
        </button>)}
      </nav>
      <div className="sidebar-profile">
        <div className="avatar">{initials(session.user.fullName)}</div>
        <div><strong>{session.user.fullName}</strong><small>ADNU student</small></div>
      </div>
    </aside>
    <main>
      <header className="topbar">
        <button className="menu-btn" type="button" aria-label="Toggle navigation" onClick={() => setMobile(!mobile)}>
          <Icon name="menu" />
        </button>
        <div className="mobile-brand">LendLoop</div>
        <div className="header-actions">
          <span className="api-badge">{api.useMock ? "MOCK API" : "LIVE API"}</span>
          <Button onClick={() => go("/items/new")}><Icon name="plus" size={17} />List an item</Button>
          <Button secondary onClick={() => { setSession(null); go("/auth"); }}>Log out</Button>
        </div>
      </header>
      <div className="content">{children}</div>
    </main>
  </div>;
}

export function ItemCard({ item, onOpen }) {
  const photo = item.imageUrl || photos[(item.title.length + item.category.length) % photos.length];
  const ownerName = typeof item.owner === "object" ? item.owner.fullName : "ADNU student";
  return <article className="item-card">
    <button className="item-card-button" type="button" onClick={onOpen} aria-label={`View ${item.title}`}>
      <div className="image-wrap"><img src={photo} alt="" loading="lazy" />
        <span className="availability"><i />{item.status === "AVAILABLE" ? "Available now" : "Unavailable"}</span>
      </div>
      <div className="item-body">
        <div className="eyebrow">{item.category} · {conditionLabel(item.condition)}</div>
        <div className="item-title">{item.title}</div>
        <div className="owner"><span>{initials(ownerName)}</span>
          <div><strong>{ownerName}</strong><small>ADNU student</small></div></div>
        <div className="item-rate">{formatRate(item.dailyRate)}</div>
        <span className="view-link">View item <Icon name="arrow" size={16} /></span>
      </div>
    </button>
  </article>;
}

export function MetricCard({ label, value, state }) {
  return <div className="reputation-stat"><small>{label}</small>
    {value ? <strong>{value}</strong> : state ? <span className="metric-error">{state}</span> : <span className="muted">No data</span>}
  </div>;
}

const photos = [
  "https://images.unsplash.com/photo-1646911996830-187b66019a2d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1607102291356-76abe1f5fdae?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1515940279136-2f419eea8051?auto=format&fit=crop&w=900&q=80"
];

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "?";
}

function conditionLabel(condition) {
  return ({ NEW: "New", LIKE_NEW: "Like new", GOOD: "Good", FAIR: "Fair" })[condition] || condition;
}

function formatRate(rate) {
  return rate === 0 ? "Free to borrow" : `₱${rate} per day`;
}
