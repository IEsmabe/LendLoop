import { useEffect, useState } from "react";
import { api } from "../api";
import { AppShell, Alert, Button, Icon, PageTitle, StateBlock } from "../components/ui";
import { addDays, localDate } from "../utils";

export default function ItemDetailsPage({ navigate, session, id }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [borrowDate, setBorrowDate] = useState(localDate(new Date()));
  const [returnDate, setReturnDate] = useState(localDate(addDays(new Date(), 1)));
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api.getItem(id).then(({ item: found }) => { if (active) setItem(found); })
      .catch((requestError) => { if (active) setError(requestError.message || "Unable to load this item."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  async function requestBorrow(event) {
    event.preventDefault();
    if (!session.user.id) return setFeedback({ type: "error", message: "Your session is missing account details. Sign in again." });
    if (returnDate <= borrowDate) return setFeedback({ type: "error", message: "Choose a return date after the borrow date." });
    setBusy(true);
    setFeedback(null);
    try {
      const result = await api.createBorrowRequest({ userId: session.user.id, itemId: id, borrowDate, returnDate });
      setFeedback({ type: "success", message: result.message || "Your borrowing request was sent." });
    } catch (requestError) {
      setFeedback({ type: "error", message: requestError.message || "Unable to submit your request." });
    } finally {
      setBusy(false);
    }
  }

  const ownerId = item && typeof item.owner === "object" ? item.owner._id || item.owner.id : item?.owner;
  const isOwner = String(ownerId || "") === String(session.user.id || "");

  return <AppShell active="Discover" session={session} navigate={navigate}>
    <button type="button" className="link-btn back" onClick={() => navigate("/items")}>← Back to discover</button>
    {loading ? <StateBlock type="loading" title="Loading item" message="Please wait while we retrieve this listing." />
      : error || !item ? <StateBlock type="error" title="Unable to load item" message={error || "Item not found."}
        action={<Button secondary onClick={() => navigate("/items")}>Back to discover</Button>} />
        : <div className="detail-grid">
          {item.imageUrl ? <img className="detail-image" src={item.imageUrl} alt={item.title} />
            : <div className="detail-image detail-placeholder" role="img" aria-label="No item photo provided">
              <Icon name="camera" size={42} /><span>No photo provided</span>
            </div>}
          <section className="detail-info">
            <div className="detail-meta"><span className="pill active-pill">{item.status === "AVAILABLE" ? "Available" : item.status}</span>
              <span className="pill">{conditionLabel(item.condition)}</span></div>
            <div className="eyebrow">{item.category}</div>
            <h1>{item.title}</h1>
            <p className="detail-description">{item.description}</p>
            <p className="detail-price">{formatRate(item.dailyRate)}</p>
            <div className="lender"><div className="avatar">{initials(typeof item.owner === "object" ? item.owner.fullName : "")}</div>
              <div><small>LISTED BY</small>
                <strong>{typeof item.owner === "object" ? item.owner.fullName || "ADNU student" : "ADNU student"}</strong>
                <p>ADNU community member</p></div></div>
            {isOwner ? <StateBlock title="Your listing" message="You cannot request to borrow an item you listed."
              action={<Button secondary onClick={() => navigate(`/items/${encodeURIComponent(id)}/edit`)}>Edit listing</Button>} />
              : <form className="request-box" onSubmit={requestBorrow}>
                <h2>Request to borrow</h2>
                {feedback && <Alert type={feedback.type}>{feedback.message}</Alert>}
                <div className="field"><label htmlFor="borrow-date">Borrow date</label>
                  <input id="borrow-date" type="date" min={localDate(new Date())} value={borrowDate}
                    onChange={(event) => setBorrowDate(event.target.value)} required /></div>
                <div className="field"><label htmlFor="return-date">Proposed return date</label>
                  <input id="return-date" type="date" min={localDate(addDays(new Date(borrowDate), 1))} value={returnDate}
                    onChange={(event) => setReturnDate(event.target.value)} required /></div>
                <Button type="submit" disabled={busy || item.status !== "AVAILABLE"} className="full">
                  {busy ? "Sending request..." : "Request to borrow"}
                </Button>
              </form>}
          </section>
        </div>}
  </AppShell>;
}

function conditionLabel(condition) {
  return ({ NEW: "New", LIKE_NEW: "Like new", GOOD: "Good", FAIR: "Fair" })[condition] || condition;
}

function formatRate(rate) {
  return rate === 0 ? "Free to borrow" : `₱${rate} per day`;
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "?";
}
