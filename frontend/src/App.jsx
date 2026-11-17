import { useCallback, useEffect, useState } from "react";
import { api, getSession, setSession } from "./api";
import DiscoverPage from "./pages/DiscoverPage";
import AuthPage from "./pages/AuthPage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ListingPage from "./pages/ListingPage";

function currentPath() {
  return `${window.location.pathname}${window.location.search}`;
}

export default function App() {
  const [path, setPath] = useState(currentPath);
  const [session, setSessionState] = useState(getSession);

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

  if (!session) return <AuthPage onSubmit={handleSubmit} onAuthenticated={handleAuthenticated} />;

  const pathname = path.split("?")[0];
  if (pathname === "/items/new") {
    return <ListingPage navigate={navigate} session={session} onLogout={handleLogout} />;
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
  return <DiscoverPage navigate={navigate} session={session} onLogout={handleLogout} />;
}
