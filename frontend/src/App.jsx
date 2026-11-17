import { useCallback, useEffect, useState } from "react";
import { api, getSession, setSession } from "./api";
import { Button } from "./components/ui";
import AuthPage from "./pages/AuthPage";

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

  return <main className="content">
    <h1>Signed in</h1>
    <p>{session.user.fullName}</p>
    <Button secondary onClick={handleLogout}>Log out</Button>
  </main>;
}
