import { SOURCE_GROUPS } from "../content.js";

export default function Sources() {
  return (
    <main className="container page">
      <h1>Official Source Directory</h1>
      <p className="lead3">Open these websites yourself to confirm what a chatbot told you. Each link goes to the organisation's own website.</p>
      <p className="notice">Websites can change. If a link does not work, please tell us on the Feedback page. Government sources are marked “Official”. The others are independent organisations, news outlets or fact-checkers.</p>
      {SOURCE_GROUPS.map((g) => (
        <section key={g.title} className="srcgroup">
          <h2>{g.title}</h2>
          <ul className="srclist">
            {g.items.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer"><b>{s.name}</b></a>
                <span className={`chip ${s.kind === "Official" ? "official" : ""}`}>{s.kind}</span>
                <span className="muted">{s.note}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
