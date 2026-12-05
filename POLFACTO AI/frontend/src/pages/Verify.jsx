import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { verify } from "../services/api.js";

export default function Verify() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!text.trim() && !url.trim()) return setErr("Please paste a claim or headline, or enter an article link.");
    if (url.trim() && !/^https?:\/\/\S+\.\S+/.test(url.trim())) return setErr("That link doesn't look right. It should start with http:// or https://");
    setLoading(true);
    try {
      const report = await verify(url.trim() ? { url: url.trim() } : { text: text.trim() });
      nav(`/report/${report.id}`, { state: { report } });
    } catch (ex) { setErr(ex.message); setLoading(false); }
  };

  return (
    <main className="container page">
      <h1>Verify a claim</h1>
      <p className="lead3">Paste a claim from a chatbot, a headline, or a news link. The tool looks for existing fact-checks and for clear evidence in Wikipedia.</p>
      <p className="notice"><b>Use it as a learning aid.</b> A result here is not official verification. Always confirm political information with an official source, using the <Link to="/five-steps">five steps</Link>.</p>
      <form className="card form" onSubmit={submit}>
        <label htmlFor="text">Claim, headline or news text</label>
        <textarea id="text" rows="6" value={text} onChange={(e) => setText(e.target.value)} disabled={loading || !!url.trim()} placeholder="e.g. Paste the sentence a chatbot gave you…" maxLength={10000} />
        <div className="or"><span>or</span></div>
        <label htmlFor="url">News article link</label>
        <input id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} disabled={loading} placeholder="https://example.com/news/article" />
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn primary big" disabled={loading}>{loading ? <><span className="spinner" /> Checking sources… this can take up to a minute</> : "Verify"}</button>
        <p className="privacy">Privacy: what you submit is sent to our server and to the fact-check, Wikipedia, web-search and AI services to be analysed. Please do not include personal details. Reports are saved against a random ID in your browser so you can see your history, and you can clear it at any time.</p>
      </form>
      <p className="muted"><Link to="/history">Your history</Link> · <Link to="/how-it-works">How this tool works</Link></p>
    </main>
  );
}
