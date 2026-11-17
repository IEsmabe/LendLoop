import { useMemo, useState } from "react";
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

export default function DiscoverPage({
  navigate,
  session,
  onLogout,
  items = [],
  loading = false,
  error = "",
  onSearch
}) {
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [sort, setSort] = useState("newest");

  const sortedItems = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    const result = items.filter((item) => {
      const text = `${item.title} ${item.description} ${item.category}`.toLowerCase();
      return (!normalizedQuery || text.includes(normalizedQuery)) &&
        (!category || item.category === category) &&
        (!condition || item.condition === condition);
    });
    if (sort === "title") result.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "rate") result.sort((a, b) => a.dailyRate - b.dailyRate);
    else if (sort === "oldest") result.sort((a, b) => dateValue(a.createdAt) - dateValue(b.createdAt));
    else result.sort((a, b) => dateValue(b.createdAt) - dateValue(a.createdAt));
    return result;
  }, [items, query, category, condition, sort]);

  function search(event) {
    event.preventDefault();
    const nextQuery = keyword.trim();
    setQuery(nextQuery);
    onSearch?.({ keyword: nextQuery, category, condition });
  }

  function changeCategory(value) {
    const nextCategory = category === value ? "" : value;
    setCategory(nextCategory);
    onSearch?.({ keyword: query, category: nextCategory, condition });
  }

  function changeCondition(event) {
    const nextCondition = event.target.value;
    setCondition(nextCondition);
    onSearch?.({ keyword: query, category, condition: nextCondition });
  }

  return <AppShell active="Discover" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Discover items" text="Find what you need from the ADNU community." />
    <form className="search-box" onSubmit={search}>
      <Icon name="search" />
      <input aria-label="Search items" placeholder="Search cameras, calculators, books, and more..."
        value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <Button type="submit">Search</Button>
    </form>
    <div className="filters" aria-label="Item categories">
      <button type="button" className={!category ? "selected" : ""} onClick={() => changeCategory("")}>All items</button>
      {categories.map((name) => <button type="button" key={name}
        className={category === name ? "selected" : ""} onClick={() => changeCategory(name)}>{name}</button>)}
    </div>
    <div className="row wrap between mb-16">
      <label className="filter-field">Condition
        <select value={condition} onChange={changeCondition}>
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
      : error ? <StateBlock type="error" title="Unable to load items" message={error} />
        : sortedItems.length === 0 ? <StateBlock title="No items found" message="Try another search or clear the filters." />
          : <div className="items-grid">{sortedItems.map((item) =>
            <ItemCard key={item._id} item={item} onOpen={() => navigate(`/items/${encodeURIComponent(item._id)}`)} />)}</div>}
  </AppShell>;
}

function sortLabel(value) {
  return ({ newest: "Newest", oldest: "Oldest", title: "Name (A–Z)", rate: "Daily rate (low to high)" })[value] || value;
}
