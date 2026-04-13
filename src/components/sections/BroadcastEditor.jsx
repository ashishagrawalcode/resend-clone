"use client";
import { useEffect, useRef, useState } from "react";

const PaintBucketIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/>
    <path d="m5 2 5 5"/><path d="M2 13h15"/>
    <path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="10"/>
  </svg>
);

const AudienceIcon = () => (
  <svg fill="none" height="18" viewBox="0 0 24 24" width="18">
    <path d="M18.2228 9.23107H16.2418C14.9242 9.23107 13.8461 8.06799 13.8461 6.64645V5.35415C13.8461 3.93261 14.9242 2.76953 16.2418 2.76953H16.5274C17.845 2.76953 18.9231 3.93261 18.9231 5.35415V8.48551C18.9138 8.89308 18.6006 9.23107 18.2228 9.23107ZM16.2418 4.26066C15.6889 4.26066 15.2282 4.74776 15.2282 5.35415V6.64645C15.2282 7.2429 15.6797 7.73995 16.2418 7.73995H17.5317V5.35415C17.5317 4.7577 17.0803 4.26066 16.5182 4.26066H16.2418Z" fill="currentColor"/>
    <path d="M9.39857 9.23107H7.23354C5.79354 9.23107 4.61536 8.06799 4.61536 6.64645V5.35415C4.61536 3.92267 5.79354 2.76953 7.23354 2.76953H7.53564C8.97564 2.76953 10.1538 3.92267 10.1538 5.35415V8.48551C10.1538 8.89308 9.81144 9.23107 9.39857 9.23107ZM7.23354 4.26066C6.61927 4.26066 6.12585 4.74776 6.12585 5.35415V6.64645C6.12585 7.25284 6.61927 7.73995 7.23354 7.73995H8.64333V5.35415C8.64333 4.7577 8.1499 4.26066 7.53564 4.26066H7.23354Z" fill="currentColor"/>
    <path d="M14.0053 15.692H11.8442C10.4068 15.692 9.23077 14.5289 9.23077 13.1074V11.8151C9.23077 10.3935 10.4068 9.23047 11.8442 9.23047H12.1558C13.5932 9.23047 14.7692 10.3935 14.7692 11.8151V14.9464C14.7592 15.354 14.4174 15.692 14.0053 15.692ZM11.8442 10.7216C11.2411 10.7216 10.7385 11.2087 10.7385 11.8151V13.1173C10.7385 13.7237 11.2311 14.2108 11.8442 14.2108H13.2514V11.825C13.2514 11.2286 12.7589 10.7315 12.1458 10.7315H11.8442V10.7216Z" fill="currentColor"/>
    <path d="M17.2789 21.2306H7.1827C6.78847 21.2306 6.46155 20.9168 6.46155 20.5383V20.0768C6.46155 18.166 8.07693 16.6152 10.0673 16.6152H14.3942C16.3846 16.6152 18 18.166 18 20.0768V20.5383C18 20.9168 17.6731 21.2306 17.2789 21.2306Z" fill="currentColor"/>
    <path d="M7.55768 15.2312H3.05768C2.64768 15.2312 2.30768 14.886 2.30768 14.4697V13.962C2.30768 11.8601 3.98768 10.1543 6.05768 10.1543H7.55768C7.96768 10.1543 8.30768 10.4995 8.30768 10.9158C8.30768 11.3321 7.96768 11.6774 7.55768 11.6774H6.05768C4.89768 11.6774 3.94768 12.5709 3.81768 13.7081H7.55768C7.96768 13.7081 8.30768 14.0534 8.30768 14.4697C8.30768 14.886 7.96768 15.2312 7.55768 15.2312Z" fill="currentColor"/>
    <path d="M20.9423 15.2312H16.4423C16.0323 15.2312 15.6923 14.886 15.6923 14.4697C15.6923 14.0534 16.0323 13.7081 16.4423 13.7081H20.1823C20.0623 12.5709 19.1023 11.6774 17.9423 11.6774H16.4423C16.0323 11.6774 15.6923 11.3321 15.6923 10.9158C15.6923 10.4995 16.0323 10.1543 16.4423 10.1543H17.9423C20.0123 10.1543 21.6923 11.8601 21.6923 13.962V14.4697C21.6923 14.886 21.3523 15.2312 20.9423 15.2312Z" fill="currentColor"/>
  </svg>
);

