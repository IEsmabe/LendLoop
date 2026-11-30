import { useEffect, useState } from "react";
import { AppShell, ItemCard, PageTitle, StateBlock } from "../components/ui";

const categories = ["Electronics", "Books", "School supplies", "Photography", "Other"];
const conditions = [
  { value: "", label: "Any condition" }, { value: "NEW", label: "New" },
  { value: "LIKE_NEW", label: "Like new" }, { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" }
];

export default function DiscoverPage({ navigate, session, onLogout, items, loading, error, onSearch }) {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => { onSearch({ keyword, category, condition }); }, [category, condition]);

  const sortedItems = [...items].sort((a, b) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "rate") return a.dailyRate - b.dailyRate;
    if (sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  function submit(event) {
    event.preventDefault();
    onSearch({ keyword, category, condition });
  }

  return <AppShell active="Discover" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Discover items" text="Find what you need from the ADNU community." />
    <form className="search-box" onSubmit={submit}>
      <input aria-label="Search items" placeholder="Search cameras, calculators, books, and more..."
        value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <button className="btn" type="submit">Search</button>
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
      <span>Live catalog</span></div>
    {loading ? <StateBlock type="loading" title="Loading listings" message="Retrieving items from the LendLoop database." />
      : error ? <StateBlock type="error" title="Unable to load items" message={error}
          action={<button className="btn secondary" onClick={() => onSearch({ keyword, category, condition })}>Try again</button>} />
        : sortedItems.length === 0 ? <StateBlock title="No items found" message="Try another search or clear the filters." />
          : <div className="items-grid">{sortedItems.map((item) =>
            <ItemCard key={item._id} item={item} onOpen={() => navigate(`/items/${encodeURIComponent(item._id)}`)} />)}</div>}
  </AppShell>;
}
