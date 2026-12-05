import { SITE } from "../siteConfig.js";

export default function About() {
  return (
    <main className="container page prose">
      <h1>About the Project</h1>
      <p className="lead3">{SITE.name} is an educational capstone project that supports research on how BS students use AI chatbots for political information.</p>
      <h2>Background</h2>
      <p>Many students now ask chatbots about politics, the constitution, elections and public policy. Chatbots are quick and easy to use, but their answers are not always accurate or up to date. This project asks how students use chatbots, how much they trust them, and how they check what they read.</p>
      <h2>Purpose</h2>
      <p>The website gives students a practical way to verify political information from AI chatbots. It explains what chatbots can and cannot do, teaches a five-step method, and points to authentic sources.</p>
      <p>It is not a replacement for chatbots and it is not a political news portal.</p>
      <h2>Who it is for</h2>
      <ul>
        <li>BS students in colleges and universities of District Haripur.</li>
        <li>Political Science students, teachers and academic supervisors.</li>
        <li>Anyone interested in Pakistan's political system, governance and current affairs.</li>
      </ul>
      <h2>Research findings</h2>
      <p>Findings will be added here after the research data has been collected and analysed. Until then, this website uses the research aims and existing literature to guide its content.</p>
      <h2>Project and researcher</h2>
      <dl className="facts">
        <dt>Researcher</dt><dd>{SITE.researcher}</dd>
        <dt>Supervisor</dt><dd>{SITE.supervisor}</dd>
        <dt>Department</dt><dd>{SITE.department}</dd>
        <dt>Institution</dt><dd>{SITE.institution}</dd>
      </dl>
    </main>
  );
}