/* The faux email content rendered inside the preview pane */
function EmailPreviewContent() {
  return (
    <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 14, lineHeight: "1.6", color: "#111", padding: "0 0 2rem" }}>
      {/* Header image placeholder */}
      <div style={{ width: "100%", height: 120, background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)", marginBottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>Newsletter Header</span>
      </div>
      <div style={{ padding: "1.5rem 2rem" }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, color: "#111" }}>Weekly Digest — April 13</h2>
        <p style={{ color: "#555", marginBottom: 16 }}>Hi there,</p>
        <p style={{ color: "#555", marginBottom: 16 }}>Welcome to this week&apos;s roundup. Here&apos;s what&apos;s been happening across the team and community.</p>
        <div style={{ background: "#f9f9f9", borderRadius: 8, padding: "1rem 1.25rem", marginBottom: 16, borderLeft: "3px solid #000" }}>
          <p style={{ margin: 0, color: "#333", fontSize: 13 }}>"Build tools you wish existed." — The Resend Team</p>
        </div>
        <p style={{ color: "#555", marginBottom: 8, fontSize: 13 }}>Until next week,<br /><strong>The Acme Team</strong></p>
      </div>
    </div>
  );
}

export default function BroadcastEditor() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.08 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className="be-section">
      {/* Orb icon */}
      <div className="be-orb-wrap">
        <div className="be-orb" />
      </div>

      <h2 className="be-title" style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)", transition: "opacity 0.6s ease, transform 0.6s ease" }}>
        Write using a delightful editor
      </h2>
      <p className="be-subtitle" style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(16px)", transition: "opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s" }}>
        A modern editor that makes it easy for anyone to write, format, and send emails.<br className="be-br" />
        Visually build your email and change the design by adding custom styles.
      </p>

      {/* Editor shell */}
      <div className="be-shell" style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(28px)", transition: "opacity 0.65s ease 0.2s, transform 0.65s ease 0.2s" }}>
        {/* Shimmer line */}
        <div aria-hidden className="be-shimmer" />
        {/* Top glow lines */}
        <div aria-hidden className="be-glow-1" />
        <div aria-hidden className="be-glow-2" />

        {/* Toolbar */}
        <div className="be-toolbar">
          <div className="be-toolbar-left">
            <div className="be-styles-btn"><PaintBucketIcon /><span>Styles</span></div>
          </div>
          <div className="be-toolbar-title">Weekly Acme Newsletter</div>
          <div className="be-toolbar-right">
            <span className="be-toolbar-ago"><ClockIcon /> a day ago</span>
            <button className="be-toolbar-test" type="button">Test</button>
            <button className="be-toolbar-send" type="button">Send</button>
          </div>
        </div>

        {/* Email meta header */}
        <div className="be-meta-wrap">
          <div className="be-meta">
            <div className="be-meta-row">
              <span className="be-meta-label">From</span>
              <span className="be-meta-value">your.name@acme.com</span>
            </div>
            <div className="be-meta-row">
              <span className="be-meta-label">To</span>
              <span className="be-meta-tag"><AudienceIcon /><span>Newsletter Subscribers</span></span>
            </div>
            <div className="be-meta-row">
              <span className="be-meta-label">Subject</span>
              <span className="be-meta-value">Weekly Newsletter</span>
            </div>
          </div>
        </div>

        {/* Email preview */}
        <div className="be-preview-pane">
          <div className="be-preview-inner">
            <EmailPreviewContent />
          </div>
        </div>

        {/* Bottom fade mask */}
        <div aria-hidden className="be-bottom-mask" />
      </div>

      <style>{`
        .be-section, .be-section * { font-family: var(--font-sans, 'Inter', sans-serif); box-sizing: border-box; }
        .be-section {
          max-width: 80rem;
          margin: 0 auto;
          padding: 5rem 1.5rem 4rem;
          text-align: center;
        }
        .be-orb-wrap { display: flex; justify-content: center; margin-bottom: 1.25rem; }
        .be-orb {
          width: 80px; height: 80px; border-radius: 50%;
          background: radial-gradient(circle at 40% 35%, rgba(160,140,255,0.55) 0%, rgba(120,80,255,0.3) 40%, rgba(60,20,160,0.1) 100%);
          box-shadow: 0 0 40px 8px rgba(130,80,255,0.18), 0 0 0 1px rgba(180,140,255,0.12) inset;
          animation: beOrbPulse 3.5s ease-in-out infinite;
        }
        @keyframes beOrbPulse {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.07); opacity: 1; }
        }
        .be-title {
          font-size: clamp(2.25rem, 4.5vw, 3.25rem);
          font-weight: 400;
          letter-spacing: -0.04em;
          line-height: 1.18;
          color: #fff;
          margin: 0 0 1rem;
          background: linear-gradient(to bottom, #fff 50%, rgba(255,255,255,0.55) 100%);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .be-subtitle {
          font-size: clamp(0.9375rem, 1.3vw, 1.0625rem);
          font-weight: 400;
          line-height: 1.6;
          color: rgba(255,255,255,0.45);
          margin: 0 auto 3rem;
          max-width: 52ch;
          letter-spacing: -0.01em;
        }
        .be-br { display: none; }
        @media (min-width: 640px) { .be-br { display: block; } }

        /* Shell */
        .be-shell {
          position: relative;
          width: 90%;
          max-width: 56rem;
          margin: 0 auto;
          border-radius: 1rem;
          border: 1px solid rgba(255,255,255,0.09);
          overflow: hidden;
          background: linear-gradient(180deg, #101010 0%, rgba(0,0,0,0.82) 100%);
          min-height: 26rem;
          mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%);
        }
        .be-shimmer {
          position: absolute;
          left: 50%; top: 0;
          transform: translateX(-50%) translateY(-50%);
          height: 1px; width: 320px;
          pointer-events: none; z-index: 10;
          filter: blur(3px);
          background: linear-gradient(90deg, transparent 0%, #fff 50%, transparent 100%);
        }
        .be-glow-1 {
          position: absolute; left: 50%; top: 0;
          transform: translateX(-50%) translateY(-50%);
          height: 1px; width: 320px;
          pointer-events: none; z-index: 11;
          filter: blur(10px);
          background: linear-gradient(90deg, transparent 0%, #fff 50%, transparent 100%);
        }
        .be-glow-2 {
          position: absolute; left: 50%; top: 0;
          transform: translateX(-50%) translateY(-50%);
          height: 1px; width: 320px;
          pointer-events: none; z-index: 12;
          background: linear-gradient(90deg, transparent 0%, #9B7CFF 50%, transparent 100%);
        }

        /* Toolbar */
        .be-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 3.5rem;
          padding: 0 1.25rem;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          gap: 1rem;
          position: relative;
          z-index: 5;
        }
        .be-toolbar-left { flex-shrink: 0; }
        .be-styles-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8125rem;
          color: rgba(255,255,255,0.45);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.375rem;
          padding: 0.25rem 0.625rem;
          background: rgba(255,255,255,0.04);
          cursor: default;
          white-space: nowrap;
        }
        .be-toolbar-title {
          font-size: 0.8125rem;
          color: rgba(255,255,255,0.4);
          position: absolute; left: 50%; transform: translateX(-50%);
          white-space: nowrap;
        }
        .be-toolbar-right {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-shrink: 0;
        }
        .be-toolbar-ago {
          display: none;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.75rem;
          color: rgba(255,255,255,0.3);
          white-space: nowrap;
        }
        @media (min-width: 640px) { .be-toolbar-ago { display: flex; } }
        .be-toolbar-test, .be-toolbar-send {
          font-size: 0.8125rem; font-weight: 500; font-family: inherit;
          border-radius: 0.375rem; padding: 0.25rem 0.75rem;
          cursor: pointer; border: 1px solid rgba(255,255,255,0.12);
          transition: background 0.15s;
        }
        .be-toolbar-test { background: transparent; color: rgba(255,255,255,0.55); }
        .be-toolbar-test:hover { background: rgba(255,255,255,0.05); color: #fff; }
        .be-toolbar-send { background: #fff; color: #000; border-color: #fff; }
        .be-toolbar-send:hover { background: rgba(255,255,255,0.88); }

        /* Meta */
        .be-meta-wrap {
          display: flex; justify-content: center;
          position: relative; z-index: 5;
        }
        .be-meta {
          width: 60%;
          min-width: 260px;
          max-width: 460px;
          border-radius: 0.75rem 0.75rem 0 0;
          border: 1px solid rgba(255,255,255,0.1);
          border-bottom: none;
          background: #0a0a0a;
          padding: 0 1.5rem;
          margin-top: 0.5rem;
        }
        .be-meta-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.625rem 0;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          font-size: 0.8125rem;
        }
        .be-meta-row:last-child { border-bottom: none; }
        .be-meta-label { color: rgba(255,255,255,0.3); min-width: 4rem; }
        .be-meta-value { color: rgba(255,255,255,0.75); }
        .be-meta-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          background: rgba(255,255,255,0.06);
          border-radius: 999px;
          padding: 0.2rem 0.625rem 0.2rem 0.375rem;
          font-size: 0.75rem;
          color: rgba(255,255,255,0.65);
        }

        /* Preview */
        .be-preview-pane {
          display: flex; justify-content: center;
          position: relative; z-index: 5;
        }
        .be-preview-inner {
          width: 60%;
          min-width: 260px;
          max-width: 460px;
          background: #fff;
          border-radius: 0 0 0.75rem 0.75rem;
          border: 1px solid rgba(255,255,255,0.1);
          border-top: none;
          overflow: hidden;
          max-height: 340px;
          overflow-y: auto;
          scrollbar-width: thin;
        }
        .be-bottom-mask {
          position: absolute; inset: 0;
          pointer-events: none; z-index: 20;
          background: linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.9) 85%, #000 100%);
        }

        @media (max-width: 640px) {
          .be-section { padding: 3rem 1rem 3rem; }
          .be-meta, .be-preview-inner { width: 90%; }
          .be-toolbar-title { display: none; }
        }
      `}</style>
    </section>
  );
}
