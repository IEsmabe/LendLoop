import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

function getId(value) {
  if (value && typeof value === "object") return String(value._id || value.id || "");
  return value == null ? "" : String(value);
}

export default function useChat(session, path) {
  const token = session?.token;
  const currentUserId = getId(session?.user);
  const [conversations, setConversations] = useState([]);
  const [messagesByConversation, setMessagesByConversation] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const normalizeConversation = useCallback(chat => {
    const participants = chat.participants || [];
    const otherUser = participants.find(person => getId(person) !== currentUserId) || {};
    return { ...chat, otherUser };
  }, [currentUserId]);

  const loadConversations = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const result = await api.getChats(token);
      setConversations((result.conversations || []).map(normalizeConversation));
    } catch (failure) {
      setError(failure.message || "Unable to load your conversations.");
    } finally {
      setLoading(false);
    }
  }, [token, normalizeConversation]);

  const createConversation = useCallback(async (recipientId, itemId) => {
    if (!token) throw new Error("Please log in again to start a conversation.");
    const result = await api.createChat(token, recipientId, itemId);
    const conversation = normalizeConversation(result.chat);
    setConversations(previous => [
      conversation,
      ...previous.filter(existing => getId(existing) !== getId(conversation))
    ]);
    return conversation;
  }, [token, normalizeConversation]);

  const loadMessages = useCallback(async chatId => {
    if (!token || !chatId) return;
    setActiveId(chatId);
    setMessagesLoading(true);
    setMessagesError("");
    try {
      const result = await api.getChatMessages(token, chatId);
      setMessagesByConversation(previous => ({ ...previous, [chatId]: result.messages || [] }));
    } catch (failure) {
      setMessagesError(failure.message || "Unable to load this conversation.");
    } finally {
      setMessagesLoading(false);
    }
  }, [token]);

  const sendMessage = useCallback(async (chatId, content) => {
    if (!token) throw new Error("Please log in again to send a message.");
    setSending(true);
    setSendError("");
    try {
      const result = await api.sendChatMessage(token, chatId, content);
      setMessagesByConversation(previous => ({
        ...previous,
        [chatId]: [...(previous[chatId] || []), result.message]
      }));
      await loadConversations();
      return result.message;
    } catch (failure) {
      setSendError(failure.message || "Unable to send this message.");
      throw failure;
    } finally {
      setSending(false);
    }
  }, [token, loadConversations]);

  useEffect(() => {
    if (!token || path !== "/messages") return;
    loadConversations();
  }, [token, path, loadConversations]);

  useEffect(() => {
    if (!token || path !== "/messages" || !activeId) return;
    const interval = window.setInterval(async () => {
      try {
        const result = await api.getChatMessages(token, activeId);
        setMessagesByConversation(previous => ({ ...previous, [activeId]: result.messages || [] }));
      } catch {
        // Keep the last successfully loaded messages; the user can retry manually.
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [token, path, activeId]);

  const retryMessages = useCallback(chatId => loadMessages(chatId), [loadMessages]);

  return {
    conversations,
    messagesByConversation,
    loading,
    error,
    messagesLoading,
    messagesError,
    sending,
    sendError,
    loadConversations,
    createConversation,
    loadMessages,
    sendMessage,
    retryMessages
  };
}
