import { useCallback, useEffect, useState } from "react";
import { getSession } from "./api";
import { Button, StateBlock } from "./components/ui";
import AuthPage from "./pages/AuthPage";
import DiscoverPage from "./pages/DiscoverPage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ListingPage from "./pages/ListingPage";
import NotificationsPage from "./pages/NotificationsPage";
import ReportsPage from "./pages/ReportsPage";

function currentPath() {
  return `${window.location.pathname}${window.location.search}`;
}

export default function App() {
  const [path, setPath] = useState(currentPath);
  const [session, setSession] = useState(getSession);

  const navigate = useCallback((nextPath) => {
    const destination = new URL(nextPath, window.location.origin);
    if (new URLSearchParams(window.location.search).get("mock") === "1" &&
        !destination.searchParams.has("mock")) {
      destination.searchParams.set("mock", "1");
    }
    window.history.pushState({}, "", `${destination.pathname}${destination.search}${destination.hash}`);
    setPath(currentPath());
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    const handlePopState = () => setPath(currentPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const pathname = path.split("?")[0];
    if (pathname === "/") {
      navigate(session ? "/items" : "/auth");
    } else if (pathname === "/auth" && session) {
      navigate("/items");
    } else if (pathname !== "/auth" && !session) {
      navigate("/auth");
    }
  }, [path, session, navigate]);

  const handleAuthenticated = (nextSession) => setSession(nextSession);
  const pathname = path.split("?")[0];

  if (!session) return <AuthPage navigate={navigate} onAuthenticated={handleAuthenticated} />;
  if (pathname === "/auth" || pathname === "/") return null;

  if (pathname === "/items") return <DiscoverPage navigate={navigate} session={session} />;
  if (pathname === "/items/new") return <ListingPage navigate={navigate} session={session} />;
  if (pathname === "/notifications") return <NotificationsPage navigate={navigate} session={session} />;
  if (pathname === "/reports") return <ReportsPage navigate={navigate} session={session} />;

  const editMatch = pathname.match(/^\/items\/([^/?]+)\/edit$/);
  if (editMatch) return <ListingPage navigate={navigate} session={session} id={decodeURIComponent(editMatch[1])} />;
  const detailMatch = pathname.match(/^\/items\/([^/?]+)$/);
  if (detailMatch) return <ItemDetailsPage navigate={navigate} session={session} id={decodeURIComponent(detailMatch[1])} />;

  return <main className="content">
    <StateBlock title="Page not found" message="This LendLoop page does not exist."
      action={<Button secondary onClick={() => navigate("/items")}>Go to Discover</Button>} />
  </main>;
}
