import { Link } from "react-router-dom";
import { SITE } from "../siteConfig.js";
import { FIVE_STEPS } from "../content.js";

const parts = [
  ["/ai-and-politics", "AI and Political Information", "What chatbots do well, where they fall short, and the risks."],
  ["/sources", "Official Source Directory", "Where to check laws, parliament, elections and statistics."],
  ["/practice", "Practice and Learning", "Short exercises to build the verification habit."],
  ["/toolkit", "Downloadable Toolkit", "A booklet, a checklist and a worksheet in PDF."],
];

export default function Home() {
  return (
    <main>
      <section className="hero-wrap">
        <div className="container wide hero2">
          <h1>{SITE.name}</h1>
          <p className="tag">{SITE.tagline}</p>
          <p className="subtitle">{SITE.subtitle}</p>
          <p className="lead2">AI chatbots can explain politics in seconds, but they can also be wrong, outdated or one-sided. This toolkit helps BS students in Haripur check what a chatbot says against authentic sources before they trust it or share it.</p>
          <div className="ctas">
            <Link to="/verify" className="btn primary">Verify a claim</Link>
            <Link to="/five-steps" className="btn ghost">Learn the five steps</Link>
          </div>
          <p className="note">The verification tool is a learning aid. Its result is a starting point, not an official decision.</p>
        </div>
      </section>

      <section className="container wide band">
        <h2>Five steps to check any claim</h2>
        <ol className="flow">
          {FIVE_STEPS.map((s, i) => (
            <li key={s.title}><span className="num">{i + 1}</span><b>{s.title}</b><span>{s.text}</span></li>
          ))}
        </ol>
        <p><Link to="/five-steps">See the full guide and checklist</Link></p>
      </section>

      <section className="container wide band">
        <h2>What you will find here</h2>
        <ul className="parts">
          {parts.map(([to, t, d]) => <li key={to}><Link to={to}><b>{t}</b><span>{d}</span></Link></li>)}
        </ul>
      </section>
    </main>
  );
}
