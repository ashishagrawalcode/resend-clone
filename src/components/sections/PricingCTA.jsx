"use client";
import { useEffect, useRef, useState } from "react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    desc: "Perfect for side projects and getting started.",
    emails: "3,000 emails/mo",
    features: ["100 emails/day", "1 custom domain", "API + SMTP", "Community support"],
    cta: "Get started free",
    primary: false,
  },
  {
    name: "Pro",
    price: "$20",
    desc: "For growing products that need reliable delivery.",
    emails: "50,000 emails/mo",
    features: ["Webhooks", "Dedicated IPs", "Team members", "Priority support"],
    cta: "Start free trial",
    primary: true,
    badge: "Most popular",
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "For teams with advanced compliance and scale needs.",
    emails: "Unlimited sends",
    features: ["SSO / SAML", "SLA guarantee", "Custom contracts", "Dedicated support"],
    cta: "Contact sales",
    primary: false,
  },
];

const STATS = [
  { value: "99.9%", label: "Uptime SLA" },
  { value: "<\u20091s", label: "Avg delivery time" },
  { value: "190+",   label: "Countries served" },
  { value: "50M+",   label: "Emails sent daily" },
];

/* Animated counter hook */
function useCounter(target, active, duration = 1200) {
  const [display, setDisplay] = useState("0");
  useEffect(() => {
    if (!active) return;
    const isNumeric = /^[\d.,]+/.test(target);
    if (!isNumeric) { setDisplay(target); return; }
    const numStr = target.replace(/[^0-9.]/g, "");
    const suffix = target.slice(numStr.length);
    const end = parseFloat(numStr);
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * end;
      const formatted = Number.isInteger(end)
        ? Math.floor(current).toLocaleString()
        : current.toFixed(1);
      setDisplay(formatted + suffix);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [active, target, duration]);
  return display;
}

function StatItem({ value, label, active, delay }) {
  const count = useCounter(value, active);
  return (
    <div
      className="pc-stat"
      style={{
        opacity: active ? 1 : 0,
        transform: active ? "none" : "translateY(14px)",
        transition: `opacity 0.55s ease ${delay}s, transform 0.55s ease ${delay}s`,
      }}
    >
      <div className="pc-stat-val">{count}</div>
      <div className="pc-stat-label">{label}</div>
    </div>
  );
}

export default function PricingCTA() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.06 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className="pc-section">

      {/* ── Stats bar ── */}
      <div className="pc-stats">
        {STATS.map((s, i) => (
          <StatItem key={s.label} value={s.value} label={s.label} active={visible} delay={i * 0.1} />
        ))}
      </div>

      {/* ── Headline ── */}
      <div
        className="pc-head"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "none" : "translateY(22px)",
          transition: "opacity 0.65s ease 0.1s, transform 0.65s ease 0.1s",
        }}
      >
        <h2 className="pc-title">Start free,<br className="pc-br" /> scale as you grow</h2>
        <p className="pc-subtitle">No credit card required. Upgrade or downgrade anytime.</p>
      </div>

      {/* ── Plan cards ── */}
      <div className="pc-plans">
        {PLANS.map((plan, idx) => (
          <PlanCard key={plan.name} plan={plan} visible={visible} delay={0.18 + idx * 0.1} />
        ))}
      </div>

      <style>{`
        /* ---- Section ---- */
        .pc-section,
        .pc-section * { font-family: var(--font-sans,'Inter',sans-serif); box-sizing: border-box; }
        .pc-section {
          max-width: 80rem;
          margin: 0 auto;
          padding: 5.5rem 1.5rem 7rem;
        }

        /* ---- Stats bar ---- */
        .pc-stats {
          display: grid;
          grid-template-columns: repeat(2,1fr);
          gap: 1px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 1.125rem;
          overflow: hidden;
          margin-bottom: 4.5rem;
        }
        @media(min-width:640px){ .pc-stats { grid-template-columns: repeat(4,1fr); } }
        .pc-stat {
          background: #050508;
          padding: 1.75rem 1.5rem;
          text-align: center;
        }
        .pc-stat-val {
          font-size: clamp(1.625rem,3vw,2.125rem);
          font-weight: 400;
          letter-spacing: -0.045em;
          color: #fff;
          margin-bottom: 0.3rem;
          font-variant-numeric: tabular-nums;
        }
        .pc-stat-label { font-size: 0.8125rem; color: rgba(255,255,255,0.38); }

        /* ---- Headline ---- */
        .pc-head { text-align: center; margin-bottom: 3.25rem; }
        .pc-title {
          font-size: clamp(2.25rem,4.5vw,3.375rem);
          font-weight: 400;
          letter-spacing: -0.045em;
          line-height: 1.15;
          color: #fff;
          margin: 0 0 1rem;
        }
        .pc-br { display: none; }
        @media(max-width:480px){ .pc-br { display: block; } }
        .pc-subtitle { font-size: 1rem; color: rgba(255,255,255,0.42); line-height: 1.6; margin:0; }

        /* ---- Plans grid ---- */
        .pc-plans {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.25rem;
        }
        @media(min-width:900px){ .pc-plans { grid-template-columns: repeat(3,1fr); } }

        /* ---- Plan card ---- */
        .pc-plan {
          position: relative;
          display: flex; flex-direction: column;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 1.375rem;
          padding: 1.875rem;
          background: #06060a;
          overflow: hidden;
          transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
        }
        .pc-plan:hover {
          border-color: rgba(255,255,255,0.16);
          transform: translateY(-3px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.5);
        }
        .pc-plan--primary {
          border-color: rgba(255,255,255,0.2);
          background: #08080f;
        }
        .pc-plan--primary:hover {
          border-color: rgba(255,255,255,0.3);
          box-shadow: 0 20px 60px rgba(0,0,0,0.55), 0 0 40px rgba(120,60,240,0.12);
        }

        /* Radial glow on primary */
        .pc-plan-glow {
          position: absolute; left: 50%; top: 0;
          transform: translateX(-50%);
          width: 160%; height: 240px;
          background: radial-gradient(50% 55% at 50% 0%,
            rgba(120,60,255,0.22) 0%,
            transparent 100%);
          pointer-events: none;
          animation: pc-glow-pulse 4s ease-in-out infinite;
        }
        @keyframes pc-glow-pulse {
          0%,100% { opacity: 0.7; }
          50%      { opacity: 1; }
        }

        /* Shimmer border on primary */
        .pc-plan--primary::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1px;
          background: linear-gradient(135deg,
            rgba(255,255,255,0.25) 0%,
            rgba(120,60,255,0.3) 40%,
            rgba(255,255,255,0.08) 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box,
                        linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
          animation: pc-shimmer 6s linear infinite;
          background-size: 200%;
        }
        @keyframes pc-shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* Badge */
        .pc-badge {
          display: inline-flex; align-items: center;
          position: absolute; top: 1.375rem; right: 1.375rem;
          font-size: 0.6875rem; font-weight: 500; letter-spacing: 0.02em;
          background: rgba(120,60,255,0.15); color: #c4b5fd;
          border: 1px solid rgba(120,60,255,0.3);
          border-radius: 999px; padding: 0.2rem 0.7rem;
        }

        /* Card body */
        .pc-plan-top {
          display: flex; flex-direction: column;
          gap: 0.5rem; margin-bottom: 1.375rem;
          position: relative; z-index: 1;
        }
        .pc-plan-name  { font-size: 0.875rem; font-weight: 500; color: rgba(255,255,255,0.5); }
        .pc-plan-price { display: flex; align-items: baseline; gap: 0.2rem; }
        .pc-price-val  {
          font-size: 2.5rem; font-weight: 400;
          letter-spacing: -0.05em; color: #fff;
        }
        .pc-price-mo   { font-size: 0.875rem; color: rgba(255,255,255,0.32); }
        .pc-plan-desc  { font-size: 0.8125rem; color: rgba(255,255,255,0.38); line-height: 1.55; margin: 0; }
        .pc-plan-emails {
          font-size: 0.8125rem; font-weight: 500;
          color: rgba(255,255,255,0.6);
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 0.5rem; padding: 0.35rem 0.625rem;
          width: fit-content;
        }
        .pc-plan-divider { height: 1px; background: rgba(255,255,255,0.07); margin: 1.25rem 0; }
        .pc-plan-features {
          list-style: none; margin: 0 0 1.625rem; padding: 0;
          display: flex; flex-direction: column; gap: 0.7rem; flex: 1;
          position: relative; z-index: 1;
        }
        .pc-feature-item {
          display: flex; align-items: center; gap: 0.55rem;
          font-size: 0.8125rem; color: rgba(255,255,255,0.52);
        }
        .pc-check { color: rgba(255,255,255,0.38); flex-shrink: 0; }

        /* ---- CTA button ---- */
        .pc-cta-btn {
          display: flex; align-items: center; justify-content: center;
          height: 2.5rem; border-radius: 0.7rem;
          font-size: 0.875rem; font-weight: 600; font-family: inherit;
          text-decoration: none;
          border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.6); background: rgba(255,255,255,0.04);
          position: relative; z-index: 1;
          overflow: hidden;
          transition: color 0.22s ease, border-color 0.22s ease, transform 0.18s ease;
        }
        .pc-cta-btn::before {
          content: "";
          position: absolute; inset: 0;
          background: rgba(255,255,255,0.06);
          transform: translateX(-100%);
          transition: transform 0.35s ease;
        }
        .pc-cta-btn:hover::before { transform: translateX(0); }
        .pc-cta-btn:hover {
          color: #fff;
          border-color: rgba(255,255,255,0.2);
          transform: translateY(-1px);
        }

        .pc-cta-btn--primary {
          background: #fff; color: #000;
          border-color: transparent;
          font-weight: 700;
          box-shadow: 0 0 0 0 rgba(255,255,255,0);
          transition: background 0.22s ease, transform 0.18s ease, box-shadow 0.3s ease;
        }
        .pc-cta-btn--primary::before { background: rgba(0,0,0,0.07); }
        .pc-cta-btn--primary:hover {
          background: rgba(255,255,255,0.92);
          color: #000;
          transform: translateY(-2px);
          box-shadow: 0 0 24px rgba(255,255,255,0.25);
        }

        /* ---- Responsive ---- */
        @media(max-width:640px){
          .pc-section { padding: 3.5rem 1rem 5rem; }
        }
      `}</style>
    </section>
  );
}

