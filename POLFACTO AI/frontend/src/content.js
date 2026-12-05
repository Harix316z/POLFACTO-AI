// All page text lives here so the researcher can edit it without touching page code.

export const FIVE_STEPS = [
  { title: "Identify the claim", icon: "🔎", text: "Find the exact statement, fact, statistic, law or event the chatbot gave you.",
    asks: ["Which sentence can actually be checked?", "Does it contain a number, date, name or law?", "Is it a fact, or only an opinion?"] },
  { title: "Check the source", icon: "📄", text: "Ask where the information came from. Look for official documents, credible reports or primary sources.",
    asks: ["Did the chatbot name a source, and does that source really exist?", "Who published it, and when?"] },
  { title: "Verify the evidence", icon: "⚖️", text: "Compare the chatbot's answer with an authentic source. Do not rely on the chatbot's own explanation.",
    asks: ["Open the official source yourself.", "Does it say the same thing, including numbers and dates?"] },
  { title: "Cross-check", icon: "🔁", text: "Confirm important claims through a second reliable source, especially for politics, elections, laws and public policy.",
    asks: ["Do two reliable sources agree?", "If they differ, which one is newer or more official?"] },
  { title: "Decide before sharing", icon: "✅", text: "Classify the information, then decide whether it is safe to share.",
    asks: ["Is it verified, partially verified, inaccurate, outdated or still uncertain?", "If it is uncertain, do not share it as fact."] },
];

export const CLASSIFICATIONS = [
  ["Verified", "An authentic source clearly agrees with the claim."],
  ["Partially verified", "Some of it is correct, but important details are missing or wrong."],
  ["Inaccurate", "An authentic source clearly says something different."],
  ["Outdated", "It was true earlier, but newer information exists."],
  ["Still uncertain", "You could not find a reliable source either way."],
];

export const AI_SECTIONS = [
  { title: "How students use chatbots", items: ["To get a quick explanation of a political idea or a part of the constitution.", "To summarise a long topic before reading the original.", "To get started on notes, questions or an outline."] },
  { title: "What chatbots do well", items: ["Explain difficult words in simple language.", "Give a fast overview so you know what to search for.", "Suggest questions you may not have thought of."] },
  { title: "Where chatbots fall short", items: ["Information may be out of date, especially about recent laws, elections and events.", "They can invent facts, numbers, quotes, or the names of reports and laws.", "Answers about Pakistan, Khyber Pakhtunkhwa or Haripur can be thin or mixed up with other countries.", "They often cannot show exactly where an answer came from.", "They can sound very sure even when they are wrong.", "The wording of your question can change the answer."] },
  { title: "Risks for political information", items: ["Sharing a wrong claim can spread misinformation to friends, family and social media.", "Relying on a chatbot for election, legal or policy decisions can lead to mistakes.", "A confident answer can stop you from checking an official source."] },
];

