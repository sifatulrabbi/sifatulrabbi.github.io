import { experiences, periodRange, type Experience } from "./experiences";
import { postPath, posts, type Post } from "./posts";
import { evrard, paul, quoteOnFile, type QuoteOnFile } from "./references";
import { stories, type Story } from "./stories";

export type SectionId =
  | "subject"
  | "about"
  | "references"
  | "cases"
  | "record"
  | "exhibits"
  | "skills"
  | "now"
  | "contact";

export type Section = {
  id: SectionId;
  divider: SectionId;
  label?: string;
  title?: string;
};

export type RecordEntry = {
  org: string;
  dates: string;
  role: string;
  line: string;
  cases?: Story[];
  quote?: QuoteOnFile;
  note?: string;
};

export type Exhibit = {
  id: string;
  figure: string;
  unit?: string;
  figureTo?: string;
  caption: string;
};

export type SideProject = {
  title: string;
  text: string;
  url?: string;
};

export const dividers: { id: SectionId; label: string }[] = [
  { id: "subject", label: "Subject" },
  { id: "references", label: "References" },
  { id: "cases", label: "Cases" },
  { id: "record", label: "Record" },
  { id: "exhibits", label: "Exhibits" },
  { id: "now", label: "Now" },
  { id: "contact", label: "Contact" },
];

export const sections: Section[] = [
  { id: "subject", divider: "subject" },
  {
    id: "about",
    divider: "subject",
    label: "Statement",
    title: "In his own words.",
  },
  {
    id: "references",
    divider: "references",
    label: "References on file",
    title: "Two founders put it in writing.",
  },
  {
    id: "cases",
    divider: "cases",
    label: "Cases",
    title: "Four things he built.",
  },
  {
    id: "record",
    divider: "record",
    label: "Record",
    title: "Where he has worked.",
  },
  {
    id: "exhibits",
    divider: "exhibits",
    label: "Exhibits",
    title: "The numbers, tagged and bagged.",
  },
  {
    id: "skills",
    divider: "exhibits",
    label: "Skills inventory",
    title: "What he works with.",
  },
  {
    id: "now",
    divider: "now",
    label: "Now",
    title: "What he builds now.",
  },
  { id: "contact", divider: "contact" },
];

export const featuredReference = quoteOnFile(
  evrard,
  "Sifatul joined us",
  "he soon became one of the people I relied on.",
);

export const recordQuotes: QuoteOnFile[] = [
  quoteOnFile(evrard, "I would bring him a product need"),
  quoteOnFile(paul, "He was a proactive problem-solver"),
];

function upperFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function toRecordEntry(exp: Experience): RecordEntry {
  const where = [exp.location, lowerFirst(exp.terms)]
    .filter(Boolean)
    .join(", ");
  const cases = stories.filter((s) => s.experience === exp);
  const quote = recordQuotes.find((q) => q.reference.company === exp.company);
  return {
    org: exp.company,
    dates: periodRange(exp),
    role: `${exp.title}. ${upperFirst(where)}.`,
    line: exp.recordLine ?? exp.summary,
    ...(cases.length > 0 && { cases }),
    ...(quote && { quote }),
    ...(exp.recordNote && { note: exp.recordNote }),
  };
}

export const record: RecordEntry[] = experiences.map(toRecordEntry);

export const exhibits: Exhibit[] = [
  {
    id: "A",
    figure: "50+",
    caption:
      "customer companies using the agent he designed and built at Sequesto",
  },
  {
    id: "B",
    figure: "50–70%",
    caption:
      "proposal time and cost savings reported by Barona, a Sequesto customer",
  },
  {
    id: "C",
    figure: "~8",
    unit: "wk",
    caption: "for agentic DOCX and PPTX generation: about 3 weeks, then 5",
  },
  {
    id: "D",
    figure: "~100%",
    caption: "reliable document editing, up from unpredictable",
  },
  {
    id: "E",
    figure: "½",
    caption: "the prompt tokens: he cut the agent's prompts by half at Tambi",
  },
  {
    id: "F",
    figure: "2 GB",
    figureTo: "300 MB",
    caption: "frontend memory at HelloScribe",
  },
  {
    id: "G",
    figure: "5,000+",
    caption: "concurrent users held in HelloScribe load tests",
  },
  {
    id: "H",
    figure: "0",
    caption: "data lost when he migrated every HelloScribe user's data",
  },
  {
    id: "I",
    figure: "~90%",
    caption: "of the X-Booker SaaS built himself",
  },
];

export const sideProjects: SideProject[] = [
  {
    title: "iOS Super App",
    text: "An iOS app with a terminal and a web browser that routes its traffic through a WireGuard VPN, backed by a Go API. In progress.",
    url: "https://github.com/sifatulrabbi/ios-super-app",
  },
  {
    title: "myrunner",
    text: "A Go service that runs each GitHub Actions job in a fresh virtual machine on his Mac. In progress.",
    url: "https://github.com/sifatulrabbi/myrunner",
  },
  {
    title: "This site",
    text: "Self-hosted on his own Mac behind a Cloudflare Tunnel.",
  },
  {
    title: "Git-backed blog",
    text: "A blog in Go that uses a GitHub repository as its CMS and file store, with an in-memory cache.",
  },
  {
    title: "Directory watcher CLI",
    text: "A Go tool that watches a directory and runs a command on change, or serves it over HTTP.",
  },
];

export function postsUp(newestFirst: readonly Post[]) {
  const [latest] = newestFirst;
  return {
    status:
      newestFirst.length === 1
        ? "First post is up"
        : `${newestFirst.length} posts are up`,
    latest: { title: latest.title, path: postPath(latest) },
  };
}

export const fieldNotes = {
  title: "Field notes",
  about: "Sifatul Rabbi writes down what he learns while building.",
  ...postsUp(posts),
  lede: "More posts are on the way. Likely next topics:",
  topics: [
    "Setting up self-hosted CI in an evening",
    "Building an iOS terminal-and-browser app with AI tools",
    "Lessons on agent memory, evals, and making document editing reliable",
  ],
  note: "More are coming.",
  contact: "Questions, or something I got wrong? Write to me.",
  notOnFile: {
    title: "Not on file",
    text: "No field note is filed at this address. Check it for a typo, or pick one from the list.",
    back: "See all field notes",
  },
};

export const routingSlip = {
  title: "Routing slip",
  lede: "Done reviewing? Send the file back to the subject.",
};

export const resumeRequest = {
  label: "Request resume",
  subject: "Resume request",
};
