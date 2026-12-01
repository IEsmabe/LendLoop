import { useState } from "react";
import { AppShell, Alert, Button, Icon, StateBlock } from "../components/ui";

function localDate(date) {
  const year = date.getFullYear(), month = String(date.getMonth() + 1).padStart(2, "0"), day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
export default function ItemDetailsPage({ navigate, session, onLogout, item, loading, error, onRetry, onBorrow, onStartChat }) {
  const today = localDate(new Date());
  const tomorrow = localDate(new Date(Date.now() + 86400000));
  const [borrowDate, setBorrowDate] = useState(today);
  const [returnDate, setReturnDate] = useState(tomorrow);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);\n  const [chatBusy, setChatBusy] = useState(false);\n  const [chatError, setChatError] = useState("");\n  const [chatBusy, setChatBusy] = useState(false);\n  const [chatError, setChatError] = useState("");

  async function requestBorrow(event) {
    event.preventDefault();
    if (returnDate <= borrowDate) return setFeedback({ type: "error", message: "Choose a return date after the borrow date." });
    setBusy(true); setFeedback(null);
    try {
      const result = await onBorrow({ itemId: item._id, borrowDate, returnDate });
      setFeedback({ type: "success", message: result.message || "Borrowing request submitted." });
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Unable to submit your borrowing request. Please try again." });
    } finally { setBusy(false); }
  }

  return <AppShell active="Discover" session={session} navigate={navigate} onLogout={onLogout}>
    <button type="button" className="link-btn back" onClick={() => navigate("/items")}>← Back to discover</button>
    {loading ? <StateBlock type="loading" title="Loading item" message="Retrieving item details." />
      : error || !item ? <StateBlock type="error" title="Item unavailable" message={error || "This item could not be found."}
          action={onRetry ? <Button secondary onClick={onRetry}>Try again</Button> : null} />
      : <div className="detail-grid">
        {item.imageUrl ? <img className="detail-image" src={item.imageUrl} alt={item.title} />
          : <div className="detail-image detail-placeholder" role="img" aria-label="No item photo provided"><Icon name="camera" size={42} /><span>No photo provided</span></div>}
        <section className="detail-info">
          <div className="detail-meta"><span className="pill active-pill">{item.status}</span><span className="pill">{item.condition?.replace("_", " ")}</span></div>
          <div className="eyebrow">{item.category}</div><h1>{item.title}</h1>
          <p className="detail-description">{item.description}</p>
          <p className="detail-price">{item.dailyRate === 0 ? "Free to borrow" : `₱${item.dailyRate} per day`}</p>
          <div className="lender"><div className="avatar">{(item.owner?.fullName || "ADNU").slice(0, 1)}</div>
            <div><small>LISTED BY</small><strong>{item.owner?.fullName || "ADNU student"}</strong><p>ADNU community member</p></div></div>
          {String(item.owner?._id || item.owner) !== String(session.user.id) && <div className="request-box">
            {chatError && <Alert type="error">{chatError}</Alert>}
            <Button secondary type="button" disabled={chatBusy} onClick={async () => {
              setChatBusy(true);
              setChatError("");
              try {
                await onStartChat(item);
                navigate("/messages");
              } catch (failure) {
                setChatError(failure.message || "Unable to start a conversation. Please try again.");
              } finally {
                setChatBusy(false);
              }
            }}>{chatBusy ? "Opening chat…" : "Message owner"}</Button>
          </div>}
          {String(item.owner?._id || item.owner) === String(session.user.id) ? <Alert type="info">This is your listing. You cannot borrow your own item.</Alert>
            : <form className="request-box" onSubmit={requestBorrow}>
              <h2>Request to borrow</h2>{feedback && <Alert type={feedback.type}>{feedback.message}</Alert>}
              <div className="field"><label htmlFor="borrow-date">Borrow date</label><input id="borrow-date" type="date" min={today} value={borrowDate} onChange={e => setBorrowDate(e.target.value)} required /></div>
              <div className="field"><label htmlFor="return-date">Proposed return date</label><input id="return-date" type="date" min={borrowDate} value={returnDate} onChange={e => setReturnDate(e.target.value)} required /></div>
              <Button type="submit" disabled={busy} className="full">{busy ? "Submitting…" : "Request to borrow"}</Button>
            </form>}
        </section>
      </div>}
  </AppShell>;
}
