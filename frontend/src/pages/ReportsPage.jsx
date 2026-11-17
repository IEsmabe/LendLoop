import { useState } from "react";
import { AppShell, Alert, Button, PageTitle } from "../components/ui";

export default function ReportsPage({ navigate, session, onLogout, onSubmit }) {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [feedback, setFeedback] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setFeedback(null);
    if (!category || description.trim().length < 10) {
      return setFeedback({ type: "error", message: "Choose a report category and provide at least 10 characters of detail." });
    }
    if (!onSubmit) {
      return setFeedback({ type: "error", message: "The reporting service is not connected. Your report was not sent." });
    }
    try {
      const result = await onSubmit({ category, description: description.trim() });
      setFeedback({ type: "success", message: result.message || "Your report was submitted." });
      setCategory("");
      setDescription("");
    } catch (requestError) {
      setFeedback({ type: "error", message: requestError.message || "Unable to submit your report." });
    }
  }

  return <AppShell active="Reports & OSA" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Reports & OSA referrals"
      text="Describe a concern for review. Reporting is not yet connected." />
    <div className="report-grid">
      <section className="form-card">
        <h2>Submit a report</h2>
        <p className="muted small mb-16">Your report will not be sent until the reporting service is connected.</p>
        {feedback && <Alert type={feedback.type}>{feedback.message}</Alert>}
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="report-category">Report category</label>
            <select id="report-category" value={category} onChange={(event) => setCategory(event.target.value)} required>
              <option value="">Select a category</option><option>Inappropriate listing</option>
              <option>Suspicious user</option><option>Borrowing-related concern</option><option>Other</option>
            </select></div>
          <div className="field"><label htmlFor="report-description">Tell us what happened</label>
            <textarea id="report-description" minLength={10} maxLength={2000} value={description}
              onChange={(event) => setDescription(event.target.value)} required
              placeholder="Share relevant details. Avoid including information that is not needed to review the concern." />
            <div className="field-hint">10 to 2,000 characters.</div></div>
          <Button type="submit">Submit report</Button>
        </form>
      </section>
      <aside className="osa-card">
        <span className="pill">REVIEW INFORMATION</span>
        <h2>What happens next?</h2>
        <p>The university's reporting and OSA referral process has not been connected to LendLoop yet.</p>
        <p className="field-hint mt-16">For urgent safety concerns, contact the appropriate university office directly.</p>
      </aside>
    </div>
  </AppShell>;
}
