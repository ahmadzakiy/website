"use client";
export default function App() {
  return (
    <main>
      <section className="connect-section" aria-labelledby="connect-title">
        <div className="connect-content">
          <header className="connect-header">
            <h1 id="connect-title">Connect Your Tools</h1>
            <p>Instantly works perfectly with all the products you're already using.</p>
            <a className="start-button" href="https://app.instantly.ai/auth/signup">
              <span className="button-fill" aria-hidden="true" />
              <span className="button-label">Start For Free</span>
            </a>
          </header>
          <div className="integration-panel">
            <div className="integration-art">
              <img src="https://assets.21st.dev/42nd/studio/f0fdad983d38d362649b6745985f29dea91f72ff56ed4ced2c48aa2a71ab3005/assets/integrations.avif" alt="Integrations with Zapier, Slack, Google Calendar and OpenAI" draggable="false" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
