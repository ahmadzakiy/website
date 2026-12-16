"use client";
import React from 'react';

// The source presents these dashboard elements as separate decorative images.
// Keep each layer independent so the composition is easy to edit and resize.
function RevenueGraphic() {
  return <div className="revenue-graphic" aria-label="Campaign performance dashboard">
    <div className="dashboard-layers">
      <img className="glass" src="https://assets.21st.dev/42nd/studio/cb6b4726279b6c076cd93c0900fcf16b9b575e9549e9a55d545096c10312017a/assets/glass.webp" alt="" />
      <img className="result card-shadow" src="https://assets.21st.dev/42nd/studio/cb6b4726279b6c076cd93c0900fcf16b9b575e9549e9a55d545096c10312017a/assets/results.webp" alt="Overall Result graph" />
      <img className="recommendations card-shadow" src="https://assets.21st.dev/42nd/studio/cb6b4726279b6c076cd93c0900fcf16b9b575e9549e9a55d545096c10312017a/assets/recommendations.avif" alt="AI recommendations" />
      <div className="metrics">
        <img className="card-shadow" src="https://assets.21st.dev/42nd/studio/cb6b4726279b6c076cd93c0900fcf16b9b575e9549e9a55d545096c10312017a/assets/inbox.png" alt="Inbox: 1.0%, 11" />
        <img className="card-shadow" src="https://assets.21st.dev/42nd/studio/cb6b4726279b6c076cd93c0900fcf16b9b575e9549e9a55d545096c10312017a/assets/category.png" alt="Category: 0" />
        <img className="card-shadow" src="https://assets.21st.dev/42nd/studio/cb6b4726279b6c076cd93c0900fcf16b9b575e9549e9a55d545096c10312017a/assets/spam.png" alt="Spam: 0" />
      </div>
    </div>
  </div>;
}

export default function App() {
  return <main className="revenue-section">
    <section className="revenue-content" aria-labelledby="revenue-title">
      <header className="revenue-header">
        <h2 id="revenue-title">Optimized For Revenue</h2>
        <p>Track campaign performance beyond vanity metrics with Opportunities, Pipeline, Conversions, and Revenue. <br />Automatically pause the campaigns that need work and scale the ones that drive real business growth.</p>
        <a className="start-button" href="https://app.instantly.ai/auth/signup"><span className="button-fill" /><span className="button-label">Start For Free</span></a>
      </header>
      <RevenueGraphic />
    </section>
  </main>;
}
