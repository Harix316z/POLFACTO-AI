import { Link } from "react-router-dom";
import { AI_SECTIONS } from "../content.js";

export default function AIPolitics() {
  return (
    <main className="container page prose">
      <h1>AI and Political Information</h1>
      <p className="lead3">Use a chatbot to understand a topic. Use authentic sources to confirm the facts.</p>
      {AI_SECTIONS.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>
      ))}
      <p className="notice">Next: learn the <Link to="/five-steps">five-step verification method</Link>.</p>
    </main>
  );
}
