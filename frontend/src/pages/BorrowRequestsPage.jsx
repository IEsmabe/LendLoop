import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { AppShell, Alert, Button, PageTitle, StateBlock } from "../components/ui";

function formatDate(value) {
  if (!value) return "Not specified";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function statusLabel(status) {
  return ({ PENDING: "Pending", APPROVED: "Approved", REJECTED: "Declined", CANCELLED: "Cancelled" })[status] || status;
}

export default function BorrowRequestsPage({ navigate, session, onLogout }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api.getBorrowRequests(session.token);
      setRequests(Array.isArray(result.requests) ? result.requests : []);
    } catch (err) {
      setError(err.message || "Unable to load borrowing requests.");
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  async function decide(requestId, status) {
    setBusyId(requestId);
    setNotice("");
    setError("");
    try {
      const result = await api.updateBorrowRequestStatus(session.token, requestId, status);
      setNotice(result.message || "Borrowing request updated.");
      await loadRequests();
    } catch (err) {
      setError(err.message || "Unable to update this borrowing request.");
    } finally {
      setBusyId("");
    }
  }

  const incoming = requests.filter(request => String(request.owner?._id || request.owner) === String(session.user.id));
  const outgoing = requests.filter(request => String(request.borrower?._id || request.borrower) === String(session.user.id));

  function RequestCard({ request, received }) {
    const person = received ? request.borrower : request.owner;
    const name = person?.fullName || (received ? "ADNU student" : "Item owner");
    const item = request.item;
    return <article className="borrow-request-card">
      <div className="borrow-request-main">
        <div className="borrow-request-top">
          <span className="borrow-request-category">{item?.category || "Item request"}</span>
          <span className={`borrow-status ${String(request.status || "").toLowerCase()}`}>{statusLabel(request.status)}</span>
        </div>
        <h3>{item?.title || "Unavailable item"}</h3>
        <p className="borrow-person">{received ? "Requested by" : "Item owner"}: <strong>{name}</strong>{received && person?.email ? <span> · {person.email}</span> : null}</p>
        <div className="borrow-dates">
          <span><small>Borrow date</small><strong>{formatDate(request.borrowDate)}</strong></span>
          <span><small>Return date</small><strong>{formatDate(request.returnDate)}</strong></span>
        </div>
      </div>
      {received && request.status === "PENDING" ? <div className="borrow-actions">
        <Button disabled={busyId === request._id} onClick={() => decide(request._id, "APPROVED")}>{busyId === request._id ? "Updating…" : "Accept request"}</Button>
        <Button secondary disabled={busyId === request._id} onClick={() => decide(request._id, "REJECTED")}>Decline</Button>
      </div> : null}
    </article>;
  }

  return <AppShell active="Requests" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Borrow requests" text="Review requests for your listings and keep track of items you want to borrow." />
    <div className="borrow-page-actions"><Button secondary onClick={() => navigate("/items")}>← Back to discover</Button><Button secondary onClick={loadRequests} disabled={loading}>Refresh</Button></div>
    {notice ? <Alert type="success">{notice}</Alert> : null}
    {error ? <Alert type="error">{error}</Alert> : null}
    <section className="borrow-section">
      <div className="borrow-section-heading"><h2>Requests received</h2><span>{incoming.length}</span></div>
      <p className="borrow-section-help">These are students asking to borrow items that you listed.</p>
      {loading ? <StateBlock type="loading" title="Loading requests" message="Retrieving your borrowing requests." />
        : incoming.length ? <div className="borrow-request-list">{incoming.map(request => <RequestCard key={request._id} request={request} received />)}</div>
        : <StateBlock title="No incoming requests" message="When someone requests one of your items, it will appear here." />}
    </section>
    <section className="borrow-section">
      <div className="borrow-section-heading"><h2>Requests sent</h2><span>{outgoing.length}</span></div>
      <p className="borrow-section-help">Track the status of items you have requested to borrow.</p>
      {loading ? null : outgoing.length ? <div className="borrow-request-list">{outgoing.map(request => <RequestCard key={request._id} request={request} />)}</div>
        : <StateBlock title="No requests sent" message="Items you request to borrow will appear here." />}
    </section>
  </AppShell>;
}
