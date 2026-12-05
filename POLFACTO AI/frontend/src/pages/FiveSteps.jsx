import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { FIVE_STEPS, CLASSIFICATIONS } from "../content.js";

export default function FiveSteps() {
  const [done, setDone] = useState({});
  const toggle = (k) => setDone((d) => ({ ...d, [k]: !d[k] }));
  const total = FIVE_STEPS.reduce((n, s) => n + s.asks.length, 0);
  const count = Object.values(done).filter(Boolean).length;
  return (
    <main className="container page">
      <h1>Five-Step Verification Guide</h1>
      <p className="lead3">Follow these steps every time a chatbot gives you a political claim, a statistic, a law or an event.</p>

      <ol className="stepslist">
        {FIVE_STEPS.map((s, i) => (
          <li key={s.title} className="stepcard">
            <span className="num big">{i + 1}</span>
            <div>
              <h2><span aria-hidden="true">{s.icon}</span> {s.title}</h2>
              <p>{s.text}</p>
              <ul className="checks">
                {s.asks.map((a, j) => {
                  const k = `${i}-${j}`;
                  return <li key={k}><label><input type="checkbox" checked={!!done[k]} onChange={() => toggle(k)} /> {a}</label></li>;
                })}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <p className="muted" aria-live="polite">{count} of {total} questions ticked. {count > 0 && <button className="linkbtn" onClick={() => setDone({})}>Clear</button>}</p>

      <section className="prose">
        <h2>How to classify what you found</h2>
        <dl className="facts">
          {CLASSIFICATIONS.map(([t, d]) => <Fragment key={t}><dt>{t}</dt><dd>{d}</dd></Fragment>)}
        </dl>
        <p className="notice">Want a printable version? Open the <Link to="/toolkit">Toolkit</Link> for the checklist and worksheet, or <Link to="/practice">practise</Link> with short exercises.</p>
      </section>
    </main>
  );
}
