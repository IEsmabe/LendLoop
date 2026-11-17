import { useEffect, useState } from "react";
import { api } from "../api";
import { AppShell, Alert, Button, Icon, MetricCard, PageTitle, StateBlock } from "../components/ui";
import { formatRelativeTime } from "../utils";

export default function NotificationsPage({ navigate, session }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState("");
  const [actionError, setActionError] = useState("");
  const [creditScore, setCreditScore] = useState({ value: "", error: "", loading: true });
  const [rewardPoints, setRewardPoints] = useState({ value: "", error: "", loading: true });

  useEffect(() => {
    let active = true;
    api.listNotifications().then((result) => {
      const rows = Array.isArray(result) ? result : result.notifications;
      if (active) setNotifications(rows || []);
    }).catch((requestError) => {
      if (active) setError(requestError.message || "Unable to load notifications.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    api.getCreditScore().then((result) => {
      const score = result.creditScore ?? result.score;
      if (active) setCreditScore({
        value: score == null ? "" : String(score),
        error: score == null ? "Score not provided by API." : "",
        loading: false
      });
    }).catch((requestError) => {
      if (active) setCreditScore({ value: "", error: requestError.message || "Unable to load score.", loading: false });
    });
    api.getRewards().then((result) => {
      const points = result.points ?? result.rewardPoints;
      if (active) setRewardPoints({
        value: points == null ? "" : String(points),
        error: points == null ? "Points not provided by API." : "",
        loading: false
      });
    }).catch((requestError) => {
      if (active) setRewardPoints({ value: "", error: requestError.message || "Unable to load rewards.", loading: false });
    });
    return () => { active = false; };
  }, []);

  async function markRead(notification) {
    const id = notification.id || notification._id;
    if (!id) return setActionError("This notification has no ID and cannot be marked read.");
    setPendingId(id);
    setActionError("");
    try {
      await api.markNotificationRead(id);
      setNotifications((current) => current.map((entry) =>
        (entry.id || entry._id) === id ? { ...entry, isRead: true } : entry));
    } catch (requestError) {
      setActionError(requestError.message || "Unable to update notification.");
    } finally {
      setPendingId("");
    }
  }

  const creditState = creditScore.loading ? "Loading…" : creditScore.error;
  const rewardsState = rewardPoints.loading ? "Loading…" : rewardPoints.error;
  return <AppShell active="Notifications" session={session} navigate={navigate}>
    <PageTitle title="Notifications" text="Updates about your loans and account." />
    <div className="reputation-summary" aria-label="Your student score and rewards">
      <MetricCard label="LoopScore" value={creditScore.value} state={creditState} />
      <MetricCard label="Loop Points" value={rewardPoints.value} state={rewardsState} />
    </div>
    {actionError && <Alert type="error">{actionError}</Alert>}
    {loading ? <StateBlock type="loading" title="Loading notifications" message="Please wait while your updates are retrieved." />
      : error ? <StateBlock type="error" title="Unable to load notifications" message={error}
        action={<Button secondary onClick={() => window.location.reload()}>Try again</Button>} />
        : notifications.length === 0 ? <StateBlock title="You’re all caught up" message="New loan and account updates will appear here." />
          : <div className="notification-list">{notifications.map((notification) => {
            const id = notification.id || notification._id || `${notification.title}-${notification.createdAt}`;
            return <article className={`notification${notification.isRead ? "" : " unread"}`} key={id}>
              <div className="activity-icon"><Icon name={notification.type === "BORROW_REJECTED" ? "close" : "check"} /></div>
              <div><strong>{notification.title}</strong><p>{notification.message}</p></div>
              <time>{formatRelativeTime(notification.createdAt)}</time>
              {!notification.isRead && <Button secondary disabled={pendingId === id}
                onClick={() => void markRead(notification)}>{pendingId === id ? "Saving..." : "Mark read"}</Button>}
            </article>;
          })}</div>}
  </AppShell>;
}
