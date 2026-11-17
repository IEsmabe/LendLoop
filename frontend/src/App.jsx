import { useCallback, useEffect, useState } from "react";
import { api, getSession, setSession } from "./api";
import DiscoverPage from "./pages/DiscoverPage";
import AuthPage from "./pages/AuthPage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ListingPage from "./pages/ListingPage";
import NotificationsPage from "./pages/NotificationsPage";
import ReportsPage from "./pages/ReportsPage";

function currentPath() {
  return `${window.location.pathname}${window.location.search}`;
}

export default function App() {
  const [path, setPath] = useState(currentPath);
  const [session, setSessionState] = useState(getSession);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState("");
  const [searchParams, setSearchParams] = useState(null);

  const navigate = useCallback((nextPath) => {
    const destination = new URL(nextPath, window.location.origin);
    if (new URLSearchParams(window.location.search).get("mock") === "1" &&
        !destination.searchParams.has("mock")) {
      destination.searchParams.set("mock", "1");
    }
    window.history.pushState({}, "", `${destination.pathname}${destination.search}`);
    setPath(currentPath());
  }, []);

  useEffect(() => {
    const handlePopState = () => setPath(currentPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const pathname = path.split("?")[0];
    if (pathname === "/" || pathname === "/auth") {
      if (session) navigate("/items");
    } else if (!session) {
      navigate("/auth");
    }
  }, [path, session, navigate]);

  useEffect(() => {
    if (!session) return undefined;
    let active = true;
    async function loadItems() {
      setItemsLoading(true);
      setItemsError("");
      try {
        const hasFilters = searchParams &&
          Object.values(searchParams).some((value) => Boolean(value));
        const result = hasFilters
          ? await api.searchItems(searchParams)
          : await api.listItems({ page: 1, limit: 50 });
        if (active) setItems(result.items || []);
      } catch (requestError) {
        if (active) setItemsError(requestError.message || "Unable to load items.");
      } finally {
        if (active) setItemsLoading(false);
      }
    }
    void loadItems();
    return () => { active = false; };
  }, [session, searchParams]);

  const handleSubmit = useCallback((mode, payload) =>
    mode === "register" ? api.register(payload) : api.login(payload), []);
  const handleAuthenticated = useCallback((nextSession) => {
    setSession(nextSession);
    setSessionState(nextSession);
    navigate("/items");
  }, [navigate]);
  const handleLogout = useCallback(() => {
    setSession(null);
    setSessionState(null);
    navigate("/auth");
  }, [navigate]);
  const handleSearch = useCallback((params) => setSearchParams(params), []);

  if (!session) return <AuthPage onSubmit={handleSubmit} onAuthenticated={handleAuthenticated} />;

  const pathname = path.split("?")[0];
  if (pathname === "/items/new") {
    return <ListingPage navigate={navigate} session={session} onLogout={handleLogout} />;
  }
  if (pathname === "/notifications") {
    return <NotificationsPage navigate={navigate} session={session} onLogout={handleLogout} />;
  }
  if (pathname === "/reports") {
    return <ReportsPage navigate={navigate} session={session} onLogout={handleLogout} />;
  }
  const editMatch = pathname.match(/^\/items\/([^/?]+)\/edit$/);
  if (editMatch) {
    return <ListingPage navigate={navigate} session={session} onLogout={handleLogout}
      id={decodeURIComponent(editMatch[1])} />;
  }
  const detailMatch = pathname.match(/^\/items\/([^/?]+)$/);
  if (detailMatch && pathname !== "/items") {
    return <ItemDetailsPage navigate={navigate} session={session} onLogout={handleLogout}
      id={decodeURIComponent(detailMatch[1])} />;
  }
  return <DiscoverPage navigate={navigate} session={session} onLogout={handleLogout}
    items={items} loading={itemsLoading} error={itemsError} onSearch={handleSearch} />;
}
