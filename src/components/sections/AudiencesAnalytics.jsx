"use client";
import { useEffect, useRef, useState } from "react";

const AudienceIcon = () => (
  <svg fill="none" height="24" viewBox="0 0 24 24" width="24">
    <path d="M18.2228 9.23107H16.2418C14.9242 9.23107 13.8461 8.06799 13.8461 6.64645V5.35415C13.8461 3.93261 14.9242 2.76953 16.2418 2.76953H16.5274C17.845 2.76953 18.9231 3.93261 18.9231 5.35415V8.48551C18.9138 8.89308 18.6006 9.23107 18.2228 9.23107ZM16.2418 4.26066C15.6889 4.26066 15.2282 4.74776 15.2282 5.35415V6.64645C15.2282 7.2429 15.6797 7.73995 16.2418 7.73995H17.5317V5.35415C17.5317 4.7577 17.0803 4.26066 16.5182 4.26066H16.2418Z" fill="currentColor" />
    <path d="M9.39857 9.23107H7.23354C5.79354 9.23107 4.61536 8.06799 4.61536 6.64645V5.35415C4.61536 3.92267 5.79354 2.76953 7.23354 2.76953H7.53564C8.97564 2.76953 10.1538 3.92267 10.1538 5.35415V8.48551C10.1538 8.89308 9.81144 9.23107 9.39857 9.23107ZM7.23354 4.26066C6.61927 4.26066 6.12585 4.74776 6.12585 5.35415V6.64645C6.12585 7.25284 6.61927 7.73995 7.23354 7.73995H8.64333V5.35415C8.64333 4.7577 8.1499 4.26066 7.53564 4.26066H7.23354Z" fill="currentColor" />
    <path d="M14.0053 15.692H11.8442C10.4068 15.692 9.23077 14.5289 9.23077 13.1074V11.8151C9.23077 10.3935 10.4068 9.23047 11.8442 9.23047H12.1558C13.5932 9.23047 14.7692 10.3935 14.7692 11.8151V14.9464C14.7592 15.354 14.4174 15.692 14.0053 15.692ZM11.8442 10.7216C11.2411 10.7216 10.7385 11.2087 10.7385 11.8151V13.1173C10.7385 13.7237 11.2311 14.2108 11.8442 14.2108H13.2514V11.825C13.2514 11.2286 12.7589 10.7315 12.1458 10.7315H11.8442V10.7216Z" fill="currentColor" />
    <path d="M17.2789 21.2306H7.1827C6.78847 21.2306 6.46155 20.9168 6.46155 20.5383V20.0768C6.46155 18.166 8.07693 16.6152 10.0673 16.6152H14.3942C16.3846 16.6152 18 18.166 18 20.0768V20.5383C18 20.9168 17.6731 21.2306 17.2789 21.2306Z" fill="currentColor" />
    <path d="M7.55768 15.2312H3.05768C2.64768 15.2312 2.30768 14.886 2.30768 14.4697V13.962C2.30768 11.8601 3.98768 10.1543 6.05768 10.1543H7.55768C7.96768 10.1543 8.30768 10.4995 8.30768 10.9158C8.30768 11.3321 7.96768 11.6774 7.55768 11.6774H6.05768C4.89768 11.6774 3.94768 12.5709 3.81768 13.7081H7.55768C7.96768 13.7081 8.30768 14.0534 8.30768 14.4697C8.30768 14.886 7.96768 15.2312 7.55768 15.2312Z" fill="currentColor" />
    <path d="M20.9423 15.2312H16.4423C16.0323 15.2312 15.6923 14.886 15.6923 14.4697C15.6923 14.0534 16.0323 13.7081 16.4423 13.7081H20.1823C20.0623 12.5709 19.1023 11.6774 17.9423 11.6774H16.4423C16.0323 11.6774 15.6923 11.3321 15.6923 10.9158C15.6923 10.4995 16.0323 10.1543 16.4423 10.1543H17.9423C20.0123 10.1543 21.6923 11.8601 21.6923 13.962V14.4697C21.6923 14.886 21.3523 15.2312 20.9423 15.2312Z" fill="currentColor" />
  </svg>
);

const ChartLineIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="m19 9-5 5-4-4-3 3" />
  </svg>
);

/* Mock audience table rows */
const CONTACTS = [
  { name: "Sophia Carter", email: "sophia@xerox.com", tag: "Active", color: "#4ade80" },
  { name: "Lucas Ferreira", email: "lucas@figma.com", tag: "Subscribed", color: "#60a5fa" },
  { name: "Mia Tanaka", email: "mia@yahoo.com", tag: "Active", color: "#4ade80" },
  { name: "Noah Williams", email: "noah@gmail.com", tag: "Unsubscribed", color: "#f87171" },
  { name: "Isabella Andrade", email: "isa@linear.app", tag: "Active", color: "#4ade80" },
];

