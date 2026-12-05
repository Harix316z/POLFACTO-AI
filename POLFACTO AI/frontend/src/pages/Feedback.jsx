import { useState } from "react";
import { sendFeedback } from "../services/api.js";
import { FEEDBACK_QUESTIONS } from "../content.js";
import { SITE } from "../siteConfig.js";

export default function Feedback() {
  const [vals, setVals] = useState({});
  const [comment, setComment] = useState("");
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault(); setErr("");
    if (FEEDBACK_QUESTIONS.some(([k]) => !vals[k])) return setErr("Please answer all five rating questions.");
    setState("sending");
    try { await sendFeedback({ ...vals, comment: comment.trim() || null }); setState("done"); }
    catch (ex) { setErr(ex.message); setState("idle"); }
  };

  if (state === "done") return <main className="container page prose"><h1>Thank you</h1><p>Your feedback was saved. It helps improve this toolkit.</p></main>;

  return (
    <main className="container page">
      <h1>Feedback</h1>
      <p className="lead3">Tell us how useful and easy the website was. It takes about two minutes.</p>
      <p className="notice">This form is anonymous. We do not ask for your name, email or any personal details, so please do not write them in the comment box.</p>
      {SITE.feedbackFormUrl && <p><a className="btn ghost" href={SITE.feedbackFormUrl} target="_blank" rel="noopener noreferrer">Prefer a Google Form? Open it</a></p>}
      <form className="card" onSubmit={submit}>
        <p className="muted">1 = strongly disagree, 5 = strongly agree</p>
        {FEEDBACK_QUESTIONS.map(([k, q]) => (
          <fieldset key={k} className="q">
            <legend>{q}</legend>
            <div className="scale">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n}><input type="radio" name={k} checked={vals[k] === n} onChange={() => setVals({ ...vals, [k]: n })} /> {n}</label>
              ))}
            </div>
          </fieldset>
        ))}
        <label htmlFor="c">Suggestions or broken links (optional)</label>
        <textarea id="c" rows="4" maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} />
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn primary big" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send feedback"}</button>
      </form>
    </main>
  );
}
