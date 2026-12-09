import { useEffect, useState } from "react";
import { api } from "../api";

export default function VerifyEmailPage({ onReturn }) {
  const token = new URLSearchParams(window.location.search).get("token");
  const [message, setMessage] = useState("Verifying your university email...");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      setMessage("The verification link is missing its token.");
      setDone(true);
      return undefined;
    }

    let mounted = true;
    api.verifyEmail(token)
      .then((result) => {
        if (mounted) setMessage(result.message || "Email successfully verified. You can now log in.");
      })
      .catch((error) => {
        if (mounted) setMessage(error.message || "Email verification failed. Please try again.");
      })
      .finally(() => {
        if (mounted) setDone(true);
      });

    return () => { mounted = false; };
  }, [token]);

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand"><div className="brand-mark">L</div><div className="brand-word">Lend<span>Loop</span></div></div>
        <h1 className="auth-title">Email verification</h1>
        <p aria-live="polite">{message}</p>
        {done && <button className="btn full" type="button" onClick={onReturn}>Return to login</button>}
      </section>
    </main>
  );
}
