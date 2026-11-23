import { useEffect, useRef, useState } from "react";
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
  const isVerificationRoute = window.location.pathname === "/verify-email";
  const [verification, setVerification] = useState({
    status: "checking",
    message: "Verifying your university email..."
  });
  const verificationStarted = useRef(false);

  useEffect(() => {
    if (!isVerificationRoute || verificationStarted.current) return;
    verificationStarted.current = true;

    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setVerification({ status: "error", message: "The verification link is missing its token." });
      return;
    }

    sendAuthRequest("verify-email", { token })
      .then((data) => setVerification({ status: "success", message: data.message }))
      .catch((error) => setVerification({ status: "error", message: error.message }));
  }, [isVerificationRoute]);

  async function handleAuthSubmit(action, formData) {
    if (action === "register") return sendAuthRequest("register", formData);
    if (action === "login") return sendAuthRequest("login", formData);
    throw new Error("Unsupported authentication action.");
  }

  if (isVerificationRoute) {
    return (
      <main className="auth-shell">
        <section className="auth-card" aria-live="polite">
          <div className="brand"><div className="brand-mark">L</div><div className="brand-word">Lend<span>Loop</span></div></div>
          <h1 className="auth-title">Email verification</h1>
          <p>{verification.message}</p>
          {verification.status !== "checking" && (
            <button className="btn full" type="button" onClick={() => window.location.assign("/")}>
              Return to login
            </button>
          )}
        </section>
      </main>
    );
  }

  if (!session) {
    return <AuthPage onSubmit={handleAuthSubmit} onAuthenticated={setSession} />;
  }

  return <ProfilePage user={session.user} onLogout={() => setSession(null)} />;
}
