import { useState } from "react";
import { Alert, Button } from "../components/ui";
import { api } from "../api";

export default function AuthPage({ onSubmit, onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const validEmail = (value) => /^[a-zA-Z0-9._%+-]+@adnu\.edu\.ph$/.test(value.trim());

  async function resendVerification() {\n    setError("");\n    setSuccess("");\n    if (!validEmail(email)) return setError("Enter your @adnu.edu.ph email address first.");\n    setResendBusy(true);\n    try {\n      const result = await api.resendVerification(email.trim());\n      setSuccess(result.message || "If your account is eligible, a new verification email has been sent.");\n    } catch (requestError) {\n      setError(requestError.message || "Unable to send the verification email. Please try again later.");\n    } finally {\n      setResendBusy(false);\n    }\n  }\n\n  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!validEmail(email)) return setError("Enter a valid @adnu.edu.ph email address.");
    if (!password || (mode === "register" && password.length < 8)) {
      return setError(mode === "register" ? "Password must contain at least 8 characters." : "Enter your password.");
    }
    if (mode === "register" && fullName.trim().length < 2) return setError("Enter your full name.");
    if (mode === "register" && password !== confirmPassword) return setError("Passwords do not match.");
    if (!onSubmit) return setError("Authentication is not connected yet.");

    setBusy(true);
    try {
      if (mode === "register") {
        const result = await onSubmit("register", { fullName: fullName.trim(), email: email.trim(), password });
        setSuccess(result.message || "Registration submitted. Check your university inbox.");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      } else {
        const result = await onSubmit("login", { email: email.trim(), password });
        if (!result.token || !result.user) throw new Error("The server returned an incomplete sign-in response. Please try again.");
        if (!onAuthenticated) throw new Error("Authentication is not connected yet.");
        onAuthenticated({ token: result.token, user: result.user });
      }
    } catch (requestError) {
      if (requestError.code === "EMAIL_NOT_VERIFIED") {
        setError("Verify your university email before logging in.");
      } else if (requestError.status === 401) {
        setError("Incorrect email or password. Please try again.");
      } else if (requestError.status === 409) {
        setError(requestError.message || "An account with this email already exists.");
      } else {
        setError(requestError.message || "Unable to complete your request. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-shell">
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="brand"><div className="brand-mark">L</div><div className="brand-word">Lend<span>Loop</span></div></div>
      <p className="kicker auth-kicker">ATENEO DE NAGA UNIVERSITY</p>
      <h1 id="auth-title" className="auth-title">Student borrowing, simplified.</h1>
      <div className="auth-tabs" role="tablist" aria-label="Account access">
        <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""}
          onClick={() => { setMode("login"); setError(""); setSuccess(""); }}>Log in</button>
        <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""}
          onClick={() => { setMode("register"); setError(""); setSuccess(""); }}>Register</button>
      </div>
      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}
      <form onSubmit={submit} noValidate>
        {mode === "register" && <div className="field">
          <label htmlFor="full-name">Full name</label>
          <input id="full-name" autoComplete="name" value={fullName}
            onChange={(event) => setFullName(event.target.value)} required />
        </div>}
        <div className="field">
          <label htmlFor="email">ADNU email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@adnu.edu.ph"
            value={email} onChange={(event) => setEmail(event.target.value)} required />
          {mode === "register" && <div className="field-hint">Only <strong>@adnu.edu.ph</strong> accounts may register.</div>}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password} onChange={(event) => setPassword(event.target.value)} required
            minLength={mode === "register" ? 8 : undefined} />
        </div>
        {mode === "register" && <div className="field">
          <label htmlFor="confirm-password">Confirm password</label>
          <input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)} required />
        </div>}
        <Button type="submit" disabled={busy} className="full">
          {busy ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
        </Button>
      </form>
      {mode === "login" && <div className="auth-resend">\n        <button type="button" className="text-button" onClick={resendVerification} disabled={resendBusy}>\n          {resendBusy ? "Sending..." : "Didn’t receive the verification email? Resend"}\n        </button>\n      </div>}\n      <p className="auth-footer">LendLoop is for the ADNU student community.</p>
    </section>
  </main>;
}
