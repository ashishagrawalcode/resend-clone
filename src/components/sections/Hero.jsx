"use client";
import dynamic from "next/dynamic";

/**
 * FIX #1 — The loading placeholder must have the exact same dimensions as
 * the real cube container. If it collapses to 0 height, Next.js dynamic
 * import's hydration can leave the canvas with 0×0 backing store.
 */
const Cube = dynamic(() => import("./Cube"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: "inherit",
        background: "#080808",
        borderRadius: 8,
      }}
    />
  ),
});

export default function Hero() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');

        @property --pa {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes pa-spin { to { --pa: 360deg; } }

        @keyframes up {
          from { opacity:0; transform:translateY(18px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes in {
          from { opacity:0; }
          to   { opacity:1; }
        }

        /* ── Root ── */
        .h {
          position: relative;
          width: 100%;
          min-height: 100vh;
          background: #080808;
          display: flex;
          align-items: center;
          overflow: hidden;
          font-family: 'Inter', system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
          color: #fff;
        }

        /* ── Purple atmosphere glow ── */
        .h::before {
          content: '';
          pointer-events: none;
          position: absolute; inset: 0; z-index: 0;
          background:
            radial-gradient(ellipse 70% 85% at 80% 5%,
              rgba(120,80,220,0.13) 0%, rgba(80,50,170,0.05) 50%, transparent 68%),
            radial-gradient(ellipse 50% 55% at 15% 95%,
              rgba(60,35,150,0.07) 0%, transparent 55%);
        }

        /* ── Bottom fade into next section ── */
        .h::after {
          content: '';
          pointer-events: none;
          position: absolute; left:0; right:0; bottom:0;
          height: 160px; z-index: 4;
          background: linear-gradient(to bottom, transparent, #080808 88%);
        }

        /* ── Inner two-column layout ── */
        .h-inner {
          position: relative; z-index: 2;
          width: 100%; max-width: 1280px;
          margin: 0 auto;
          padding: 80px clamp(24px,5vw,80px) 80px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 0;
          min-height: 100vh;
        }

        /* ── Left column ── */
        .h-left {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding-right: 40px;
        }

        /* ── Pill ── */
        .h-pill-wrap {
          margin-bottom: 40px;
          opacity: 0;
          animation: up 0.7s cubic-bezier(.16,1,.3,1) 0.05s forwards;
        }
        .h-pill {
          display: inline-flex; align-items: center;
          border-radius: 9999px; padding: 1.5px;
          background: conic-gradient(from var(--pa),
            #7c3aed,#4f46e5,#2563eb,#0891b2,
            #059669,#d97706,#ea580c,#dc2626,#7c3aed);
          animation: pa-spin 4s linear infinite;
          text-decoration: none;
          cursor: pointer;
        }
        .h-pill-in {
          display: inline-flex; align-items: center; gap: 7px;
          background: #080808;
          border-radius: 9999px; padding: 5px 14px 5px 10px;
          font-size: 12.5px; font-weight: 500;
          color: rgba(255,255,255,0.65);
          white-space: nowrap; line-height: 1; letter-spacing:-0.01em;
          transition: color .15s;
        }
        .h-pill:hover .h-pill-in { color: rgba(255,255,255,0.9); }
        .h-pill-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 7px rgba(16,185,129,0.8);
          flex-shrink: 0;
        }
        .h-pill-arr {
          opacity: 0.4; transition: transform .15s, opacity .15s;
        }
        .h-pill:hover .h-pill-arr { opacity: 0.75; transform: translateX(2px); }

        /* ── Headline ── */
        .h-h1 {
          font-family: 'Domaine', Georgia, serif;
          font-size: clamp(3.2rem, 5.8vw, 5.5rem);
          font-weight: 400;
          line-height: 1.0;
          letter-spacing: -0.025em;
          margin: 0;
          background: linear-gradient(165deg,
            #ffffff 0%, #ffffff 45%,
            rgba(255,255,255,0.55) 100%);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          opacity: 0;
          animation: up 0.9s cubic-bezier(.16,1,.3,1) 0.12s forwards;
        }

        /* ── Subtitle ── */
        .h-sub {
          font-size: clamp(14px,1.4vw,16.5px);
          line-height: 1.68;
          color: rgba(255,255,255,0.40);
          max-width: 42ch;
          margin: 22px 0 42px;
          letter-spacing: -0.005em;
          opacity: 0;
          animation: up 0.9s cubic-bezier(.16,1,.3,1) 0.22s forwards;
        }

        /* ── CTA buttons ── */
        .h-ctas {
          display: flex; align-items: center; gap: 6px;
          opacity: 0;
          animation: up 0.9s cubic-bezier(.16,1,.3,1) 0.32s forwards;
        }
        .h-btn {
          display: inline-flex; align-items: center; gap: 6px;
          height: 46px; padding: 0 22px;
          font-family: 'Inter', sans-serif;
          font-size: 14px; font-weight: 600;
          border-radius: 12px;
          text-decoration: none; cursor: pointer; white-space: nowrap;
          transition: all .18s ease;
        }
        .h-btn-solid {
          color: #fff;
          background: rgba(255,255,255,0.11);
          border: 1px solid rgba(255,255,255,0.22);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }
        .h-btn-solid:hover {
          background: rgba(255,255,255,0.18);
          border-color: rgba(255,255,255,0.35);
        }
        .h-btn-solid:active { transform: scale(0.97); }
        .h-btn-ghost {
          color: rgba(255,255,255,0.38);
          background: transparent; border: none;
          padding: 0 14px;
        }
        .h-btn-ghost:hover { color: rgba(255,255,255,0.70); }
        .h-btn-ghost svg { transition: transform .15s; }
        .h-btn-ghost:hover svg { transform: translateX(2px); }

        /* ── Social proof ── */
        .h-proof {
          display: flex; align-items: center; gap: 10px;
          margin-top: 32px;
          opacity: 0;
          animation: up 0.9s cubic-bezier(.16,1,.3,1) 0.44s forwards;
        }
        .h-avatars { display: flex; }
        .h-av {
          width: 26px; height: 26px; border-radius: 50%;
          border: 2px solid #080808;
          background: rgba(255,255,255,0.11);
          margin-left: -8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 8.5px; font-weight: 600;
          color: rgba(255,255,255,0.50);
          letter-spacing: 0;
        }
        .h-av:first-child { margin-left: 0; }
        .h-proof-txt {
          font-size: 12.5px;
          color: rgba(255,255,255,0.28);
          letter-spacing: -0.01em;
        }
        .h-proof-txt strong {
          color: rgba(255,255,255,0.52);
          font-weight: 500;
        }

        /*
         * FIX #2 — h-right: use an explicit height instead of min-height only.
         * The grid row must have a real height for the cube's aspect-ratio
         * trick to work. align-self:stretch + height:100% down the chain
         * gives the canvas a known pixel height from the first layout pass.
         */
        .h-right {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          /* stretch to fill the full grid row height */
          align-self: stretch;
          width: 100%;
          /* explicit min-height so the column never collapses to 0 */
          min-height: 500px;
        }

        /*
         * FIX #3 — h-cube-sizer: give it an explicit height via aspect-ratio
         * AND a concrete min-height fallback for browsers / SSR situations
         * where aspect-ratio hasn't resolved yet.
         * The key insight: aspect-ratio only works when at least ONE dimension
         * is known. Here width is always known (% of grid cell), so
         * aspect-ratio:1/1 reliably sets the height.
         */
        .h-cube-sizer {
          width: min(100%, 580px);
          aspect-ratio: 1 / 1;
          /* Explicit min-height so the canvas never starts at 0px tall */
          min-height: 400px;
          transform: translateX(8%);
          opacity: 0;
          animation: in 1.6s ease 0.2s forwards;
          /* FIX #4 — make the sizer itself a flex container so its child
             (the Cube wrapper div) stretches to full height */
          display: flex;
          flex-direction: column;
        }

        /* Make the dynamic-loaded wrapper fill the sizer */
        .h-cube-sizer > * {
          flex: 1 1 auto;
          min-height: 0;
        }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .h-inner {
            grid-template-columns: 1fr;
            padding: 40px 24px 60px;
            text-align: center;
            gap: 0;
          }
          .h-left {
            order: 2; padding-right: 0;
            align-items: center;
          }
          .h-right {
            order: 1;
            min-height: 280px;
            align-self: auto;
          }
          .h-cube-sizer {
            width: min(70vw, 320px);
            min-height: 280px;
            transform: none;
          }
          .h-sub, .h-proof { text-align: center; }
          .h-ctas, .h-proof { justify-content: center; }
          .h-pill-wrap { margin-bottom: 28px; }
        }

        @media (max-width: 480px) {
          .h-h1 { font-size: clamp(2.5rem, 11vw, 3rem); }
          .h-cube-sizer {
            width: min(80vw, 240px);
            min-height: 220px;
          }
          .h-inner { padding: 32px 18px 56px; }
        }
      `}</style>

      <section className="h" aria-label="Hero">
        <div className="h-inner">

          {/* ── Left: text ── */}
          <div className="h-left">

            <div className="h-pill-wrap">
              <a href="#" className="h-pill" aria-label="See what's new in Launch Week 6">
                <span className="h-pill-in">
                  <span className="h-pill-dot" aria-hidden="true" />
                  Launch Week 6 is here
                  <svg className="h-pill-arr" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M10.75 8.75L14.25 12L10.75 15.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                  </svg>
                </span>
              </a>
            </div>

            <h1 className="h-h1">
              Email for<br />developers
            </h1>

            <p className="h-sub">
              The best way to reach humans instead of spam folders.
              Deliver transactional and marketing emails at scale.
            </p>

            <div className="h-ctas">
              <a href="#" className="h-btn h-btn-solid">
                Get Started
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </a>
              <a href="#" className="h-btn h-btn-ghost">
                Documentation
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M10.75 8.75L14.25 12L10.75 15.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </a>
            </div>

            <div className="h-proof">
              <div className="h-avatars" aria-hidden="true">
                {["AK", "SR", "MJ", "TL"].map((i) => (
                  <div key={i} className="h-av">{i}</div>
                ))}
              </div>
              <p className="h-proof-txt">
                Trusted by <strong>50,000+</strong> developers worldwide
              </p>
            </div>
          </div>

          {/* ── Right: cube ── */}
          <div className="h-right" aria-hidden="true">
            <div className="h-cube-sizer">
              <Cube />
            </div>
          </div>

        </div>
      </section>
    </>
  );
}