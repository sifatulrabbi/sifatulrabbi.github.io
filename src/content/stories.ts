import {
  experiences,
  periodRange,
  periodYears,
  type Experience,
} from "./experiences";
import { shortNotes } from "./notes";
import { evrard, paul, quoteOnFile, type QuoteOnFile } from "./references";

export type Story = {
  id: "a" | "b" | "c" | "d";
  label: string;
  title: string;
  experience: Experience;
  situation: string;
  whatHeDid: string[];
  whyItMattered: string;
  emphasis?: string;
  link?: { text: string; url: string };
  pullQuote?: QuoteOnFile;
  note?: string;
};

function experienceAt(company: string): Experience {
  const found = experiences.find((e) => e.company === company);
  if (!found) throw new Error(`No experience at ${company}`);
  return found;
}

export const stories: Story[] = [
  {
    id: "a",
    label: "Case A",
    title: "An agent that fills in the buyer's own documents",
    experience: experienceAt("SEQUESTO BV"),
    situation:
      "Sequesto's customers answer bids and tenders, and buyers want the answers in their own Word and PowerPoint templates. The agent had to produce and edit those files itself.",
    whatHeDid: [
      "Built agentic DOCX generation in about three weeks and PPTX in about five. Defined quality standards with the CTO and automated evals of the agent's output against them. When edits turned out to be unreliable, he tracked down why and designed a new editing approach.",
    ],
    whyItMattered:
      "Document editing went from unpredictable to near-100% reliable, in documents customers submit to buyers. One of those customers, Barona, reported 50–70% savings in proposal time and costs.",
    emphasis: "near-100% reliable,",
    link: {
      text: "50–70% savings",
      url: "https://sequesto.com/resources/case-studies/barona",
    },
    pullQuote: quoteOnFile(evrard, "When we needed the agent"),
  },
  {
    id: "b",
    label: "Case B",
    title: "An agent that knows each customer",
    experience: experienceAt("SEQUESTO BV"),
    situation:
      "James, the platform's customer-facing AI agent and the core of the product, had to help each company with bid after bid, working through large tender packs.",
    whatHeDid: [
      "Designed, built and owned James end to end, from planning and architecture to code review. Gave it long-term memory and automatic context compaction, so it keeps each company's context across bids and gets through long documents.",
      "Built retrieval so it drafts answers from the customer's own past bids, policies and CVs, with file previews and clickable citations in the chat so people can check every source. Brought it into Slack and Microsoft Teams, and onto EU-hosted models for customers who need EU data residency.",
      "Led feature planning and code review once a second AI developer joined. Made the agent catch made-up citations and retry the step. Then led James's rebuild for a new product with one other developer: v1 in one month, feature parity in two.",
    ],
    whyItMattered:
      "Used across 50+ customer companies; it played an important part in the company's funding round.",
    emphasis: "50+ customer companies;",
    pullQuote: quoteOnFile(evrard, "He designed and built our AI agent"),
    note: shortNotes.belgianHours,
  },
  {
    id: "c",
    label: "Case C",
    title: "Agents before tool calling existed",
    experience: experienceAt("HelloScribe AI"),
    situation:
      "HelloScribe was an AI writing and research product. When he started, the models had no native tool calling.",
    whatHeDid: [
      "Built a multi-step reasoning agent on GPT-4 and Gemini, writing his own tool calling for GPT-3.5 before OpenAI shipped it. Added deep research, sub-agents and research-based planning, and a document editor where the user and the agent edit the same document. Read customer feedback and chat logs to find where the agent failed, then fixed the prompts and the harness. Led a team of four developers through the v2 rebuild and, as co-founder, shaped pricing and product direction.",
    ],
    whyItMattered:
      "It turned a set of single-prompt text tools into a thinking partner, and the backend held 5,000+ concurrent users in load tests.",
    emphasis: "5,000+ concurrent users",
    pullQuote: quoteOnFile(paul, "His ability to oversee"),
    note: shortNotes.beforeToolCalling,
  },
  {
    id: "d",
    label: "Case D",
    title: "Most of a SaaS, built with one founder",
    experience: experienceAt("X-Booker"),
    situation:
      "A lead, booking and project-management SaaS for surveyors. He was its only engineer, working directly with the founder, until a junior developer joined near the end.",
    whatHeDid: [
      "Designed and built about 90% of the product. Automated lead intake so every new lead became a kanban card and a calendar event, was placed on a map, and notified the right team. Added an AI assistant that manages tasks, calendar, email, lead status and reports. Set up deployment to Kubernetes on Google Cloud. When the junior developer joined, onboarded and mentored them.",
    ],
    whyItMattered:
      "One engineer turned the founder's ideas into a working product, from backend and AI to deployment.",
    emphasis: "about 90% of the product.",
  },
];

export function storyHeader(story: Story) {
  const exp = story.experience;
  return {
    ledger: `${exp.company}, ${periodYears(exp)}`,
    dates: periodRange(exp),
    place: `${[exp.company, exp.location].filter(Boolean).join(", ")}. Remote.`,
    role: `${exp.title}, ${exp.company}`,
  };
}
