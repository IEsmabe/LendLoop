import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { clearSession, readSession, saveSession } from "../utils/session";

export default function useSession(navigate) {
  const [session, setSession] = useState(readSession);

  const handleLogout = useCallback(() => {
    clearSession();
    setSession(null);
    navigate("/");
  }, [navigate]);

  useEffect(() => {
    const handleSessionExpired = () => handleLogout();
    window.addEventListener("lendloop:session-expired", handleSessionExpired);
    return () => window.removeEventListener("lendloop:session-expired", handleSessionExpired);
  }, [handleLogout]);

  const handleAuthSubmit = useCallback((mode, payload) => {
    return mode === "register" ? api.register(payload) : api.login(payload);
  }, []);

  const handleAuthenticated = useCallback((nextSession) => {
    saveSession(nextSession);
    setSession(nextSession);
    navigate("/items");
  }, [navigate]);

  return { session, handleLogout, handleAuthSubmit, handleAuthenticated };
}
