import { useEffect, useMemo, useState } from "react";
import { AppShell, Button, PageTitle, StateBlock } from "../components/ui";
import { MessageBubble, MessageComposer } from "../components/ChatComponents";
import "../chat.css";

export { MessageBubble, MessageComposer };

function getId(value) {
  if (value && typeof value === "object") return String(value._id || value.id || "");
  return value == null ? "" : String(value);
}

function getName(person) {
  return person?.fullName || person?.name || "ADNU student";
}

function getInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase() || "?";
}

function formatTime(value, includeDate = false) {
  if (!value) return "Time unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return new Intl.DateTimeFormat(undefined, includeDate
    ? { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
    : { hour: "numeric", minute: "2-digit" }).format(date);
}

function Avatar({ person, className = "" }) {
  const name = getName(person);
  return <span className={`chat-avatar${className ? ` ${className}` : ""}`} aria-hidden="true">
    {person?.avatarUrl ? <img src={person.avatarUrl} alt="" /> : getInitials(name)}
  </span>;
}

function ConversationSkeleton() {
  return <div className="chat-skeleton" aria-hidden="true">
    <span className="chat-skeleton-avatar" />
    <span className="chat-skeleton-copy"><i /><i /></span>
  </div>;
}

export default function ChatPage({
  session,
  navigate,
  onLogout,
  conversations = [],
  messagesByConversation = {},
  loading = false,
  error = "",
  messagesLoading = false,
  messagesError = "",
  sending = false,
  sendError = "",
  onRetry,
  onRetryMessages,
  onSelectConversation,
  onSendMessage
}) {
  const [activeId, setActiveId] = useState("");
  const [search, setSearch] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const currentUser = session?.user || {};
  const currentUserId = getId(currentUser);

  useEffect(() => {
    if (!conversations.length) {
      setActiveId("");
      setChatOpen(false);
      return;
    }
    if (!conversations.some(conversation => getId(conversation) === activeId)) {
      const firstConversationId = getId(conversations[0]);
      setActiveId(firstConversationId);
      onSelectConversation?.(firstConversationId);
    }
  }, [conversations, activeId, onSelectConversation]);

  const activeConversation = conversations.find(conversation => getId(conversation) === activeId);
  const otherUser = activeConversation?.otherUser || activeConversation?.participant || activeConversation?.user || {};
  const messages = messagesByConversation[activeId] || [];
  const visibleConversations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter(conversation => {
      const person = conversation.otherUser || conversation.participant || conversation.user;
      const latest = conversation.lastMessage || {};
      const itemName = conversation.item?.title || conversation.itemTitle || "";
      return `${getName(person)} ${itemName} ${latest.content || latest.text || ""}`.toLowerCase().includes(term);
    });
  }, [conversations, search]);

  function chooseConversation(conversation) {
    const id = getId(conversation);
    setActiveId(id);
    setChatOpen(true);
    onSelectConversation?.(id);
  }

  function sendMessage(content) {
    if (!activeId || !onSendMessage) return Promise.reject(new Error("Messaging is not connected yet."));
    return onSendMessage(activeId, content);
  }

  return <AppShell active="Messages" session={session} navigate={navigate} onLogout={onLogout}>
    <div className="chat-page">
      <PageTitle title="Messages" text="Chat with your campus community." />
      <section className={`chat-workspace${chatOpen ? " chat-open" : ""}`} aria-label="Messages">
        <aside className="chat-inbox" aria-label="Conversations">
          <div className="chat-inbox-heading">
            <p className="chat-eyebrow">Stay in the loop</p>
            <h2>Conversations</h2>
          </div>
          <label className="chat-search-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
            <span className="sr-only">Search conversations</span>
            <input className="chat-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search conversations..." autoComplete="off" />
          </label>
          <div className="chat-conversation-list" aria-live="polite">
            {loading ? <><p className="chat-list-label">Recent</p>{[0, 1, 2, 3].map(index => <ConversationSkeleton key={index} />)}</>
              : error ? <StateBlock type="error" title="Couldn't load messages" message={error} action={onRetry ? <Button secondary onClick={onRetry}>Try again</Button> : null} />
                : conversations.length === 0 ? <StateBlock title="No conversations yet" message="When you connect with another student, your chats will show up here." />
                  : visibleConversations.length === 0 ? <StateBlock title="No conversations found" message="Try another name or search term." />
                    : <><p className="chat-list-label">Recent</p>{visibleConversations.map(conversation => {
                      const id = getId(conversation);
                      const person = conversation.otherUser || conversation.participant || conversation.user || {};
                      const latest = conversation.lastMessage || {};
                      const latestContent = latest.content || latest.text || "Start a conversation";
                      const mine = getId(latest.senderId || latest.sender) === currentUserId;
                      const itemTitle = conversation.item?.title || conversation.itemTitle || "";
                      return <button key={id} type="button" className="chat-conversation" aria-current={id === activeId ? "true" : undefined} onClick={() => chooseConversation(conversation)}>
                        <Avatar person={person} className="conversation-avatar" />
                        <span className="chat-conversation-copy">
                          <span className="chat-conversation-top"><span className="chat-conversation-name">{getName(person)}</span><time>{formatTime(latest.createdAt || conversation.updatedAt)}</time></span>
                          {itemTitle ? <span className="chat-conversation-item">{itemTitle}</span> : null}
                          <span className="chat-conversation-bottom"><span className="chat-conversation-preview">{mine ? "You: " : ""}{latestContent}</span>{conversation.unreadCount > 0 ? <span className="chat-unread" aria-label={`${conversation.unreadCount} unread messages`}>{conversation.unreadCount}</span> : null}</span>
                        </span>
                      </button>;
                    })}</>}
          </div>
          <div className="chat-inbox-footer">Keep it kind. Keep it on campus.</div>
        </aside>

        <section className="chat-panel" aria-label="Chat">
          {activeConversation ? <>
            <header className="chat-header">
              <button className="chat-mobile-back" type="button" aria-label="Back to conversations" onClick={() => setChatOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /><path d="M20 12H9" /></svg>
              </button>
              <div className="chat-person">
                <Avatar person={otherUser} className="chat-person-avatar" />
                <div className="chat-person-copy"><h2>{getName(otherUser)}</h2><span>ADNU student</span></div>
              </div>
            </header>
            {activeConversation.item || activeConversation.itemTitle ? <div className="chat-context-card">
              <span className="chat-book-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16M8 7h8M8 11h7" /></svg></span>
              <span className="chat-context-copy"><small>{activeConversation.item?.category || activeConversation.category || "Listing"}</small><strong>{activeConversation.item?.title || activeConversation.itemTitle}</strong></span>
            </div> : null}
            <div className="chat-messages" role="log" aria-live="polite" aria-relevant="additions text">
              {messagesLoading ? <StateBlock type="loading" title="Loading messages" message="Retrieving this conversation." />
                : messagesError ? <StateBlock type="error" title="Couldn't load this conversation" message={messagesError} action={onRetryMessages ? <Button secondary onClick={() => onRetryMessages(activeId)}>Try again</Button> : null} />
                  : messages.length === 0 ? <StateBlock title="Start the conversation" message={`Say hello to ${getName(otherUser)} and work out the details together.`} />
                    : <><div className="chat-date-divider"><span>Recent messages</span></div>{messages.map(message => <MessageBubble key={getId(message) || `${message.createdAt}-${message.content}`} message={message} currentUser={currentUser} otherUser={otherUser} />)}</>}
            </div>
            <MessageComposer onSend={sendMessage} sending={sending} disabled={messagesLoading || Boolean(messagesError)} error={sendError} />
          </> : <div className="chat-select-state"><StateBlock title="Your messages" message="Choose a conversation to view your messages." /></div>}
        </section>
      </section>
    </div>
  </AppShell>;
}
