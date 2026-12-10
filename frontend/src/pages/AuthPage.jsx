import { useState } from "react";
import { Alert, Button } from "../components/ui";

export default function AuthPage({ onSubmit, onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const isAdminLogin = mode === "admin";
  const isRegister = mode === "register";
  const validEmail = (value) => /^[a-zA-Z0-9._%+-]+@adnu\.edu\.ph$/.test(value.trim());

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    setSuccess("");
    setPassword("");
    setConfirmPassword("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!validEmail(email)) return setError("Enter a valid @adnu.edu.ph email address.");
    if (!password || (isRegister && password.length < 8)) {
      return setError(isRegister ? "Password must contain at least 8 characters." : "Enter your password.");
    }
    if (isRegister && fullName.trim().length < 2) return setError("Enter your full name.");
    if (isRegister && password !== confirmPassword) return setError("Passwords do not match.");
    if (!onSubmit) return setError("Authentication is not connected yet.");

    setBusy(true);
    try {
      if (isRegister) {
        const result = await onSubmit("register", { fullName: fullName.trim(), email: email.trim(), password });
        setSuccess(result.message || "Registration submitted. Check your university inbox.");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      } else {
        const accountType = isAdminLogin ? "ADMIN" : "STUDENT";
        const result = await onSubmit("login", { email: email.trim(), password, accountType });
        if (!result.token || !result.user) throw new Error("The server returned an incomplete sign-in response. Please try again.");
        const expectedRole = isAdminLogin ? "ADMIN" : "STUDENT";
        if (result.user.role !== expectedRole) {
          throw new Error(isAdminLogin
            ? "This account does not have administrator access. Admin accounts must be provisioned by an authorized system owner."
            : "This is an administrator account. Please use the Admin Login option.");
        }
        if (!onAuthenticated) throw new Error("Authentication is not connected yet.");
        onAuthenticated({ token: result.token, user: result.user });
      }
    } catch (requestError) {
      if (requestError.code === "EMAIL_NOT_VERIFIED") {
        setError("Verify your university email before logging in.");
      } else if (requestError.status === 401) {
        setError("Incorrect email or password. Please try again.");
      } else if (requestError.status === 403 && requestError.code === "ROLE_MISMATCH") {
        setError(isAdminLogin
          ? "This account is not registered as an administrator."
          : "This is an administrator account. Please use Admin Login.");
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
      <h1 id="auth-title" className="auth-title">
        {isAdminLogin ? "Administrator access." : isRegister ? "Join the LendLoop community." : "Student borrowing, simplified."}
      </h1>
      <div className="auth-tabs" role="tablist" aria-label="Account access">
        <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""}
          onClick={() => changeMode("login")}>Student Login</button>
        <button type="button" role="tab" aria-selected={isRegister} className={isRegister ? "active" : ""}
          onClick={() => changeMode("register")}>Register</button>
        <button type="button" role="tab" aria-selected={isAdminLogin} className={isAdminLogin ? "active" : ""}
          onClick={() => changeMode("admin")}>Admin Login</button>
      </div>
      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}
      {isAdminLogin && <p className="field-hint" role="note">Admin accounts are created through the authorized setup process. Admin registration is not open to the public.</p>}
      <form onSubmit={submit} noValidate>
        {isRegister && <div className="field">
          <label htmlFor="full-name">Full name</label>
          <input id="full-name" autoComplete="name" value={fullName}
            onChange={(event) => setFullName(event.target.value)} required />
        </div>}
        <div className="field">
          <label htmlFor="email">ADNU email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@adnu.edu.ph"
            value={email} onChange={(event) => setEmail(event.target.value)} required />
          {isRegister && <div className="field-hint">Only <strong>@adnu.edu.ph</strong> accounts may register.</div>}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"}
            value={password} onChange={(event) => setPassword(event.target.value)} required
            minLength={isRegister ? 8 : undefined} />
        </div>
        {isRegister && <div className="field">
          <label htmlFor="confirm-password">Confirm password</label>
          <input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)} required />
        </div>}
        <Button type="submit" disabled={busy} className="full">
          {busy ? "Please wait..." : isRegister ? "Create student account" : isAdminLogin ? "Log in as Admin" : "Log in"}
        </Button>
      </form>
      <p className="auth-footer">LendLoop is for the ADNU student community.</p>
    </section>
  </main>;
}
