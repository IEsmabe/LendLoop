import { AppShell, Icon, PageTitle, StateBlock } from "../components/ui";
import { formatRelativeTime } from "../utils";

export default function NotificationsPage({
  navigate,
  session,
  onLogout,
  notifications = [],
  loading = false,
  error = ""
}) {
  return <AppShell active="Notifications" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Notifications" text="Updates about your loans and account." />
    {loading ? <StateBlock type="loading" title="Loading notifications"
      message="Please wait while your updates are retrieved." />
      : error ? <StateBlock type="error" title="Unable to load notifications" message={error} />
        : notifications.length === 0
          ? <StateBlock title="You're all caught up"
            message="New loan and account updates will appear here when the notification service is connected." />
          : <div className="notification-list">{notifications.map((notification) => {
            const id = notification.id || notification._id || `${notification.title}-${notification.createdAt}`;
            return <article className={`notification${notification.isRead ? "" : " unread"}`} key={id}>
              <div className="activity-icon"><Icon name={notification.type === "BORROW_REJECTED" ? "close" : "check"} /></div>
              <div><strong>{notification.title}</strong><p>{notification.message}</p></div>
              <time>{formatRelativeTime(notification.createdAt)}</time>
            </article>;
          })}</div>}
  </AppShell>;
}