/* Individual plan card with entrance animation */
function PlanCard({ plan, visible, delay }) {
  return (
    <div
      className={`pc-plan${plan.primary ? " pc-plan--primary" : ""}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(32px) scale(0.97)",
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
      }}
    >
      {plan.badge && <span className="pc-badge">{plan.badge}</span>}
      {plan.primary && <div aria-hidden className="pc-plan-glow" />}

      <div className="pc-plan-top">
        <span className="pc-plan-name">{plan.name}</span>
        <div className="pc-plan-price">
          <span className="pc-price-val">{plan.price}</span>
          {plan.price !== "Custom" && <span className="pc-price-mo">/mo</span>}
        </div>
        <p className="pc-plan-desc">{plan.desc}</p>
        <div className="pc-plan-emails">{plan.emails}</div>
      </div>

      <div className="pc-plan-divider" />

      <ul className="pc-plan-features">
        {plan.features.map((f, fi) => (
          <li
            key={f}
            className="pc-feature-item"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "none" : "translateX(-8px)",
              transition: `opacity 0.5s ease ${delay + 0.12 + fi * 0.06}s, transform 0.5s ease ${delay + 0.12 + fi * 0.06}s`,
            }}
          >
            <svg fill="none" height="14" viewBox="0 0 24 24" width="14" className="pc-check">
              <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {f}
          </li>
        ))}
      </ul>

      <a
        href="https://resend.com/signup"
        className={`pc-cta-btn${plan.primary ? " pc-cta-btn--primary" : ""}`}
      >
        {plan.cta}
      </a>
    </div>
  );
}
