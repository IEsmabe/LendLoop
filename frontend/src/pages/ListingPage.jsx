import { useState } from "react";
import { AppShell, Alert, Button, PageTitle, StateBlock } from "../components/ui";

const categories = ["Electronics", "Books", "School supplies", "Photography", "Other"];
const conditions = [
  { value: "NEW", label: "New" },
  { value: "LIKE_NEW", label: "Like new" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" }
];

export default function ListingPage({ navigate, session, onLogout, id, item, onSave }) {
  const [values, setValues] = useState({
    title: item?.title || "",
    category: item?.category || "",
    condition: item?.condition || "",
    description: item?.description || "",
    dailyRate: item ? String(item.dailyRate) : ""
  });
  const [feedback, setFeedback] = useState(null);

  function update(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function saveListing(event) {
    event.preventDefault();
    setFeedback(null);
    if (values.title.trim().length < 3 || values.title.trim().length > 100) {
      return setFeedback({ type: "error", message: "Item name must be between 3 and 100 characters." });
    }
    if (!values.category || !values.condition || values.description.trim().length < 10 || values.description.length > 2000) {
      return setFeedback({ type: "error", message: "Complete each field. Description must be 10 to 2,000 characters." });
    }
    const dailyRate = Number(values.dailyRate);
    if (!values.dailyRate.trim() || !Number.isFinite(dailyRate) || dailyRate < 0) {
      return setFeedback({ type: "error", message: "Enter a valid non-negative daily rate." });
    }
    if (!onSave) {
      return setFeedback({ type: "error", message: "Listing changes are not connected to the API yet." });
    }
    onSave({ ...values, dailyRate });
  }

  return <AppShell active="Discover" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title={id ? "Edit your listing" : "List an item"}
      text={id ? "Keep your listing details up to date." : "Share a useful item with the ADNU community."} />
    {id && !item ? <StateBlock title="Listing unavailable"
      message="Listing details will appear when the catalog integration is connected."
      action={<Button secondary onClick={() => navigate("/items")}>Back to discover</Button>} />
      : <section className="form-card listing-form-card">
        <form onSubmit={saveListing}>
          {feedback && <Alert type={feedback.type}>{feedback.message}</Alert>}
          <div className="field"><label htmlFor="item-title">Item name</label>
            <input id="item-title" maxLength={100} minLength={3} value={values.title}
              onChange={(event) => update("title", event.target.value)} required /></div>
          <div className="field"><label htmlFor="item-category">Category</label>
            <select id="item-category" value={values.category} onChange={(event) => update("category", event.target.value)} required>
              <option value="">Choose a category</option>{categories.map((category) => <option key={category}>{category}</option>)}
            </select></div>
          <div className="field"><label htmlFor="item-condition">Condition</label>
            <select id="item-condition" value={values.condition} onChange={(event) => update("condition", event.target.value)} required>
              <option value="">Choose a condition</option>{conditions.map((condition) =>
                <option key={condition.value} value={condition.value}>{condition.label}</option>)}
            </select></div>
          <div className="field"><label htmlFor="item-description">Description</label>
            <textarea id="item-description" minLength={10} maxLength={2000} value={values.description}
              onChange={(event) => update("description", event.target.value)} required />
            <div className="field-hint">10 to 2,000 characters.</div></div>
          <div className="field"><label htmlFor="item-rate">Daily rate (₱)</label>
            <input id="item-rate" type="number" min="0" step="0.01" value={values.dailyRate}
              onChange={(event) => update("dailyRate", event.target.value)} required />
            <div className="field-hint">Enter 0 if you are lending it for free.</div></div>
          <p className="field-hint mb-16">Photo upload is not available in the current item API.</p>
          <div className="row wrap">
            <Button type="submit">{id ? "Save changes" : "Create listing"}</Button>
            <Button secondary onClick={() => navigate("/items")}>Cancel</Button>
          </div>
        </form>
      </section>}
  </AppShell>;
}
