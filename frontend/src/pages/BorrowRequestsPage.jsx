import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { AppShell, Alert, Button, PageTitle, StateBlock } from "../components/ui";

const labels = {
  PENDING: "Pending",
  APPROVED: "Active loan",
  REJECTED: "Declined",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURNED: "Returned"
};

function formatDate(value) {
  if (!value) return "Not specified";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not specified";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function BorrowRequestsPage({ navigate, session, onLogout }) {
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState("borrowing");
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
      setError(err.message || "Unable to load your loans.");
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  async function updateStatus(requestId, status) {
    setBusyId(requestId);
    setNotice("");
    setError("");
    try {
      const result = await api.updateBorrowRequestStatus(session.token, requestId, status);
      setNotice(result.message || "Borrowing request updated.");
      await loadRequests();
    } catch (err) {
      setError(err.message || "Unable to update this request.");
    } finally {
      setBusyId("");
    }
  }

  async function updateReturn(requestId, action) {
    setBusyId(requestId);
    setNotice("");
    setError("");
    try {
      const result = await api.updateBorrowReturn(session.token, requestId, action);
      setNotice(result.message || "Loan status updated.");
      await loadRequests();
    } catch (err) {
      setError(err.message || "Unable to update the return status.");
    } finally {
      setBusyId("");
    }
  }

  const currentId = String(session.user.id || session.user._id);
  const borrowing = requests.filter(request => String(request.borrower?._id || request.borrower) === currentId);
  const lending = requests.filter(request => String(request.owner?._id || request.owner) === currentId);
  const visible = tab === "borrowing" ? borrowing : lending;

  function LoanCard({ request, received }) {
    const item = request.item || {};
    const otherPerson = received ? request.borrower : request.owner;
    const otherName = otherPerson?.fullName || (received ? "ADNU student" : "Item owner");
    const status = request.status || "PENDING";
    const isBusy = busyId === request._id;
    const isOverdue = request.returnDate && new Date(request.returnDate) < new Date() && status === "APPROVED";

    return <article className="loan-row">
      <div className="loan-copy">
        <div className="loan-status-line">
          <span className={"loan-status " + status.toLowerCase()}>{labels[status] || status}</span>
          <span className="loan-category">{item.category || "ITEM"}</span>
        </div>
        <h3>{item.title || "Item listing unavailable"}</h3>
        <p className="loan-person">{received ? "Requested by " : "Borrowed from "}<strong>{otherName}</strong></p>
      </div>
      <div className="loan-date">
        <small>{status === "PENDING" ? "REQUESTED" : "RETURN BY"}</small>
        <strong>{status === "PENDING" ? formatDate(request.createdAt || request.borrowDate) : formatDate(request.returnDate)}</strong>
        <span className={isOverdue ? "overdue" : ""}>{isOverdue ? "Past due" : status === "RETURNED" ? "Completed" : status === "RETURN_REQUESTED" ? "Awaiting confirmation" : status === "PENDING" ? "Awaiting response" : " "}</span>
      </div>
      <div className="loan-actions">
        {received && status === "PENDING" ? <>
          <Button disabled={isBusy} onClick={() => updateStatus(request._id, "APPROVED")}>{isBusy ? "Updating…" : "Accept request"}</Button>
          <Button secondary disabled={isBusy} onClick={() => updateStatus(request._id, "REJECTED")}>Decline</Button>
        </> : null}
        {!received && status === "APPROVED" ? <Button disabled={isBusy} onClick={() => updateReturn(request._id, "REQUEST_RETURN")}>{isBusy ? "Updating…" : "Request return"}</Button> : null}
        {received && status === "RETURN_REQUESTED" ? <Button disabled={isBusy} onClick={() => updateReturn(request._id, "CONFIRM_RETRIEVAL")}>{isBusy ? "Updating…" : "Confirm return"}</Button> : null}
      </div>
    </article>;
  }

  return <AppShell active="Requests" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="My loans" text="Track requests, active loans, and lending activity." />
    {notice ? <Alert type="success">{notice}</Alert> : null}
    {error ? <Alert type="error">{error}</Alert> : null}
    <div className="loans-toolbar">
      <div className="loan-tabs" role="tablist" aria-label="Loan activity">
        <button type="button" role="tab" aria-selected={tab === "borrowing"} className={tab === "borrowing" ? "selected" : ""} onClick={() => setTab("borrowing")}>Borrowing <span>{borrowing.length}</span></button>
        <button type="button" role="tab" aria-selected={tab === "lending"} className={tab === "lending" ? "selected" : ""} onClick={() => setTab("lending")}>Lending <span>{lending.length}</span></button>
      </div>
      <button type="button" className="loan-refresh" onClick={loadRequests} disabled={loading}>Refresh</button>
    </div>
    <section className="loan-list" role="tabpanel">
      {loading ? <StateBlock type="loading" title="Loading your loans" message="Retrieving your borrowing and lending activity." />
        : error && visible.length === 0 ? <StateBlock type="error" title="Unable to load loans" message={error} action={<Button onClick={loadRequests}>Try again</Button>} />
        : visible.length ? visible.map(request => <LoanCard key={request._id} request={request} received={tab === "lending"} />)
        : <StateBlock title={tab === "borrowing" ? "No borrowed items yet" : "No lending activity yet"} message={tab === "borrowing" ? "Items you request to borrow will appear here." : "Requests for your listed items will appear here."} />}
    </section>
  </AppShell>;
}
