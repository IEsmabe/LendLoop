import { useState } from "react";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

async function sendAuthRequest(endpoint, payload) {
  const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "The request could not be completed.");
    error.code = data.code;
    throw error;
  }

  return data;
}

export default function App() {
  const [session, setSession] = useState(null);

  async function handleAuthSubmit(action, formData) {
    if (action === "register") return sendAuthRequest("register", formData);
    if (action === "login") return sendAuthRequest("login", formData);
    throw new Error("Unsupported authentication action.");
  }

  if (!session) {
    return <AuthPage onSubmit={handleAuthSubmit} onAuthenticated={setSession} />;
  }

  return <ProfilePage user={session.user} onLogout={() => setSession(null)} />;
}