/* Mini bar-chart for analytics */
const BAR_DATA = [42, 68, 55, 80, 60, 90, 74, 85, 62, 95, 71, 88];

function AudienceCard({ visible }) {
  return (
    <div className="aa-card">
      <div aria-hidden className="aa-card-shimmer" />
      <div aria-hidden className="aa-card-mask" />

      {/* Visual */}
      <div className="aa-visual">
        <div className="aa-table-wrap">
          {/* Table header */}
          <div className="aa-table-head">
            <span>Name</span><span>Tag</span>
          </div>
          {CONTACTS.map((c, i) => (
            <div
              key={c.email}
              className="aa-table-row"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "none" : "translateX(-8px)",
                transition: `opacity 0.45s ease ${i * 0.07}s, transform 0.45s ease ${i * 0.07}s`,
              }}
            >
              <div className="aa-contact">
                <div className="aa-avatar" style={{ background: `hsl(${i * 47 + 200},60%,30%)` }}>
                  {c.name.charAt(0)}
                </div>
                <div>
                  <div className="aa-name">{c.name}</div>
                  <div className="aa-email">{c.email}</div>
                </div>
              </div>
              <span className="aa-tag" style={{ color: c.color, background: `${c.color}18` }}>{c.tag}</span>
            </div>
          ))}
        </div>
        <div aria-hidden className="aa-visual-fade" />
      </div>

      {/* Copy */}
      <div className="aa-copy">
        <span className="aa-copy-icon"><AudienceIcon /></span>
        <h3 className="aa-copy-title">Contact Management</h3>
        <p className="aa-copy-desc">Import your list in minutes, regardless the size of your audience. Get full visibility of each contact and their personal attributes.</p>
        <a href="#" className="aa-learn-more">Learn more →</a>
      </div>
    </div>
  );
}

