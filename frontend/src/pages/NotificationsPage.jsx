import { AppShell, PageTitle, StateBlock, Button } from "../components/ui";

function relativeTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + "m ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + "h ago";
  return Math.floor(hours / 24) + "d ago";
}

export default function NotificationsPage({ navigate, session, onLogout, notifications = [], unreadCount = 0, loading, error, onRetry, onMarkRead, onMarkAllRead }) {
  return <AppShell active="Notifications" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Notifications" text="Updates about your borrowing and lending activity." />
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
      <Button secondary disabled={!unreadCount} onClick={onMarkAllRead}>Mark all as read ({unreadCount})</Button>
    </div>
    {loading ? <StateBlock type="loading" title="Loading notifications" message="Retrieving your latest updates." />
      : error ? <StateBlock type="error" title="Unable to load notifications" message={error} action={<Button onClick={onRetry}>Try again</Button>} />
      : notifications.length === 0 ? <StateBlock title="You're all caught up" message="New borrowing and account updates will appear here." />
      : <div style={{ display: "grid", gap: 12 }}>
        {notifications.map(item => <article key={item._id || item.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: 18, border: "1px solid var(--border, #e5e7eb)", borderRadius: 12, background: item.isRead ? "var(--surface, #fff)" : "var(--surface-muted, #f0f7f5)" }}>
          <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: "50%", background: item.isRead ? "#b8c0c5" : "#15966b", flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong>{item.title}</strong>
            <p style={{ margin: "5px 0", color: "var(--muted, #64748b)" }}>{item.message}</p>
            <small style={{ color: "var(--muted, #64748b)" }}>{relativeTime(item.createdAt)}</small>
          </div>
          {!item.isRead && <Button secondary onClick={() => onMarkRead(item._id || item.id)}>Mark read</Button>}
        </article>)}
      </div>}
  </AppShell>;
}
