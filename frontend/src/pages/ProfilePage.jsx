import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { AppShell } from "../components/ui";
import "../profile.css";

const labels = {
  PENDING: "Pending approval",
  APPROVED: "Currently borrowed",
  REJECTED: "Declined",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURNED: "Returned"
};

export default function ProfilePage({ user, session, navigate, onLogout }) {
  const [activeTab, setActiveTab] = useState("profile");
  const [requests, setRequests] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [archivingId, setArchivingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadActivity = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api.getBorrowRequests(session.token);
      setRequests(Array.isArray(result.requests) ? result.requests : []);
    } catch (err) {
      setError(err.message || "Unable to load your borrowing and lending activity.");
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  const loadMyListings = useCallback(async () => {
    if (session.user?.role !== "STUDENT") {
      setMyItems([]);
      setListingsLoading(false);
      return;
    }
    setListingsLoading(true);
    try {
      const result = await api.getMyItems(session.token);
      setMyItems(Array.isArray(result.items) ? result.items : []);
    } catch (err) {
      setError(err.message || "Unable to load your listings.");
    } finally {
      setListingsLoading(false);
    }
  }, [session.token, session.user?.role]);

  useEffect(() => { loadActivity(); loadMyListings(); }, [loadActivity, loadMyListings]);

  async function archiveListing(item) {
    if (!window.confirm("Archive this listing? It will disappear from Discover, but its borrowing history will be kept.")) return;
    setArchivingId(item._id);
    setError("");
    setNotice("");
    try {
      const result = await api.archiveItem(session.token, item._id);
      setNotice(result.message || "Listing archived.");
      await loadMyListings();
    } catch (err) {
      setError(err.message || "Unable to archive this listing.");
    } finally {
      setArchivingId("");
    }
  }

  async function updateReturn(requestId, action) {
    setBusyId(requestId);
    setNotice("");
    setError("");
    try {
      const result = await api.updateBorrowReturn(session.token, requestId, action);
      setNotice(result.message || "Return status updated.");
      await loadActivity();
    } catch (err) {
      setError(err.message || "Unable to update the return status.");
    } finally {
      setBusyId("");
    }
  }

  const borrowed = requests.filter(r => String(r.borrower?._id || r.borrower) === String(session.user.id));
  const lent = requests.filter(r => String(r.owner?._id || r.owner) === String(session.user.id));
  const initials = (user?.fullName || "Student").split(" ").filter(Boolean)
    .slice(0, 2).map(part => part[0].toUpperCase()).join("");

  function ActivityList({ records, received }) {
    if (!records.length) return <p className="profile-empty">No {received ? "lent items" : "borrowed items"} to display yet.</p>;
    return <div className="profile-activity-list">
      {records.map(record => {
        const otherPerson = received ? record.borrower : record.owner;
        const status = record.status;
        return <article className="profile-activity-item" key={record._id}>
          <div className="profile-activity-heading">
            <div><h3>{record.item?.title || "Item listing unavailable"}</h3><p>{record.item?.category || "Item"}</p></div>
            <span className={`profile-activity-status ${String(status).toLowerCase()}`}>{labels[status] || status}</span>
          </div>
          <p className="profile-activity-person">{received ? "Borrower" : "Lender"}: {otherPerson?.fullName || "ADNU student"}</p>
          <p className="profile-activity-dates">Borrow: {record.borrowDate ? new Date(record.borrowDate).toLocaleDateString() : "—"} · Due: {record.returnDate ? new Date(record.returnDate).toLocaleDateString() : "—"}</p>
          {received && status === "RETURN_REQUESTED" ? (
            <button className="profile-action-button" disabled={busyId === record._id} onClick={() => updateReturn(record._id, "CONFIRM_RETRIEVAL")}>
              {busyId === record._id ? "Updating…" : "Confirm Retrieval"}
            </button>
          ) : null}
          {!received && status === "APPROVED" ? (
            <button className="profile-action-button" disabled={busyId === record._id} onClick={() => updateReturn(record._id, "REQUEST_RETURN")}>
              {busyId === record._id ? "Sending…" : "Return Item"}
            </button>
          ) : null}
        </article>;
      })}
    </div>;
  }

  return (
    <AppShell active="Profile" session={session} navigate={navigate} onLogout={onLogout}>
      <div className="profile-shell">
        <section className="profile-card">
          <header className="profile-header">
            <nav className="profile-nav" aria-label="Profile sections">
              <button className={activeTab === "profile" ? "active" : ""} onClick={() => setActiveTab("profile")} type="button">Profile</button>
              <button className={activeTab === "account" ? "active" : ""} onClick={() => setActiveTab("account")} type="button">Account</button>
            </nav>
          </header>
          {activeTab === "profile" ? (
            <div className="profile-content">
              <section className="profile-hero">
                <div className="profile-avatar">{initials || "S"}</div>
                <div>
                  <p className="profile-eyebrow">ADNU STUDENT PROFILE</p>
                  <h1>{user?.fullName || "Student"}</h1>
                  <p className="profile-email">{user?.email}</p>
                  <span className="profile-status">Authenticated account</span>
                </div>
              </section>
              <div className="profile-grid">
                <section className="profile-panel">
                  <h2>Personal details</h2>
                  <div className="profile-detail"><span>Full name</span><strong>{user?.fullName || "Not provided"}</strong></div>
                  <div className="profile-detail"><span>University email</span><strong>{user?.email || "Not provided"}</strong></div>
                  <div className="profile-detail"><span>Account role</span><strong>{user?.role || "Student"}</strong></div>
                </section>
                <section className="profile-panel">
                  <div className="profile-activity-title"><h2>LendLoop activity</h2><button type="button" onClick={loadActivity} disabled={loading}>Refresh</button></div>
                  {error ? <p className="profile-feedback error">{error}</p> : null}
                  {notice ? <p className="profile-feedback success">{notice}</p> : null}
                  {loading ? <p className="profile-empty">Loading your activity…</p> : (
                    <>
                      <h3 className="profile-subheading">My listings ({myItems.length})</h3>
                      {listingsLoading ? <p className="profile-empty">Loading your listings…</p> : myItems.length === 0 ? <p className="profile-empty">You have not created any listings yet.</p> : (
                        <div className="profile-activity-list">
                          {myItems.map(item => (
                            <article className="profile-activity-item" key={item._id}>
                              <div className="profile-activity-heading">
                                <div><h3>{item.title}</h3><p>{item.category} · {item.dailyRate === 0 ? "Free to borrow" : "₱" + item.dailyRate + " per day"}</p></div>
                                <span className={"profile-activity-status " + String(item.status).toLowerCase()}>{item.status === "ARCHIVED" ? "Archived" : item.status === "UNAVAILABLE" ? "On loan" : "Available"}</span>
                              </div>
                              {item.status !== "ARCHIVED" ? (
                                <button className="profile-action-button archive-listing-button" type="button" disabled={archivingId === item._id || item.status === "UNAVAILABLE"} onClick={() => archiveListing(item)}>
                                  {archivingId === item._id ? "Archiving…" : "Archive listing"}
                                </button>
                              ) : <p className="profile-activity-dates">This listing is archived and hidden from Discover.</p>}
                            </article>
                          ))}
                        </div>
                      )}
                      <h3 className="profile-subheading">Items borrowed ({borrowed.length})</h3>
                      <ActivityList records={borrowed} received={false} />
                      <h3 className="profile-subheading">Items lent ({lent.length})</h3>
                      <ActivityList records={lent} received />
                    </>
                  )}
                </section>
              </div>
            </div>
          ) : (
            <div className="profile-content">
              <p className="profile-eyebrow">ACCOUNT SETTINGS</p><h1>Account overview</h1>
              <div className="profile-grid">
                <section className="profile-panel">
                  <h2>Account security</h2>
                  <div className="profile-detail"><span>Email verification</span><strong className="profile-verified">Verified</strong></div>
                  <div className="profile-detail"><span>Account status</span><strong>Active</strong></div>
                  <div className="profile-detail"><span>Sign-in method</span><strong>Email and password</strong></div>
                </section>
                <section className="profile-panel">
                  <h2>Session</h2><p className="profile-empty">You are currently signed in to LendLoop.</p>
                  <button className="profile-danger" type="button" onClick={onLogout}>Log out of LendLoop</button>
                </section>
              </div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