function AnalyticsCard({ visible }) {
  return (
    <div className="aa-card">
      <div aria-hidden className="aa-card-shimmer" />
      <div aria-hidden className="aa-card-mask" />

      {/* Visual */}
      <div className="aa-visual">
        <div className="aa-chart-wrap">
          {/* Stats row */}
          <div className="aa-stats-row">
            {[
              { label: "Open Rate", value: "68.4%", delta: "+4.2%", up: true },
              { label: "Click Rate", value: "12.1%", delta: "+1.8%", up: true },
              { label: "Bounced", value: "0.3%", delta: "-0.1%", up: false },
            ].map((s) => (
              <div key={s.label} className="aa-stat-cell">
                <div className="aa-stat-label">{s.label}</div>
                <div className="aa-stat-value">{s.value}</div>
                <div className="aa-stat-delta" style={{ color: s.up ? "#4ade80" : "#f87171" }}>{s.delta}</div>
              </div>
            ))}
          </div>
          {/* Bar chart */}
          <div className="aa-bars">
            {BAR_DATA.map((h, i) => (
              <div
                key={i}
                className="aa-bar-col"
                style={{
                  height: visible ? `${h * 0.9}%` : "0%",
                  transition: `height 0.7s cubic-bezier(0.4,0,0.2,1) ${i * 0.05}s`,
                }}
              />
            ))}
          </div>
          {/* X-axis labels */}
          <div className="aa-bar-labels">
            {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
        <div aria-hidden className="aa-visual-fade" />
      </div>

      {/* Copy */}
      <div className="aa-copy">
        <span className="aa-copy-icon"><ChartLineIcon /></span>
        <h3 className="aa-copy-title">Broadcast Analytics</h3>
        <p className="aa-copy-desc">Unlock powerful insights and understand exactly how your audience is interacting with your broadcast emails.</p>
        <a href="#" className="aa-learn-more">Learn more →</a>
      </div>
    </div>
  );
}

export default function AudiencesAnalytics() {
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
    <section ref={ref} className="aa-section">
      <h2
        className="aa-title"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)", transition: "opacity 0.6s ease, transform 0.6s ease" }}
      >
        Go beyond editing
      </h2>
      <p
        className="aa-subtitle"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(16px)", transition: "opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s" }}
      >
        Group and control your contacts in a simple and intuitive way.{" "}
        <br className="aa-br" />
        Straightforward analytics and reporting tools that will help you send better emails.
      </p>

      <div
        className="aa-grid"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(24px)", transition: "opacity 0.65s ease 0.2s, transform 0.65s ease 0.2s" }}
      >
        <AudienceCard visible={visible} />
        <AnalyticsCard visible={visible} />
      </div>

      <style>{`
        .aa-section, .aa-section * { font-family: var(--font-sans, 'Inter', sans-serif); box-sizing: border-box; }
        .aa-section { max-width: 80rem; margin: 0 auto; padding: 5rem 1.5rem 4rem; }
        .aa-title { font-size: clamp(2.5rem, 5vw, 3.5rem); font-weight: 400; letter-spacing: -0.04em; line-height: 1.18; color: #fff; margin: 0 0 1rem; }
        .aa-subtitle { font-size: clamp(0.9375rem, 1.3vw, 1.0625rem); color: rgba(255,255,255,0.48); line-height: 1.65; margin: 0 0 3rem; max-width: 64ch; letter-spacing: -0.01em; }
        .aa-br { display: none; } @media (min-width: 640px) { .aa-br { display: block; } }
        .aa-grid { display: grid; grid-template-columns: 1fr; gap: 2rem; }
        @media (min-width: 1024px) { .aa-grid { grid-template-columns: 1fr 1fr; gap: 1.5rem; } }

        /* Card */
        .aa-card { position: relative; display: flex; flex-direction: column; border-radius: 1.5rem; border: 1px solid rgba(255,255,255,0.09); border-bottom: none; overflow: hidden; background: #050508; }
        .aa-card-shimmer { position: absolute; left: 50%; top: 0; transform: translateX(-50%) translateY(-50%); height: 1px; width: 180px; pointer-events: none; z-index: 10; background: linear-gradient(90deg, transparent 0%, rgba(200,200,200,0.55) 50%, transparent 100%); }
        .aa-card-mask { pointer-events: none; position: absolute; inset: -1px; z-index: 1; background: linear-gradient(to bottom, transparent 0%, transparent 48%, #050508 80%, #050508 100%); }

        /* Visual */
        .aa-visual { position: relative; height: 320px; overflow: hidden; flex-shrink: 0; }
        .aa-visual-fade { position: absolute; inset: 0; pointer-events: none; z-index: 2; background: linear-gradient(to bottom, transparent 0%, transparent 50%, rgba(5,5,8,0.92) 80%, rgb(5,5,8) 100%); }

        /* Table */
        .aa-table-wrap { padding: 2rem 1.5rem 0; }
        .aa-table-head { display: flex; justify-content: space-between; font-size: 0.6875rem; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.06em; padding-bottom: 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.06); margin-bottom: 0.375rem; }
        .aa-table-row { display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .aa-contact { display: flex; align-items: center; gap: 0.625rem; min-width: 0; }
        .aa-avatar { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.6875rem; font-weight: 600; color: rgba(255,255,255,0.8); flex-shrink: 0; }
        .aa-name { font-size: 0.8125rem; color: rgba(255,255,255,0.75); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px; }
        .aa-email { font-size: 0.6875rem; color: rgba(255,255,255,0.3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px; }
        .aa-tag { font-size: 0.6875rem; font-weight: 500; padding: 0.2rem 0.5rem; border-radius: 0.4rem; white-space: nowrap; flex-shrink: 0; }

        /* Chart */
        .aa-chart-wrap { padding: 1.5rem 1.5rem 0; display: flex; flex-direction: column; gap: 1rem; }
        .aa-stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
        .aa-stat-cell { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 0.625rem; padding: 0.625rem 0.75rem; }
        .aa-stat-label { font-size: 0.6875rem; color: rgba(255,255,255,0.3); margin-bottom: 0.25rem; }
        .aa-stat-value { font-size: 1.0625rem; font-weight: 600; color: #fff; letter-spacing: -0.03em; }
        .aa-stat-delta { font-size: 0.6875rem; font-weight: 500; margin-top: 0.125rem; }
        .aa-bars { display: flex; align-items: flex-end; gap: 4px; height: 100px; padding: 0 0.25rem; }
        .aa-bar-col { flex: 1; background: rgba(255,255,255,0.12); border-radius: 3px 3px 0 0; min-height: 4px; transition: height 0.7s cubic-bezier(0.4,0,0.2,1); }
        .aa-bar-labels { display: flex; gap: 4px; font-size: 0.5625rem; color: rgba(255,255,255,0.25); }
        .aa-bar-labels span { flex: 1; text-align: center; }

        /* Copy */
        .aa-copy { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 0.75rem; padding: 0 2rem 2.25rem; }
        .aa-copy-icon { color: rgba(255,255,255,0.7); margin-top: 0.25rem; }
        .aa-copy-title { font-size: 1.1875rem; font-weight: 600; letter-spacing: -0.025em; color: #fff; margin: 0; }
        .aa-copy-desc { font-size: 0.875rem; line-height: 1.65; color: rgba(255,255,255,0.45); margin: 0; max-width: 38ch; }
        .aa-learn-more { font-size: 0.875rem; font-weight: 500; color: rgba(255,255,255,0.7); text-decoration: none; display: inline-flex; width: fit-content; transition: color 0.18s; }
        .aa-learn-more:hover { color: #fff; }

        @media (max-width: 640px) { .aa-section { padding: 3rem 1rem 3rem; } .aa-copy { padding: 0 1.25rem 1.75rem; } }
      `}</style>
    </section>
  );
}
