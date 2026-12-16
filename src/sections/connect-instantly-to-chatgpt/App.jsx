"use client";
import React from 'react';
import './style.css';

function Tool({name, image, disabled = false}) {
  return <button type="button" className={`tool ${disabled ? 'unavailable' : 'selected'}`} aria-disabled={disabled} aria-pressed={!disabled} onClick={e => e.preventDefault()}>
    <span className="tool-icon"><img src={image} alt="" /></span>
    <span>{name}</span>
  </button>;
}

export default function App() {
  return <main>
    <section className="connect-section" aria-labelledby="connect-heading">
      <img className="background-art" src="https://assets.21st.dev/42nd/studio/8443bd0f5d6e63e6deab480e4a73f776acd797693791a45d1ffc730a6bf545af/assets/banner.png" alt="" />
      <div className="connect-container">
        <h1 id="connect-heading">Connect Instantly to ChatGPT</h1>
        <p className="description">Handle everyday outbound work through a conversation. Find leads, create campaigns, organize and move leads, reply to prospects, or create agents that run your outbound autonomously.</p>
        <div className="connect-card">
          <div className="tools" aria-label="Available AI tools">
            <Tool name="ChatGPT" image="https://assets.21st.dev/42nd/studio/8443bd0f5d6e63e6deab480e4a73f776acd797693791a45d1ffc730a6bf545af/assets/chatgpt.png" />
            <Tool name="Claude (Coming soon)" image="https://assets.21st.dev/42nd/studio/8443bd0f5d6e63e6deab480e4a73f776acd797693791a45d1ffc730a6bf545af/assets/claude.png" disabled />
          </div>
          <a className="connect-button" href="https://chatgpt.com/plugins/plugin_asdk_app_6a0c111db3e081918e05f333267f98ef" target="_blank" rel="noreferrer">
            <span className="button-fill" /><span className="button-label">Connect to ChatGPT</span>
          </a>
        </div>
      </div>
    </section>
  </main>;
}
