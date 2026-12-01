import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

export default function useStudentUpdates(session, path) {
  const token = session?.token;
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [creditScore, setCreditScore] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const result = await api.getNotifications(token);
      setNotifications(result.notifications || []);
      setUnreadCount(result.pagination?.unreadCount || 0);
    } catch (failure) {
      setError(failure.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadRewards = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [scoreResult, rewardResult] = await Promise.all([
        api.getMyCreditScore(token),
        api.getMyRewards(token)
      ]);
      setCreditScore(scoreResult.creditScore || null);
      setRewards(rewardResult.rewards || []);
      setTotalPoints(Number(rewardResult.totalPoints) || 0);
    } catch (failure) {
      setError(failure.message || "Unable to load your credit score and rewards.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const markRead = useCallback(async (id) => {
    if (!token) return;
    setError("");
    try {
      await api.markNotificationRead(token, id);
      setNotifications(previous => previous.map(item =>
        String(item._id || item.id) === String(id) ? { ...item, isRead: true } : item
      ));
      setUnreadCount(previous => Math.max(0, previous - 1));
    } catch (failure) {
      setError(failure.message || "Unable to mark this notification as read.");
    }
  }, [token]);

  const markAllRead = useCallback(async () => {
    if (!token) return;
    setError("");
    try {
      await api.markAllNotificationsRead(token);
      setNotifications(previous => previous.map(item => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch (failure) {
      setError(failure.message || "Unable to mark notifications as read.");
    }
  }, [token]);

  useEffect(() => {
    if (path === "/notifications") void loadNotifications();
    if (path === "/rewards") void loadRewards();
  }, [path, loadNotifications, loadRewards]);

  return {
    notifications, unreadCount, creditScore, rewards, totalPoints,
    loading, error, loadNotifications, loadRewards, markRead, markAllRead
  };
}
