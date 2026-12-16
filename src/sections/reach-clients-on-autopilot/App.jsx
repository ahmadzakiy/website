"use client";
export default function App() {
  return (
    <main>
      <section className="autopilot" aria-labelledby="autopilot-title">
        <div className="section-content">
          <div className="section-heading">
            <h1 id="autopilot-title">Reach Clients On Autopilot</h1>
            <p>Use Instantly AI to find perfect leads, create AI Sales Agents<br className="desktop-break" /> and automate your outreach &amp; sales.</p>
            <a className="start-button" href="https://app.instantly.ai/auth/signup">
              <span className="button-fill" aria-hidden="true" />
              <span className="button-label">Start For Free</span>
            </a>
          </div>
          <div className="lead-graphic" aria-label="Instantly AI lead finder preview">
            <div className="graphic-composition">
              <img className="filters-image" src="https://assets.21st.dev/42nd/studio/3875ab78c7939c1e0fd75f5eaa6efb539880ade2c83b2799a158f7c07df07948/assets/filters.avif" alt="Lead Finder filters: job titles, location, industry, keywords, employees and revenue" />
              <div className="search-image-wrap">
                <img className="search-image" src="https://assets.21st.dev/42nd/studio/3875ab78c7939c1e0fd75f5eaa6efb539880ade2c83b2799a158f7c07df07948/assets/search.webp" alt="Start your search with Instantly AI" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
