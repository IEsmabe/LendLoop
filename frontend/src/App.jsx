import { useCallback, useEffect, useState } from "react";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import DiscoverPage from "./pages/DiscoverPage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ListingPage from "./pages/ListingPage";
import BorrowRequestsPage from "./pages/BorrowRequestsPage";
import { api } from "./api";

const SESSION_KEY = "lendloop_session";
function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
  catch { localStorage.removeItem(SESSION_KEY); return null; }
}
function currentPath() { return window.location.pathname; }

export default function App() {
  const [path, setPath] = useState(currentPath);
  const [session, setSession] = useState(readSession);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState("");
  const [activeItem, setActiveItem] = useState(null);
  const [itemLoading, setItemLoading] = useState(false);
  const [itemError, setItemError] = useState("");
  const [itemReload, setItemReload] = useState(0);
  const isVerificationRoute = path === "/verify-email";

  const navigate = useCallback((nextPath) => {
    window.history.pushState({}, "", nextPath);
    setPath(currentPath());
  }, []);

  useEffect(() => {
    const onPopState = () => setPath(currentPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setItems([]);
    setActiveItem(null);
    navigate("/");
  }, [navigate]);

  useEffect(() => {
    const onSessionExpired = () => handleLogout();
    window.addEventListener("lendloop:session-expired", onSessionExpired);
    return () => window.removeEventListener("lendloop:session-expired", onSessionExpired);
  }, [handleLogout]);

  useEffect(() => {
    if (isVerificationRoute) return;
    if (!session && path !== "/") navigate("/");
    if (session && (path === "/" || path === "/auth")) navigate("/items");
  }, [path, session, isVerificationRoute, navigate]);

  const handleAuthSubmit = useCallback(async (mode, payload) => {
    return mode === "register" ? api.register(payload) : api.login(payload);
  }, []);

  const handleAuthenticated = useCallback((nextSession) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    navigate("/items");
  }, [navigate]);

  const loadItems = useCallback(async (filters = {}) => {
    if (!session?.token) return;
    setItemsLoading(true);
    setItemsError("");
    try {
      const data = await api.searchItems(session.token, filters);
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (error) {
      setItemsError(error.message || "Unable to load listings. Please try again.");
      setItems([]);
    } finally {
      setItemsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (session && (path === "/items" || path === "/")) loadItems();
  }, [session, path, loadItems]);

  useEffect(() => {
    const match = path.match(/^\/items\/([^/]+)$/);
    if (!session || !match) {
      setActiveItem(null);
      setItemError("");
      return;
    }
    let cancelled = false;
    setItemLoading(true);
    setItemError("");
    setActiveItem(null);
    let itemId;
    try {
      itemId = decodeURIComponent(match[1]);
    } catch {
      setItemError("This item link is invalid.");
      setItemLoading(false);
      return;
    }
    api.getItem(session.token, itemId)
      .then(data => {
        if (!cancelled) {
          if (!data.item) setItemError("The item could not be found.");
          else setActiveItem(data.item);
        }
      })
      .catch(error => { if (!cancelled) setItemError(error.message || "Unable to load this item."); })
      .finally(() => { if (!cancelled) setItemLoading(false); });
    return () => { cancelled = true; };
  }, [path, session, itemReload]);

  async function saveListing(payload) {
    const result = await api.createItem(session.token, payload);
    await loadItems();
    return result;
  }

  async function borrowItem(payload) {
    return api.createBorrowRequest(session.token, payload);
  }

  if (isVerificationRoute) {
    const token = new URLSearchParams(window.location.search).get("token");
    return <main className="auth-shell"><section className="auth-card">
      <div className="brand"><div className="brand-mark">L</div><div className="brand-word">Lend<span>Loop</span></div></div>
      <h1 className="auth-title">Email verification</h1>
      {!token ? <p>The verification link is missing its token.</p> :
        <VerificationMessage token={token} onReturn={() => navigate("/")} />}
    </section></main>;
  }

  if (!session) return <AuthPage onSubmit={handleAuthSubmit} onAuthenticated={handleAuthenticated} />;

  if (path === "/profile") return <ProfilePage user={session.user} onLogout={handleLogout} />;
  if (path === "/requests") return <BorrowRequestsPage navigate={navigate} session={session} onLogout={handleLogout} />;
  if (path === "/items/new") return <ListingPage navigate={navigate} session={session} onLogout={handleLogout} onSave={saveListing} />;

  const detailMatch = path.match(/^\/items\/([^/]+)$/);
  if (detailMatch && path !== "/items") {
    return <ItemDetailsPage navigate={navigate} session={session} onLogout={handleLogout}
      item={activeItem} loading={itemLoading} error={itemError}
      onRetry={() => setItemReload(value => value + 1)} onBorrow={borrowItem} />;
  }

  return <DiscoverPage navigate={navigate} session={session} onLogout={handleLogout}
    items={items} loading={itemsLoading} error={itemsError} onSearch={loadItems} />;
}

function VerificationMessage({ token, onReturn }) {
  const [message, setMessage] = useState("Verifying your university email...");
  const [done, setDone] = useState(false);
  useEffect(() => {
    let mounted = true;
    api.verifyEmail(token).then(result => {
      if (mounted) setMessage(result.message || "Email successfully verified. You can now log in.");
    }).catch(error => { if (mounted) setMessage(error.message || "Email verification failed. Please try again."); })
      .finally(() => { if (mounted) setDone(true); });
    return () => { mounted = false; };
  }, [token]);
  return <><p aria-live="polite">{message}</p>{done && <button className="btn full" type="button" onClick={onReturn}>Return to login</button>}</>;
}
