"use client";
import { useEffect, useRef } from 'react';
import { startGradient } from './gradient';

export default function App() {
  const canvas = useRef(null);
  useEffect(() => startGradient(canvas.current), []);
  return <main className="get-started"><section className="cta" aria-labelledby="cta-title">
    <canvas ref={canvas} className="gradient" aria-hidden="true" />
    <div className="content">
      <h1 id="cta-title">Unlock the power of AI</h1>
      <div className="brand-line"><span>with</span><img src="https://assets.21st.dev/42nd/studio/06fcdc8163a410b729ea0074a91aeddd10e990e3a305dcb2f6084d332a1500a8/assets/logo.svg" alt="Instantly" /></div>
      <p>Get started now to access exclusive templates and elevate your projects to the next level.</p>
      <a className="start-button" href="https://app.instantly.ai/auth/signup"><span className="button-fill" /><span className="button-label">Get Started</span></a>
    </div>
  </section></main>;
}
