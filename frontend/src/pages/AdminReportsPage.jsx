import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { AppShell, Alert, Button, PageTitle, StateBlock } from "../components/ui";

const statuses = ["pending", "under_review", "resolved", "dismissed", "referred_to_osa"];

export default function AdminReportsPage({ navigate, session, onLogout }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notes, setNotes] = useState({});
  const [feedback, setFeedback] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await api.getReports(session.token);
      setReports(result.reports || []);
    } catch (failure) {
      setError(failure.message || "Unable to retrieve reports.");
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => { void loadReports(); }, [loadReports]);

  async function updateStatus(report, status) {
    const id = report._id;
    setBusyId(id); setFeedback(""); setError("");
    try {
      const result = await api.updateReportStatus(session.token, id, status, notes[id] || "");
      setReports(previous => previous.map(item => item._id === id ? result.report : item));
      setFeedback(result.message || "Report status updated.");
    } catch (failure) {
      setError(failure.message || "Unable to update report status.");
    } finally {
      setBusyId("");
    }
  }

  return <AppShell active="Report Review" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Report review" text="Authorized administrator access to submitted reports and OSA referral tracking." />
    {feedback && <Alert type="success">{feedback}</Alert>}
    {loading ? <StateBlock type="loading" title="Loading reports" message="Retrieving submitted reports." />
      : error ? <StateBlock type="error" title="Unable to load reports" message={error} action={<Button onClick={loadReports}>Try again</Button>} />
      : reports.length === 0 ? <StateBlock title="No reports submitted" message="Submitted reports will appear here." />
      : <div style={{ display: "grid", gap: 14 }}>
        {reports.map(report => {
          const subject = report.subjectId && typeof report.subjectId === "object"
            ? (report.subjectId.title || report.subjectId.fullName || report.subjectId._id)
            : report.subjectId;
          return <article key={report._id} style={{ padding: 20, border: "1px solid #e5e7eb", borderRadius: 12, background: "#fff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <strong>{report.category.replaceAll("_", " ")}</strong>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{report.status}</span>
            </div>
            <p style={{ margin: "8px 0" }}>{report.description}</p>
            <small style={{ color: "#64748b" }}>Reported by {report.reporter?.fullName || "Student"} · {report.subjectType}: {subject || "Unknown"} · {new Date(report.createdAt).toLocaleString()}</small>
            <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
              <label htmlFor={"notes-" + report._id}>Review / OSA referral notes</label>
              <textarea id={"notes-" + report._id} maxLength={1000} value={notes[report._id] ?? report.referral?.notes ?? ""}
                onChange={event => setNotes(previous => ({ ...previous, [report._id]: event.target.value }))}
                placeholder="Optional notes (up to 1,000 characters)" style={{ minHeight: 70, padding: 10, border: "1px solid #d1d5db", borderRadius: 8 }} />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <select aria-label="New report status" value={report.status} onChange={event => updateStatus(report, event.target.value)} disabled={busyId === report._id}
                  style={{ padding: 9, border: "1px solid #d1d5db", borderRadius: 8 }}>
                  {statuses.map(status => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                </select>
                <Button disabled={busyId === report._id} onClick={() => updateStatus(report, report.status)}>{busyId === report._id ? "Saving..." : "Save notes/status"}</Button>
              </div>
              {report.referral?.referred && <small style={{ color: "#176b50" }}>Marked as referred to OSA on {new Date(report.referral.referredAt).toLocaleString()}.</small>}
            </div>
          </article>;
        })}
      </div>}
  </AppShell>;
}
