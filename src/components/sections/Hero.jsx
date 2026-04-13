"use client";
import dynamic from "next/dynamic";

const Cube = dynamic(() => import("./Cube"), { ssr: false, loading: () => null });


/* ═══════════════════════════════════════════════════════════════
   Hero — pixel-matched to resend.com
   • Full-viewport-height section
   • Text left, 3D Cube right (50% width)
   • Exact background gradient + bottom fade
   • Rainbow conic pill announcement
═══════════════════════════════════════════════════════════════ */
export default function Hero() {
  return (
    <>
      <style>{`
        /* ── Spinning conic gradient on pill ── */
        @property --hero-ra {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes hero-ra-spin { to { --hero-ra: 360deg; } }

        @keyframes h-fade-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes h-cube-appear {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        /* ── Root section ── */
        .h-root {
          position: relative;
          width: 100%;
          min-height: 100vh;
          background: #000;
          display: flex;
          align-items: center;
          overflow: hidden;
          padding-top: var(--nav-h, 60px);
          font-family: var(--font-sans, 'Inter', sans-serif);
        }

        /* Resend.com uses a radial-gradient glow behind the cube
           — soft purple/lavender from top-right fading to black */
        .h-glow {
          pointer-events: none;
          position: absolute;
          inset: 0;
          z-index: 0;
          /* Main glow siting at ~70% from left, 30% from top */
          background:
            radial-gradient(ellipse 70% 90% at 72% 20%,
              rgba(155,135,210,0.10) 0%,
              rgba(100,80,180,0.04) 40%,
              transparent 70%),
            radial-gradient(ellipse 50% 60% at 60% 80%,
              rgba(100,90,200,0.05) 0%,
              transparent 60%);
        }

        /* Bottom fog — matches resend.com fade to black at bottom */
        .h-bottom-fade {
          pointer-events: none;
          position: absolute;
          left: 0; right: 0; bottom: 0;
          height: 180px;
          z-index: 2;
          background: linear-gradient(to bottom, transparent, #000 90%);
        }

        /* ── Inner layout ── */
        .h-inner {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0;
          min-height: calc(100vh - var(--nav-h, 60px));
        }

        /* ── Left: text ── */
        .h-left {
          flex: 0 1 520px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding-bottom: 40px;
        }

        /* Pill */
        .h-pill-wrap {
          margin-bottom: 32px;
          opacity: 0;
          animation: h-fade-up 0.7s cubic-bezier(0.16,1,0.3,1) 0.05s forwards;
        }
        .h-pill {
          display: inline-flex;
          align-items: center;
          border-radius: 9999px;
          padding: 1.5px;
          background: conic-gradient(from var(--hero-ra),
            #8b5cf6,#6366f1,#3b82f6,#06b6d4,
            #10b981,#eab308,#f97316,#ef4444,#ec4899,#8b5cf6);
          animation: hero-ra-spin 4s linear infinite;
          text-decoration: none;
          cursor: pointer;
        }
        .h-pill-inner {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #000;
          border-radius: 9999px;
          padding: 5px 14px;
          font-size: 13px;
          font-weight: 400;
          color: rgba(255,255,255,0.72);
          white-space: nowrap;
          line-height: 1;
          letter-spacing: -0.01em;
        }
        .h-pill-arrow { opacity: 0.5; flex-shrink: 0; }

        /* H1 */
        .h-h1 {
          font-family: var(--font-domaine, Georgia, serif);
          font-size: clamp(3.25rem, 5.5vw, 5.25rem);
          font-weight: 400;
          line-height: 1.04;
          letter-spacing: -0.04em;
          color: #fff;
          margin: 0;
          opacity: 0;
          animation: h-fade-up 0.85s cubic-bezier(0.16,1,0.3,1) 0.1s forwards;
        }

        /* Sub */
        .h-sub {
          font-size: clamp(15px, 1.4vw, 17px);
          font-weight: 400;
          line-height: 1.65;
          color: rgba(255,255,255,0.45);
          max-width: 42ch;
          margin: 18px 0 36px;
          opacity: 0;
          animation: h-fade-up 0.85s cubic-bezier(0.16,1,0.3,1) 0.2s forwards;
          letter-spacing: -0.004em;
        }

        /* CTA row */
        .h-ctas {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          opacity: 0;
          animation: h-fade-up 0.85s cubic-bezier(0.16,1,0.3,1) 0.3s forwards;
        }

        /* Primary button — resend uses a slightly glassy white button */
        .h-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 42px;
          padding: 0 18px;
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          color: #000;
          background: #fff;
          border: none;
          border-radius: 10px;
          text-decoration: none;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.18s, transform 0.14s, box-shadow 0.18s;
        }
        .h-btn-primary:hover {
          background: rgba(255,255,255,0.88);
          box-shadow: 0 0 0 4px rgba(255,255,255,0.1);
          transform: scale(0.98);
        }

        /* Ghost button */
        .h-btn-ghost {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 42px;
          padding: 0 16px;
          font-family: inherit;
          font-size: 14px;
          font-weight: 400;
          color: rgba(255,255,255,0.4);
          background: transparent;
          border: none;
          text-decoration: none;
          cursor: pointer;
          border-radius: 10px;
          white-space: nowrap;
          transition: color 0.15s;
        }
        .h-btn-ghost:hover { color: rgba(255,255,255,0.78); }

        /* ── Right: cube ── */
        .h-cube-wrap {
          flex: 0 0 auto;
          /* Match resend.com: cube takes ~50% width and full section height */
          width: clamp(320px, 50%, 640px);
          height: clamp(320px, 50vw, 580px);
          position: relative;
          /* Slight offset right — cube bleeds off edge on resend */
          margin-right: -40px;
          opacity: 100;
          animation: h-cube-appear 1.6s ease 0.25s forwards;
        }

        /* ── Responsive ── */
        @media (max-width: 860px) {
          .h-inner {
            flex-direction: column;
            justify-content: flex-start;
            align-items: center;
            padding: 32px 24px 80px;
            gap: 0;
          }
          .h-cube-wrap {
            order: 1;
            width: 260px;
            height: 260px;
            margin-right: 0;
            margin-bottom: 0;
          }
          .h-left {
            order: 2;
            flex: none;
            width: 100%;
            max-width: 480px;
            align-items: center;
            text-align: center;
            padding-bottom: 0;
            margin-top: 12px;
          }
          .h-sub { text-align: center; max-width: 100%; }
          .h-ctas { justify-content: center; }
        }
        @media (max-width: 480px) {
          .h-h1 { font-size: clamp(2.5rem, 11vw, 3.25rem); }
          .h-cube-wrap { width: 200px; height: 200px; }
          .h-inner { padding: 24px 16px 64px; }
        }
      `}</style>

      <section className="h-root" aria-label="Hero">
        {/* Background glow — matches resend.com subtle purple radial light */}
        <div className="h-glow" aria-hidden="true" />
        {/* Bottom fade to black */}
        <div className="h-bottom-fade" aria-hidden="true" />

        <div className="h-inner">
          {/* ── Left: Text ── */}
          <div className="h-left">
            {/* Announcement pill */}
            <div className="h-pill-wrap">
              <a href="#" className="h-pill" aria-label="Launch Week announcement">
                <span className="h-pill-inner">
                  Launch Week 6 is here
                  <svg className="h-pill-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none">
                    <path d="M10.75 8.75L14.25 12L10.75 15.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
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
              <a href="https://resend.com/signup" className="h-btn-primary" id="hero-get-started">
                Get Started
              </a>
              <a href="https://resend.com/docs" className="h-btn-ghost">
                Documentation
              </a>
            </div>
          </div>

          {/* ── Right: 3D Cube ── */}
          <div className="h-cube-wrap" aria-hidden="true">
            <Cube />
          </div>
        </div>
      </section>
    </>
  );
}