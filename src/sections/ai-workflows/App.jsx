"use client";
export default function App() {
  return (
    <main className="workflow-section" aria-labelledby="workflow-title">
      <section className="workflow-card">
        <header className="workflow-header">
          <h1 id="workflow-title">AI Workflows</h1>
          <p className="workflow-description">Workflows that just work. When a lead visits your site, replies, or books a meeting, Instantly automatically routes them, tags them, and triggers next‑step campaigns—no manual setup needed.</p>
          <a className="start-button" href="https://app.instantly.ai/auth/signup">
            <span className="button-fill" aria-hidden="true" />
            <span className="button-label">Start For Free</span>
          </a>
        </header>
        <div className="workflow-panel">
          <div className="workflow-artwork">
            <img src="https://assets.21st.dev/42nd/studio/df268ff4357a0d96fcf30d8e876445b9345e2ab45b416ef998365ad4aef296c8/assets/workflow.png" width="1360" height="800" alt="Add a trigger to activate an action. Apps include Calendly, Hubspot, Pipedrive and Slack. Built-in tools include Instantly, Schedule, Webhook and Manual." />
          </div>
        </div>
      </section>
    </main>
  );
}
