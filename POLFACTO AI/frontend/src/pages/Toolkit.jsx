const FILES = [
  ["PolFacto-Toolkit-Booklet.pdf", "Toolkit booklet", "3 pages", "Why chatbots can be wrong, the five steps, how to classify what you find, and where to check."],
  ["PolFacto-Verification-Checklist.pdf", "Verification checklist", "1 page", "A tick-box list to use every time a chatbot gives you political information."],
  ["PolFacto-Student-Worksheet.pdf", "Student verification worksheet", "2 pages", "Write down a claim, record the steps you took, and decide before sharing."],
];

export default function Toolkit() {
  return (
    <main className="container page">
      <h1>Downloadable Toolkit</h1>
      <p className="lead3">Free PDF resources for study groups and classrooms. You may print and share them.</p>
      <ul className="files">
        {FILES.map(([f, t, p, d]) => (
          <li key={f} className="card">
            <div><h2>{t}</h2><p>{d}</p><p className="muted">PDF · {p}</p></div>
            <a className="btn primary" href={`/downloads/${f}`} download>Download</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