export const SOURCE_GROUPS = [
  { title: "Constitution and legal information", items: [
    { name: "Pakistan Code", url: "https://pakistancode.gov.pk/", kind: "Official", note: "Database of Pakistan's laws." },
    { name: "Supreme Court of Pakistan", url: "https://www.supremecourt.gov.pk/", kind: "Official", note: "Court judgments and legal information." } ] },
  { title: "Parliament and legislative proceedings", items: [
    { name: "National Assembly of Pakistan", url: "https://www.na.gov.pk/", kind: "Official", note: "Members, bills, debates and committees." },
    { name: "Senate of Pakistan", url: "https://senate.gov.pk/", kind: "Official", note: "Senate members, bills and proceedings." },
    { name: "Provincial Assembly of Khyber Pakhtunkhwa", url: "https://www.pakp.gov.pk/", kind: "Official", note: "Provincial legislation and proceedings." } ] },
  { title: "Election-related information", items: [
    { name: "Election Commission of Pakistan", url: "https://www.ecp.gov.pk/", kind: "Official", note: "Election schedules, results, voter information and reports." } ] },
  { title: "Government policies and official notifications", items: [
    { name: "Government of Pakistan", url: "https://www.pakistan.gov.pk/", kind: "Official", note: "National portal linking federal ministries and departments." },
    { name: "Government of Khyber Pakhtunkhwa", url: "https://kp.gov.pk/", kind: "Official", note: "Provincial portal with departments, acts, rules and notices." } ] },
  { title: "Statistical and demographic information", items: [
    { name: "Pakistan Bureau of Statistics", url: "https://www.pbs.gov.pk/", kind: "Official", note: "National statistics, census and survey data." },
    { name: "State Bank of Pakistan", url: "https://www.sbp.org.pk/", kind: "Official", note: "Economic and financial data." } ] },
  { title: "Political and governance research", items: [
    { name: "PILDAT", url: "https://pildat.org/", kind: "Independent organisation", note: "Research on legislatures, democracy and governance." },
    { name: "FAFEN", url: "https://fafen.org/", kind: "Independent organisation", note: "Election and parliament observation reports." } ] },
  { title: "Credible news and fact-checking resources", items: [
    { name: "Geo News", url: "https://www.geo.tv/", kind: "News organisation", note: "Includes a fact-check section." },
    { name: "Dawn", url: "https://www.dawn.com/", kind: "News organisation", note: "National newspaper." },
    { name: "AFP Fact Check", url: "https://factcheck.afp.com/", kind: "Fact-checker", note: "International fact-checking." },
    { name: "Reuters Fact Check", url: "https://www.reuters.com/fact-check/", kind: "Fact-checker", note: "International fact-checking." },
    { name: "Google Fact Check Explorer", url: "https://toolbox.google.com/factcheck/explorer", kind: "Search tool", note: "Search published fact-checks from many organisations." } ] },
];

export const PRACTICE = {
  spot: { intro: "Below is an example answer written for practice. It is not a real chatbot answer. Decide what kind of statement each sentence is.",
    options: ["Checkable claim", "Too vague", "Opinion"],
    items: [
      { text: "Parliament passed the Example Bill last month.", answer: "Checkable claim", why: "It names an event and a time. You can check the bill and the date on the official parliament website." },
      { text: "The vote was very close.", answer: "Too vague", why: "\"Very close\" is not a number. Look for the exact vote count in the official record." },
      { text: "Experts say the bill is good for everyone.", answer: "Opinion", why: "This is a judgement from unnamed \"experts\". Ask who they are and what evidence they gave." },
      { text: "It becomes law after the President gives assent.", answer: "Checkable claim", why: "It describes a legal process. Check the Constitution or the official law database." } ] },
  source: [
    { q: "A chatbot gives the text of a law. Where should you check the exact wording?",
      options: ["A social media post", "The official law database or Parliament's website", "Another chatbot"], answer: 1, why: "Only the official text shows the exact, current wording." },
    { q: "A chatbot says how many voters are registered in a district. Where should you check?",
      options: ["The Election Commission of Pakistan website", "A discussion forum", "A message from a friend"], answer: 0, why: "The Election Commission publishes official voter information." },
    { q: "A chatbot quotes population figures. Where should you check?",
      options: ["A random blog", "A meme", "The Pakistan Bureau of Statistics"], answer: 2, why: "The Bureau of Statistics is the official source for national statistics." } ],
  classify: [
    { text: "The chatbot's statement matches the official source exactly.", answer: "Verified" },
    { text: "The chatbot's statement is true but leaves out an important condition given in the official source.", answer: "Partially verified" },
    { text: "The official source clearly says something different from the chatbot.", answer: "Inaccurate" },
    { text: "The chatbot gives a figure from an earlier year, and the official source now shows a newer figure.", answer: "Outdated" },
    { text: "You could not find an official source either way.", answer: "Still uncertain" } ],
};

export const FEEDBACK_QUESTIONS = [
  ["navigation", "It was easy to find my way around the website."],
  ["clarity", "The information was clear and easy to understand."],
  ["steps", "The five-step verification guide was useful."],
  ["sources", "It was easy to find the official sources."],
  ["confidence", "I feel able to use this toolkit to check a chatbot's answer."],
];
