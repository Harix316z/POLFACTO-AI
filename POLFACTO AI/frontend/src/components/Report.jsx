import { useState } from "react";
import { Link } from "react-router-dom";
import { VERDICTS } from "./verdict.js";

const ENGINE_NAMES = { google_factcheck: "Google Fact Check", evidence_ai: "Wikipedia + Gemini evidence check", ml: "Local writing-style model" };
const STATUS = { ok: "Worked", no_match: "No match", skipped: "Skipped", unavailable: "Unavailable", not_configured: "Not configured", not_implemented: "Not enabled yet" };

function FactCheck({ f }) {
  if (f.kind === "evidence") return (
    <li className="item">
      <p className="meta"><b>{f.source}</b> · <span className="chip">{f.label === "SUPPORTED" ? "Supports the claim" : "Contradicts the claim"}</span></p>
      {f.quote && <p className="claim">“{f.quote}”</p>}
      {f.reason && <p className="meta">{f.reason}</p>}
      {f.url && <a href={f.url} target="_blank" rel="noopener noreferrer">Read “{f.title}” on Wikipedia ↗</a>}
      {f.articles?.length > 0 && <p className="meta">Sources: {f.articles.map((a, i) => <span key={i}>{i > 0 && ", "}<a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a></span>)}</p>}
    </li>
  );
  return (
    <li className="item">
      <p className="claim">“{f.claim}”</p>
      <p className="meta"><b>{f.publisher || "Unknown publisher"}</b> rated it <span className="chip">{f.rating || "no rating"}</span>{f.date && <> · {f.date}</>}</p>
      {f.url && <a href={f.url} target="_blank" rel="noopener noreferrer">Read the fact-check ↗</a>}
    </li>
  );
}

export default function Report({ r }) {
  const [copied, setCopied] = useState(false);
  const v = VERDICTS[r.verdict];

  const copy = async () => {
    const lines = [`PolFacto.ai report: ${v.label}`, r.headline, "", r.summary, ...r.reasons.map((x) => `- ${x}`), "",
      ...r.fact_checks.map((f) => `${f.publisher}: ${f.rating} - ${f.url}`)];
    try { await navigator.clipboard.writeText(lines.join("\n")); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { alert("Could not copy automatically."); }
  };

  return (
    <article className="report">
      <div className={`verdict ${v.color}`}>
        <span className="vicon">{v.icon}</span>
        <div><small>Verification result</small><h2>{v.label}</h2></div>
        <button className="btn ghost" onClick={copy}>{copied ? "Copied ✓" : "Copy report"}</button>
      </div>

      <p className="notice">This is an automated learning aid, not official verification. Confirm important claims with an <Link to="/sources">official source</Link> using the <Link to="/five-steps">five steps</Link>.</p>

      <section className="card">
        <h3>What was checked</h3>
        <p className="headline">{r.headline}</p>
        {r.source_url && <a href={r.source_url} target="_blank" rel="noopener noreferrer">Open original article ↗</a>}
        <h3>In simple words</h3>
        <p>{r.summary}</p>
        {r.reasons.length > 0 && <ul className="reasons">{r.reasons.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      </section>

      <div className="two">
        <section className="card">
          <h3>Supporting evidence</h3>
          {r.supporting.length ? <ul className="list">{r.supporting.map((f, i) => <FactCheck key={i} f={f} />)}</ul> : <p className="muted">No supporting fact-checks found.</p>}
        </section>
        <section className="card">
          <h3>Contradicting evidence</h3>
          {r.contradicting.length ? <ul className="list">{r.contradicting.map((f, i) => <FactCheck key={i} f={f} />)}</ul> : <p className="muted">No contradicting fact-checks found.</p>}
        </section>
      </div>

      {r.other_fact_checks.length > 0 && (
        <section className="card"><h3>Loosely related fact-checks</h3><p className="muted">These cover a similar topic but do not closely match your claim, so they were not used for the verdict.</p>
          <ul className="list">{r.other_fact_checks.map((f, i) => <FactCheck key={i} f={f} />)}</ul></section>
      )}


      {r.engines.evidence_ai?.articles?.length > 0 && (
        <section className="card">
          <h3>Articles found by Gemini web search</h3>
          <p className="muted">Gemini searched the web for your text. Read these articles yourself. The AI’s summary is not proof.</p>
          <ul className="list">{r.engines.evidence_ai.articles.map((a, i) => (
            <li className="item" key={i}><a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a></li>))}</ul>
        </section>
      )}

      <section className="card">
        <h3>How each engine did</h3>
        <ul className="engines">
          {Object.entries(r.engines).filter(([k]) => ENGINE_NAMES[k]).map(([k, e]) => (
            <li key={k}><div><b>{ENGINE_NAMES[k] || k}</b><span className={`pill ${e.status}`}>{STATUS[e.status] || e.status}</span></div>
              <p className="muted">{e.detail}</p>
              {k === "ml" && e.status === "ok" && <p className="muted">Model said “{e.label}” (raw score {e.model_score}; accuracy on its own test set: {e.held_out_accuracy}). That accuracy does not apply to news about new events.</p>}
            </li>))}
        </ul>
        {r.unavailable_services.length > 0 && <p className="warn">Some services were unavailable, so this result may be less complete.</p>}
      </section>
    </article>
  );
}
