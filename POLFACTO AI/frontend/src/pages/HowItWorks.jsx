const steps = [
  ["Google Fact Check", "Searches reviews already published by fact-checking organisations. Only close matches count toward the verdict."],
  ["Writing-style model", "A local machine-learning model trained on a public dataset looks at how the text is written. It is a weak hint and never decides the verdict alone."],
  ["AI evidence check", "The tool collects short passages from a web search and from Wikipedia. An AI (Gemini or Grok) may only compare your claim with those passages and must copy an exact quote, which our server verifies. A web source only counts if at least two different websites agree. The AI's summary is never proof, so read the articles."],
];
export default function HowItWorks() {
  return (
    <main className="container page prose">
      <h1>How the verification tool works</h1>
      <p>Each engine runs independently. If one fails, the others still report. <b>Any one</b> proper source is enough to verify or refute a claim; if sources disagree, the result is Unverified.</p>
      <ol className="steps">{steps.map(([t, d]) => <li key={t}><b>{t}</b><p>{d}</p></li>)}</ol>
      <h3>The four results</h3>
      <p><b className="t green">Authentic</b> – credible fact-checks support it. <b className="t red">Fake</b> – fact-checkers contradict it. <b className="t orange">Misleading</b> – partly true, context missing. <b className="t amber">Unverified</b> – not enough reliable evidence.</p>
    </main>
  );
}
