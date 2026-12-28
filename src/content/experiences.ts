import { shortNotes } from "./notes";

export type Experience = {
  id: string;
  title: string;
  company: string;
  companyUrl?: string;
  location?: string;
  terms: string;
  period: string;
  summary: string;
  recordLine?: string;
  recordNote?: string;
  highlights: string[];
  techStack: string[];
};

export const experiences: Experience[] = [
  {
    id: "1",
    title: "Full-Stack & AI Developer",
    company: "SEQUESTO BV",
    companyUrl: "https://sequesto.com",
    location: "Melsele, Belgium",
    terms: "Remote contract",
    period: "Oct 2024 – Nov 2026",
    summary: "An agentic platform for bid and tender work.",
    recordLine:
      "Designed, built and owned James, the AI agent at the core of an agentic platform for bid and tender work.",
    highlights: [
      "Designed, built and owned James, the customer-facing AI agent at the core of the product, used across 50+ customer companies, from planning and architecture to code review.",
      "Gave the agent long-term memory and automatic context compaction, so it keeps each company's context across bids and works through long tender packs.",
      "Built retrieval over each customer's own past bids, policies and CVs, with file previews and clickable citations in the chat so people can check every source.",
      "Delivered agentic DOCX and PPTX generation in about 8 weeks, with quality standards and automated evals set with the CTO, and took document editing from unpredictable to near-100% reliable.",
      "Brought the agent into Slack and Microsoft Teams, and onto EU-hosted models for customers who need EU data residency.",
      "Led feature planning and code review once a second AI developer joined.",
    ],
    techStack: [
      "TypeScript",
      "Python",
      "React",
      "Bun",
      "Node.js",
      "PostgreSQL",
      "RAG",
    ],
  },
  {
    id: "2",
    title: "Senior Software Engineer, part-time",
    company: "Inkphase",
    terms: "Remote contract",
    period: "May 2026 – Jun 2026",
    summary:
      "Brought in to get a news portal ready for launch: cut AI assessment costs from cents to fractions of a cent, fixed backend caching, set up Docker, and helped shape its architecture, AI agent and releases.",
    highlights: [],
    techStack: ["Docker"],
  },
  {
    id: "3",
    title: "Full-Stack & AI Developer",
    company: "Tambi",
    companyUrl: "https://www.linkedin.com/company/tambiai/",
    location: "New York, USA",
    terms: "Remote contract",
    period: "Aug 2024 – Oct 2024",
    summary:
      "Customer-support automation with LLM agents and live human handover.",
    recordLine:
      "Customer-support automation with LLM agents and live human handover: cut the agent's prompt tokens by half, built a chat-insights pipeline and an embeddable chat widget.",
    highlights: [
      "Cut the agent's prompt tokens by half.",
      "Built a chat-insights pipeline that classifies customer conversations with an LLM and shows the results as dashboard graphs.",
      "Built the embeddable chat widget from scratch, so customers could add the bot to their own websites on desktop and mobile.",
    ],
    techStack: [
      "Python",
      "FastAPI",
      "TypeScript",
      "Next.js",
      "React Native",
      "PostgreSQL",
    ],
  },
  {
    id: "4",
    title: "Co-Founder & Lead Full-Stack Developer",
    company: "HelloScribe AI",
    companyUrl: "https://helloscribe.ai",
    location: "Florida, USA",
    terms: "Remote, co-founder from Feb 2024",
    period: "Nov 2022 – Jun 2024",
    summary:
      "AI writing and research product, a thinking partner for writers and researchers.",
    recordNote: shortNotes.learnedVue,
    highlights: [
      "Built a multi-step reasoning agent on GPT-4 and Gemini, writing my own tool calling for GPT-3.5 before native tool calling existed.",
      "Added deep research, sub-agents and research-based planning, and a document editor where the user and the agent edit the same document.",
      "Read customer feedback and chat logs to find where the agent failed, then fixed the prompts and the harness.",
      "Led a team of four developers through the v2 rebuild and migrated every user's data with nothing lost.",
      "Made the backend hold 5,000+ concurrent users in load tests, and cut the web app's memory use from 2 GB to 300 MB.",
      "As co-founder, shaped pricing and product direction.",
    ],
    techStack: [
      "Python",
      "FastAPI",
      "Vue",
      "Node.js",
      "MongoDB",
      "PostgreSQL",
      "Redis",
    ],
  },
  {
    id: "5",
    title: "Full-Stack Developer & Project Lead",
    company: "X-Booker",
    companyUrl: "https://x-booker.co.uk",
    location: "UK",
    terms: "Remote contract",
    period: "Apr 2022 – Feb 2024",
    summary: "A lead, booking and project-management SaaS for surveyors.",
    highlights: [
      "The only engineer, working directly with the founder until a junior developer joined near the end; designed and built about 90% of the product.",
      "Automated lead intake so every new lead became a kanban card and a calendar event, was placed on a map, and notified the right team.",
      "Added an AI assistant that manages tasks, calendar, email, lead status and reports.",
      "Set up deployment to Kubernetes on Google Cloud.",
      "Onboarded and mentored the junior developer.",
    ],
    techStack: [
      "TypeScript",
      "Node.js",
      "Python",
      "Next.js",
      "PostgreSQL",
      "Redis",
      "Kubernetes",
      "GCP",
    ],
  },
  {
    id: "6",
    title: "Full-Stack Developer",
    company: "Freelance",
    terms: "Self-employed",
    period: "Apr 2021 – May 2023",
    summary:
      "Platforms for a courier startup, weather data, medical professionals and a boutique hotel.",
    highlights: [],
    techStack: [
      "TypeScript",
      "Python",
      "Node.js",
      "React",
      "Vue",
      "PostgreSQL",
      "MongoDB",
    ],
  },
];

export function periodRange(exp: Experience): string {
  return exp.period.replace(" – ", " to ");
}

export function periodYears(exp: Experience): string {
  return periodRange(exp).replace(/[A-Z][a-z]{2} /g, "");
}

export function experienceFileName(exp: Experience): string {
  return `${exp.title} @ ${exp.company}`;
}

export function experienceToMarkdown(exp: Experience): string {
  const place = [exp.company, exp.location].filter(Boolean).join(", ");
  const lines = [
    `**${exp.title}**  `,
    `${place} -- ${exp.terms} -- ${exp.period}`,
    "",
  ];
  lines.push(`*${exp.summary}*`, "");
  lines.push(...exp.highlights.map((h) => `- ${h}`), "", "");
  return lines.join("\n");
}
