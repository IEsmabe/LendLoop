import { useState } from "react";
import { AppShell, Alert, Button, PageTitle } from "../components/ui";

const categories = ["Electronics", "Books", "School supplies", "Photography", "Other"];
const conditions = [{ value: "NEW", label: "New" }, { value: "LIKE_NEW", label: "Like new" }, { value: "GOOD", label: "Good" }, { value: "FAIR", label: "Fair" }];

export default function ListingPage({ navigate, session, onLogout, onSave }) {
  const [values, setValues] = useState({ title: "", category: "", condition: "", description: "", dailyRate: "0" });
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const update = (key, value) => setValues(current => ({ ...current, [key]: value }));

  async function save(event) {
    event.preventDefault(); setFeedback(null);
    if (values.title.trim().length < 3 || values.title.trim().length > 100 ||
        !values.category || !values.condition || values.description.trim().length < 10 ||
        values.description.trim().length > 2000 || values.dailyRate.trim() === "" ||
        !Number.isFinite(Number(values.dailyRate)) || Number(values.dailyRate) < 0) {
      return setFeedback({ type: "error", message: "Please complete all fields with valid values. Description must be 10–2,000 characters." });
    }
    setBusy(true);
    try {
      await onSave({ ...values, title: values.title.trim(), description: values.description.trim(), dailyRate: Number(values.dailyRate) });
      navigate("/items");
    } catch (err) { setFeedback({ type: "error", message: err.message }); }
    finally { setBusy(false); }
  }

  return <AppShell active="Discover" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="List an item" text="Share a useful item with the ADNU community." />
    <section className="form-card listing-form-card"><form onSubmit={save}>
      {feedback && <Alert type={feedback.type}>{feedback.message}</Alert>}
      <div className="field"><label htmlFor="item-title">Item name</label><input id="item-title" minLength={3} maxLength={100} value={values.title} onChange={e => update("title", e.target.value)} required /></div>
      <div className="field"><label htmlFor="item-category">Category</label><select id="item-category" value={values.category} onChange={e => update("category", e.target.value)} required><option value="">Choose a category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
      <div className="field"><label htmlFor="item-condition">Condition</label><select id="item-condition" value={values.condition} onChange={e => update("condition", e.target.value)} required><option value="">Choose a condition</option>{conditions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
      <div className="field"><label htmlFor="item-description">Description</label><textarea id="item-description" minLength={10} maxLength={2000} value={values.description} onChange={e => update("description", e.target.value)} required /><div className="field-hint">10 to 2,000 characters.</div></div>
      <div className="field"><label htmlFor="item-rate">Daily rate (₱)</label><input id="item-rate" type="number" min="0" step="0.01" value={values.dailyRate} onChange={e => update("dailyRate", e.target.value)} required /><div className="field-hint">Enter 0 if you are lending it for free.</div></div>
      <p className="field-hint mb-16">Photo upload is not included in this integration.</p>
      <div className="row wrap"><Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create listing"}</Button><Button secondary onClick={() => navigate("/items")}>Cancel</Button></div>
    </form></section>
  </AppShell>;
}
