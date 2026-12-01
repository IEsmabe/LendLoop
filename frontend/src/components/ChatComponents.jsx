import { useState } from "react";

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

export function MessageBubble({ message, currentUser, otherUser }) {
  const senderId = getId(message.senderId || message.sender);
  const mine = senderId && senderId === getId(currentUser);
  const sender = message.sender && typeof message.sender === "object"
    ? message.sender
    : mine ? currentUser : otherUser;
  const senderName = message.senderName || getName(sender);
  const content = message.content ?? message.text ?? "";
  const timestamp = message.createdAt || message.sentAt;
  const parsedDate = timestamp ? new Date(timestamp) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime());

  return <article className={`chat-message${mine ? " mine" : ""}`}>
    <Avatar person={{ ...sender, fullName: senderName }} className="message-avatar" />
    <div className="chat-message-content">
      <p className="chat-message-sender">{senderName}</p>
      <div className="chat-bubble">{content}</div>
      <div className="chat-message-meta">
        <time dateTime={validDate ? parsedDate.toISOString() : undefined} title={validDate ? parsedDate.toLocaleString() : undefined}>
          {formatTime(timestamp, true)}
        </time>
        {mine ? <span className="chat-sent-mark" aria-label="Sent">✓</span> : null}
      </div>
    </div>
  </article>;
}

export function MessageComposer({ onSend, disabled = false, sending = false, error = "" }) {
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const canSend = Boolean(draft.trim()) && !disabled && !sending && Boolean(onSend);

  async function submit(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !onSend || disabled || sending) return;

    setSendError("");
    try {
      await onSend(content);
      setDraft("");
    } catch (sendFailure) {
      setSendError(sendFailure?.message || "Unable to send this message. Please try again.");
    }
  }

  return <form className="chat-composer" onSubmit={submit}>
    <label className="sr-only" htmlFor="chat-message-input">Write a message</label>
    <div className="chat-composer-box">
      <textarea
        id="chat-message-input"
        className="chat-composer-input"
        rows="1"
        maxLength={2000}
        placeholder="Write a message..."
        value={draft}
        disabled={disabled || sending}
        onChange={event => {
          setDraft(event.target.value);
          setSendError("");
        }}
        onKeyDown={event => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      <button className="chat-send-button" type="submit" disabled={!canSend} aria-label="Send message">
        {sending ? <span className="chat-send-spinner" aria-hidden="true" /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m21 3-7.5 18-3.8-7.7L2 9.5 21 3Z" /><path d="M9.7 13.3 14 9" /></svg>}
      </button>
    </div>
    {sendError || error ? <p className="chat-compose-error" role="alert">{sendError || error}</p> : null}
    <div className="chat-composer-hint">
      <span>Be respectful and never share sensitive information.</span>
      <span><kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</span>
    </div>
  </form>;
}
