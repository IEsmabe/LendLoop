import { useEffect, useState } from "react";
import { api } from "../api";
import { AppShell, Alert, Button, PageTitle, StateBlock } from "../components/ui";

const categories = ["Electronics", "Books", "School supplies", "Photography"];
const conditions = [
  { value: "NEW", label: "New" },
  { value: "LIKE_NEW", label: "Like new" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" }
];

export default function ListingPage({ navigate, session, id }) {
  const [values, setValues] = useState({ title: "", category: "", condition: "", description: "", dailyRate: "" });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    api.getItem(id).then(({ item }) => {
      const ownerId = typeof item.owner === "object" ? item.owner._id || item.owner.id : item.owner;
      if (String(ownerId || "") !== String(session.user.id || "")) {
        throw new Error("You can only edit your own available listings.");
      }
      if (active) setValues({
        title: item.title, category: item.category, condition: item.condition,
        description: item.description, dailyRate: String(item.dailyRate)
      });
    }).catch((requestError) => {
      if (active) setError(requestError.message || "Unable to load this listing.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, session.user.id]);

  function update(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function saveListing(event) {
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

    setBusy(true);
    try {
      const payload = {
        title: values.title.trim(),
        category: values.category,
        condition: values.condition,
        description: values.description.trim(),
        dailyRate
      };
      const result = id ? await api.updateItem(id, payload) : await api.createItem(payload);
      setFeedback({ type: "success", message: result.message || (id ? "Listing updated." : "Listing created.") });
      if (result.item?._id) window.setTimeout(() => navigate(`/items/${encodeURIComponent(result.item._id)}`), 500);
    } catch (requestError) {
      setFeedback({ type: "error", message: requestError.message || "Unable to save this listing." });
    } finally {
      setBusy(false);
    }
  }

  return <AppShell active="Discover" session={session} navigate={navigate}>
    <PageTitle title={id ? "Edit your listing" : "List an item"}
      text={id ? "Keep your listing details up to date." : "Share a useful item with the ADNU community."} />
    {loading ? <StateBlock type="loading" title="Loading listing" message="Please wait." />
      : error ? <StateBlock type="error" title="Unable to open listing" message={error}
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
                <option>Other</option>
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
              <Button type="submit" disabled={busy}>{busy ? "Saving..." : id ? "Save changes" : "Create listing"}</Button>
              <Button secondary onClick={() => navigate("/items")}>Cancel</Button>
            </div>
          </form>
        </section>}
  </AppShell>;
}
