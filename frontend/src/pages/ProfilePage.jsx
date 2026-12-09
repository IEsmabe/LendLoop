import { useState } from "react";
import "../profile.css";

export default function ProfilePage({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("profile");
  const initials = (user?.fullName || "Student").split(" ").filter(Boolean)
    .slice(0, 2).map((part) => part[0].toUpperCase()).join("");

  return (
    <main className="profile-shell">
      <section className="profile-card">
        <header className="profile-header">
          <div className="profile-brand"><span className="profile-brand-mark">L</span><strong>LendLoop</strong></div>
          <nav className="profile-nav" aria-label="Profile sections">
            <button className={activeTab === "profile" ? "active" : ""} onClick={() => setActiveTab("profile")} type="button">Profile</button>
            <button className={activeTab === "account" ? "active" : ""} onClick={() => setActiveTab("account")} type="button">Account</button>
          </nav>
          <button className="profile-logout" type="button" onClick={onLogout}>Log out</button>
        </header>
        {activeTab === "profile" ? (
          <div className="profile-content">
            <section className="profile-hero">
              <div className="profile-avatar">{initials || "S"}</div>
              <div>
                <p className="profile-eyebrow">ADNU STUDENT PROFILE</p>
                <h1>{user?.fullName || "Student"}</h1>
                <p className="profile-email">{user?.email}</p>
                <span className="profile-status">Authenticated account</span>
              </div>
            </section>
            <div className="profile-grid">
              <section className="profile-panel">
                <h2>Personal details</h2>
                <div className="profile-detail"><span>Full name</span><strong>{user?.fullName || "Not provided"}</strong></div>
                <div className="profile-detail"><span>University email</span><strong>{user?.email || "Not provided"}</strong></div>
                <div className="profile-detail"><span>Account role</span><strong>{user?.role || "Student"}</strong></div>
              </section>
              <section className="profile-panel">
                <h2>LendLoop activity</h2>
                <p className="profile-empty">Your borrowing and lending activity will appear here once those features are connected.</p>
              </section>
            </div>
          </div>
        ) : (
          <div className="profile-content">
            <p className="profile-eyebrow">ACCOUNT SETTINGS</p><h1>Account overview</h1>
            <div className="profile-grid">
              <section className="profile-panel">
                <h2>Account security</h2>
                <div className="profile-detail"><span>Email verification</span><strong className="profile-verified">Verified</strong></div>
                <div className="profile-detail"><span>Account status</span><strong>Active</strong></div>
                <div className="profile-detail"><span>Sign-in method</span><strong>Email and password</strong></div>
              </section>
              <section className="profile-panel">
                <h2>Session</h2><p className="profile-empty">You are currently signed in to LendLoop.</p>
                <button className="profile-danger" type="button" onClick={onLogout}>Log out of LendLoop</button>
              </section>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
