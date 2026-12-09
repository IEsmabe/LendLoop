import { useState } from "react";
import { AppShell, Alert, Button, PageTitle } from "../components/ui";
import "../reports.css";

const categories = [
  ["inappropriate_listing", "Inappropriate listing"],
  ["suspicious_user", "Suspicious user"],
  ["borrowing_issue", "Borrowing-related concern"],
  ["item_not_returned", "Item not returned"],
  ["damaged_item", "Damaged item"],
  ["harassment", "Harassment"],
  ["other", "Other"]
];

export default function ReportsPage({ navigate, session, onLogout, onSubmit }) {
  const [subjectType, setSubjectType] = useState("Item");
  const [subjectId, setSubjectId] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setFeedback(null);
    if (!subjectId.trim() || !category || description.trim().length < 10) {
      setFeedback({ type: "error", message: "Provide the reported record ID, choose a category, and enter at least 10 characters." });
      return;
    }
    setSubmitting(true);
    try {
      const result = await onSubmit({ subjectType, subjectId: subjectId.trim(), category, description: description.trim() });
      setFeedback({ type: "success", message: result.message || "Your report was submitted for review." });
      setSubjectId(""); setCategory(""); setDescription("");
    } catch (error) {
      setFeedback({ type: "error", message: error.message || "Unable to submit your report." });
    } finally {
      setSubmitting(false);
    }
  }

  return <AppShell active="Reports & OSA" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Reports & OSA referrals" text="Submit a concern for authorized review." />
    <div className="report-grid">
      <section className="form-card">
        <h2>Submit a report</h2>
        <p className="muted small mb-16">Reports are private and can only be reviewed by an authorized administrator.</p>
        {feedback && <Alert type={feedback.type}>{feedback.message}</Alert>}
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="report-subject-type">What are you reporting?</label>
            <select id="report-subject-type" value={subjectType} onChange={event => setSubjectType(event.target.value)}>
              <option value="Item">An item/listing</option><option value="User">A student/user</option><option value="BorrowRequest">A borrowing request</option>
            </select>
          </div>
          <div className="field"><label htmlFor="report-subject-id">Reported record ID</label>
            <input id="report-subject-id" value={subjectId} onChange={event => setSubjectId(event.target.value)} required placeholder="Paste the item, user, or request ID" />
          </div>
          <div className="field"><label htmlFor="report-category">Report category</label>
            <select id="report-category" value={category} onChange={event => setCategory(event.target.value)} required>
              <option value="">Select a category</option>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor="report-description">Tell us what happened</label>
            <textarea id="report-description" minLength={10} maxLength={2000} value={description}
              onChange={event => setDescription(event.target.value)} required
              placeholder="Provide enough detail for the concern to be reviewed." />
            <div className="field-hint">10 to 2,000 characters.</div>
          </div>
          <Button type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit report"}</Button>
        </form>
      </section>
      <aside className="osa-card">
        <span className="pill">OSA REFERRAL PROCESS</span>
        <h2>What happens next?</h2>
        <p>Your report is stored in LendLoop for review by an authorized administrator.</p>
        <p className="field-hint mt-16">An administrator can update its status and mark it as referred to the Office of Student Affairs (OSA). This prototype records the referral; it does not send a live message to OSA.</p>
      </aside>
    </div>
  </AppShell>;
}
