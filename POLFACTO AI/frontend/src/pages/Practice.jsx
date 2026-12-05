import { useState } from "react";
import { Link } from "react-router-dom";
import { PRACTICE, CLASSIFICATIONS } from "../content.js";

const Result = ({ ok, why }) => <p className={ok ? "right" : "wrong"} role="status">{ok ? "Correct. " : "Not quite. "}{why}</p>;

function Spot() {
  const [pick, setPick] = useState({}); const [shown, setShown] = useState(false);
  return (
    <section className="card">
      <h2>Exercise 1: Find the claims</h2>
      <p>{PRACTICE.spot.intro}</p>
      {PRACTICE.spot.items.map((it, i) => (
        <div key={i} className="q">
          <p className="claim">“{it.text}”</p>
          <select aria-label={`Type of statement ${i + 1}`} value={pick[i] || ""} onChange={(e) => setPick({ ...pick, [i]: e.target.value })}>
            <option value="">Choose…</option>
            {PRACTICE.spot.options.map((o) => <option key={o}>{o}</option>)}
          </select>
          {shown && pick[i] && <Result ok={pick[i] === it.answer} why={`${it.answer}. ${it.why}`} />}
        </div>
      ))}
      <button className="btn ghost" onClick={() => setShown(true)}>Check my answers</button>
    </section>
  );
}

function Source() {
  const [pick, setPick] = useState({});
  return (
    <section className="card">
      <h2>Exercise 2: Choose the best place to check</h2>
      {PRACTICE.source.map((q, i) => (
        <fieldset key={i} className="q">
          <legend>{q.q}</legend>
          {q.options.map((o, j) => (
            <label key={j} className="opt"><input type="radio" name={`s${i}`} checked={pick[i] === j} onChange={() => setPick({ ...pick, [i]: j })} /> {o}</label>
          ))}
          {pick[i] !== undefined && <Result ok={pick[i] === q.answer} why={q.why} />}
        </fieldset>
      ))}
    </section>
  );
}

function Classify() {
  const [pick, setPick] = useState({}); const [shown, setShown] = useState(false);
  return (
    <section className="card">
      <h2>Exercise 3: Classify the result</h2>
      <p>For each situation, choose how you would classify the chatbot's information.</p>
      {PRACTICE.classify.map((it, i) => (
        <div key={i} className="q">
          <p>{it.text}</p>
          <select aria-label={`Classification ${i + 1}`} value={pick[i] || ""} onChange={(e) => setPick({ ...pick, [i]: e.target.value })}>
            <option value="">Choose…</option>
            {CLASSIFICATIONS.map(([t]) => <option key={t}>{t}</option>)}
          </select>
          {shown && pick[i] && <Result ok={pick[i] === it.answer} why={`The answer is “${it.answer}”.`} />}
        </div>
      ))}
      <button className="btn ghost" onClick={() => setShown(true)}>Check my answers</button>
    </section>
  );
}

export default function Practice() {
  return (
    <main className="container page">
      <h1>Practice and Learning</h1>
      <p className="lead3">Short exercises to build the habit of checking. The practice texts are written for learning. They are not real news or real chatbot answers.</p>
      <Spot /><Source /><Classify />
      <section className="card">
        <h2>Exercise 4: Try it with a real chatbot answer</h2>
        <ol>
          <li>Ask a chatbot a question about politics or the constitution.</li>
          <li>Copy one claim from its answer onto the <Link to="/toolkit">student worksheet</Link>.</li>
          <li>Follow the <Link to="/five-steps">five steps</Link> and use the <Link to="/sources">official sources</Link>.</li>
          <li>Optional: paste the claim into the <Link to="/verify">verification tool</Link> and compare its result with what you found yourself.</li>
        </ol>
      </section>
    </main>
  );
}
