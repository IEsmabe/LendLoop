import { AppShell, PageTitle, StateBlock, Button } from "../components/ui";

export default function RewardsPage({ navigate, session, onLogout, creditScore, rewards = [], totalPoints = 0, loading, error, onRetry }) {
  return <AppShell active="Rewards" session={session} navigate={navigate} onLogout={onLogout}>
    <PageTitle title="Credit score & rewards" text="Your LendLoop reputation and earned reward points." />
    {loading ? <StateBlock type="loading" title="Loading your account activity" message="Retrieving your score and rewards." />
      : error ? <StateBlock type="error" title="Unable to load account activity" message={error} action={<Button onClick={onRetry}>Try again</Button>} />
      : <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
          <section style={{ padding: 24, borderRadius: 14, background: "var(--surface, #fff)", border: "1px solid var(--border, #e5e7eb)" }}>
            <p style={{ margin: 0, color: "var(--muted, #64748b)" }}>Credit score</p>
            <div style={{ fontSize: 38, fontWeight: 700, margin: "8px 0" }}>{creditScore?.score ?? "—"}</div>
            <small style={{ color: "var(--muted, #64748b)" }}>Current score from your account record</small>
          </section>
          <section style={{ padding: 24, borderRadius: 14, background: "var(--surface, #fff)", border: "1px solid var(--border, #e5e7eb)" }}>
            <p style={{ margin: 0, color: "var(--muted, #64748b)" }}>Reward points</p>
            <div style={{ fontSize: 38, fontWeight: 700, margin: "8px 0" }}>{totalPoints}</div>
            <small style={{ color: "var(--muted, #64748b)" }}>Total points earned</small>
          </section>
        </div>
        <section style={{ padding: 22, borderRadius: 14, background: "var(--surface, #fff)", border: "1px solid var(--border, #e5e7eb)" }}>
          <h2 style={{ marginTop: 0 }}>Reward history</h2>
          {rewards.length === 0 ? <p style={{ color: "var(--muted, #64748b)" }}>No rewards have been recorded yet.</p>
            : <div style={{ display: "grid", gap: 12 }}>{rewards.map(reward => <div key={reward._id} style={{ display: "flex", justifyContent: "space-between", gap: 16, borderBottom: "1px solid var(--border, #e5e7eb)", paddingBottom: 12 }}>
              <div><strong>{reward.description}</strong><small style={{ display: "block", color: "var(--muted, #64748b)", marginTop: 4 }}>{new Date(reward.createdAt).toLocaleDateString()}</small></div>
              <strong>+{reward.points} pts</strong>
            </div>)}</div>}
        </section>
        <p style={{ color: "var(--muted, #64748b)", marginTop: 16, fontSize: 13 }}>Credit score and reward values are supplied by the backend; they are not calculated in the browser.</p>
      </>}
  </AppShell>;
}
