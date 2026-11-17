import { useState } from "react";
import { AppShell, Alert, Button, Icon, StateBlock } from "../components/ui";
import { addDays, localDate } from "../utils";

export default function ItemDetailsPage({ navigate, session, onLogout, item, onBorrow }) {
  const [borrowDate, setBorrowDate] = useState(localDate(new Date()));
  const [returnDate, setReturnDate] = useState(localDate(addDays(new Date(), 1)));
  const [feedback, setFeedback] = useState(null);

  function requestBorrow(event) {
    event.preventDefault();
    if (returnDate <= borrowDate) {
      return setFeedback({ type: "error", message: "Choose a return date after the borrow date." });
    }
    if (!onBorrow) {
      return setFeedback({ type: "error", message: "Borrowing is not connected yet." });
    }
    onBorrow({ itemId: item._id, borrowDate, returnDate });
  }

  return <AppShell active="Discover" session={session} navigate={navigate} onLogout={onLogout}>
    <button type="button" className="link-btn back" onClick={() => navigate("/items")}>← Back to discover</button>
    {!item ? <StateBlock title="Item details unavailable"
      message="Item details will appear when the catalog integration is connected." />
      : <div className="detail-grid">
        {item.imageUrl ? <img className="detail-image" src={item.imageUrl} alt={item.title} />
          : <div className="detail-image detail-placeholder" role="img" aria-label="No item photo provided">
            <Icon name="camera" size={42} /><span>No photo provided</span>
          </div>}
        <section className="detail-info">
          <div className="detail-meta"><span className="pill active-pill">{item.status}</span>
            <span className="pill">{conditionLabel(item.condition)}</span></div>
          <div className="eyebrow">{item.category}</div>
          <h1>{item.title}</h1>
          <p className="detail-description">{item.description}</p>
          <p className="detail-price">{formatRate(item.dailyRate)}</p>
          <div className="lender"><div className="avatar">{initials(item.owner?.fullName)}</div>
            <div><small>LISTED BY</small><strong>{item.owner?.fullName || "ADNU student"}</strong>
              <p>ADNU community member</p></div></div>
          <form className="request-box" onSubmit={requestBorrow}>
            <h2>Request to borrow</h2>
            {feedback && <Alert type={feedback.type}>{feedback.message}</Alert>}
            <div className="field"><label htmlFor="borrow-date">Borrow date</label>
              <input id="borrow-date" type="date" min={localDate(new Date())} value={borrowDate}
                onChange={(event) => setBorrowDate(event.target.value)} required /></div>
            <div className="field"><label htmlFor="return-date">Proposed return date</label>
              <input id="return-date" type="date" min={localDate(addDays(new Date(borrowDate), 1))} value={returnDate}
                onChange={(event) => setReturnDate(event.target.value)} required /></div>
            <Button type="submit" className="full">Request to borrow</Button>
          </form>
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
