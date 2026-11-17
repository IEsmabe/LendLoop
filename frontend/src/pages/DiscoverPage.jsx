import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { AppShell, Button, Icon, ItemCard, PageTitle, StateBlock } from "../components/ui";
import { dateValue } from "../utils";

const categories = ["Electronics", "Books", "School supplies", "Photography"];
const conditions = [
  { value: "", label: "Any condition" },
  { value: "NEW", label: "New" },
  { value: "LIKE_NEW", label: "Like new" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" }
];

export default function DiscoverPage({ navigate, session }) {
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [sort, setSort] = useState("newest");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadItems() {
      setLoading(true);
      setError("");
      try {
        const result = query || category || condition
          ? await api.searchItems({
            ...(query ? { keyword: query } : {}),
            ...(category ? { category } : {}),
            ...(condition ? { condition } : {})
          })
          : await api.listItems({ page: 1, limit: 50 });
        if (active) setItems(result.items || []);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load items.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadItems();
    return () => { active = false; };
  }, [query, category, condition, reload]);

  const sortedItems = useMemo(() => {
    const result = [...items];
    if (sort === "title") result.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "rate") result.sort((a, b) => a.dailyRate - b.dailyRate);
    else if (sort === "oldest") result.sort((a, b) => dateValue(a.createdAt) - dateValue(b.createdAt));
    else result.sort((a, b) => dateValue(b.createdAt) - dateValue(a.createdAt));
    return result;
  }, [items, sort]);

  return <AppShell active="Discover" session={session} navigate={navigate}>
    <PageTitle title="Discover items" text="Find what you need from the ADNU community." />
    <form className="search-box" onSubmit={(event) => { event.preventDefault(); setQuery(keyword.trim()); }}>
      <Icon name="search" />
      <input aria-label="Search items" placeholder="Search cameras, calculators, books, and more..."
        value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <Button type="submit">Search</Button>
    </form>
    <div className="filters" aria-label="Item categories">
      <button type="button" className={!category ? "selected" : ""} onClick={() => setCategory("")}>All items</button>
      {categories.map((name) => <button type="button" key={name}
        className={category === name ? "selected" : ""} onClick={() => setCategory(category === name ? "" : name)}>{name}</button>)}
    </div>
    <div className="row wrap between mb-16">
      <label className="filter-field">Condition
        <select value={condition} onChange={(event) => setCondition(event.target.value)}>
          {conditions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label className="filter-field">Sort by
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="newest">Newest</option><option value="oldest">Oldest</option>
          <option value="title">Name (A–Z)</option><option value="rate">Daily rate (low to high)</option>
        </select>
      </label>
    </div>
    <div className="results-line"><strong>{loading ? "Loading items…" : `${sortedItems.length} ${sortedItems.length === 1 ? "item" : "items"} available`}</strong>
      <span>Sorted by: {sortLabel(sort)}</span></div>
    {loading ? <StateBlock type="loading" title="Loading listings" message="Please wait while items are retrieved." />
      : error ? <StateBlock type="error" title="Unable to load items" message={error}
        action={<Button secondary onClick={() => setReload((value) => value + 1)}>Try again</Button>} />
        : sortedItems.length === 0 ? <StateBlock title="No items found" message="Try another search or clear the filters." />
          : <div className="items-grid">{sortedItems.map((item) =>
            <ItemCard key={item._id} item={item} onOpen={() => navigate(`/items/${encodeURIComponent(item._id)}`)} />)}</div>}
  </AppShell>;
}

function sortLabel(value) {
  return ({ newest: "Newest", oldest: "Oldest", title: "Name (A–Z)", rate: "Daily rate (low to high)" })[value] || value;
}
