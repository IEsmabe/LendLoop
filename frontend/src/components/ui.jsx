import { useState } from "react";

export function Button({ children, secondary = false, className = "", type = "button", ...props }) {
  return <button {...props} type={type} className={`btn${secondary ? " secondary" : ""}${className ? ` ${className}` : ""}`}>{children}</button>;
}
export function Alert({ type = "info", children }) {
  return <div className={`alert ${type} show`} role={type === "error" ? "alert" : "status"}>{children}</div>;
}
export function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <path d="m9 18 6-6-6-6" />,
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    loans: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M8 2v4m8-4v4M8 10h8m-8 4h5" /></>,
    messages: <><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-4.5A8.5 8.5 0 1 1 21 11.5Z" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    flag: <><path d="M5 21V4" /><path d="M5 4c6-4 8 4 14 0v11c-6 4-8-4-14 0" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.arrow}</svg>;
}
export function PageTitle({ title, text }) {
  return <div className="page-title"><div className="kicker">LENDLOOP</div><h1>{title}</h1><p>{text}</p></div>;
}
export function StateBlock({ type = "empty", title, message, action }) {
  return <div className={`state${type === "error" ? " error" : ""}`}>{type === "loading" && <span className="spinner" aria-hidden="true" />}<strong>{title}</strong>{message}{action && <div className="mt-16">{action}</div>}</div>;
}
export function AppShell({ active, session, navigate, onLogout, children }) {
  const [mobile, setMobile] = useState(false);
  const go = path => { setMobile(false); navigate(path); };
  const navItem = (label, path, icon, key = label) => (
    <button type="button" className={"nav-item" + (active === key ? " active" : "")}
      aria-current={active === key ? "page" : undefined} onClick={() => go(path)}>
      <Icon name={icon} /><span>{label}</span>
    </button>
  );
  return <div className="app-shell">
    <aside className={"sidebar" + (mobile ? " open" : "")}>
      <button className="brand" type="button" onClick={() => go("/items")} aria-label="LendLoop home">
        <span className="brand-mark">L</span><span className="brand-word">Lend<span>Loop</span></span>
      </button>
      <nav aria-label="Main navigation">
        <div className="nav-label">MENU</div>
        {navItem("Home", "/items", "home", "Home")}
        {navItem("Discover", "/items", "search", "Discover")}
        {navItem("My loans", "/requests", "loans", "Requests")}
        {navItem("Messages", "/messages", "messages", "Messages")}
        {navItem("Notifications", "/notifications", "bell", "Notifications")}
        {navItem("Profile", "/profile", "user", "Profile")}
        <div className="nav-label support">SUPPORT</div>
        {navItem("Reports & OSA", "/reports", "flag", "Reports & OSA")}
        {session?.user?.role === "ADMIN" && navItem("Report review", "/admin/reports", "check", "Report Review")}
      </nav>
      <button type="button" className="sidebar-profile" onClick={() => go("/profile")}>
        <div className="avatar">{initials(session?.user?.fullName)}</div>
        <div><strong>{session?.user?.fullName || "ADNU Student"}</strong><small>{session?.user?.role === "ADMIN" ? "Administrator" : "Verified student"}</small></div>
        <span className="profile-more" aria-hidden="true">•••</span>
      </button>
    </aside>
    <main><header className="topbar">
      <button className="menu-btn" type="button" aria-label="Toggle navigation" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>☰</button>
      <div className="mobile-brand">LendLoop</div>
      <div className="header-actions">
        <button className="icon-btn" type="button" aria-label="Notifications" onClick={() => go("/notifications")}><Icon name="bell" size={20} /></button>
        <Button onClick={() => go("/items/new")}>＋ <span>List an item</span></Button>
      </div>
    </header><div className="content">{children}</div></main>
  </div>;
}
export function ItemCard({ item, onOpen }) {
  const ownerName = typeof item.owner === "object" ? item.owner?.fullName : "ADNU student";
  return <article className="item-card"><button className="item-card-button" type="button" onClick={onOpen} aria-label={`View ${item.title}`}>
    <div className="item-body"><span className="availability inline"><i />{item.status === "AVAILABLE" ? "Available now" : "Unavailable"}</span>
      <div className="eyebrow">{item.category} · {conditionLabel(item.condition)}</div>
      <div className="item-title">{item.title}</div><div className="owner"><span>{initials(ownerName)}</span>
        <div><strong>{ownerName}</strong><small>ADNU student</small></div></div>
      <div className="item-rate">{item.dailyRate === 0 ? "Free to borrow" : `₱${item.dailyRate} per day`}</div>
      <span className="view-link">View item <Icon name="arrow" size={16} /></span></div>
  </button></article>;
}
function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase() || "?";
}
function conditionLabel(condition) {
  return ({ NEW: "New", LIKE_NEW: "Like new", GOOD: "Good", FAIR: "Fair" })[condition] || condition;
}
