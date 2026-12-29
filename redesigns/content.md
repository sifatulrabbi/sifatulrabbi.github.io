# Portfolio content brief, v2 (story-led, public-safe)

This is the only content source for the site. It replaces v1 (kept at `archived/content-v1.md`). Sources: the two resumes (Software Engineer and AI Engineer, Dec 2026), the LinkedIn About, the two recommendation letters, and v1, all screened against the sensitivity rules at the bottom.

Do not add facts, numbers, client names or internal details from anywhere else. You may shorten, rephrase and reorder, but never invent achievements, metrics, testimonials or employers.
## The idea

The site is not the resume. The resume is the complete record and is sent on request. The site is for being remembered: who he is, what others say about him, a few things he built told as short stories, and what he builds now. Fewer facts, more meaning.

Two voices, which suits the case-file design:

- **The file** (typed, third person, formal): the official record. Job lines, stories, numbers.
- **His notes** (handwritten, first person, casual): margin notes, sticky notes, the About. This is where his personality lives.

Site order:

1. Who he is
2. What others say
3. Things he built (stories)
4. Where he's worked (one line per role)
5. What he builds now (side projects, later the blog)
6. Contact

## 1. Who he is

- Name: Sifatul Rabbi
- Title: Software Engineer (AI & Full-stack)
- One-liner (file voice): Builds AI agents and the products around them, end to end, for startups people actually use.
- Summary (file voice): Five years building full-stack and agentic AI products, remotely, for US and European startups. Most recently designed, built and owned the AI agent at the heart of a B2B SaaS, used across 50+ customer companies. Turns needs passed on by founders and leadership into scoped, shipped features.
- Location: Dhaka, Bangladesh. Works US or European business hours (worked Belgian business hours from Bangladesh for two years).
- Looking for: new teams and great engineers to build with and learn from. Remote.
- Email: hello@sifatulrabbi.com
- GitHub: https://github.com/sifatulrabbi
- LinkedIn: https://www.linkedin.com/in/sifatulrabbi/
- X: https://x.com/temujin_h
- Site: https://sifatulrabbi.com

### About (his voice, first person; from his LinkedIn, lightly trimmed)

> I used to describe myself as a code monkey who enjoyed writing code to move bytes of data around or make boxes move on a screen. Then Opus 4.5 came out, and building whatever I want suddenly felt possible. In one evening I set up my self-hosted server to also run my GitHub Actions, and the other week I built an iOS app with an integrated terminal and web browser. Building became more fun.
>
> I've spent five years working remotely with US and European SaaS startups, mostly building AI agents used by hundreds to thousands of people, along with the full-stack features around them. I'm most motivated when my work is used by many people, so I think in terms of product and business needs.

Naming Opus 4.5 is deliberate: it marks when he "converted".

### Short notes (handwritten, use sparingly)

- "Studied how people think. Then taught myself to build for them." (BS in Psychology, Dhaka College, 2019–2023; self-taught engineer.)
- "Used to call myself a code monkey."
- "Learned Vue in about a week for this one." (HelloScribe)
- "Building agents since before tool calling was a thing." (HelloScribe)
- "Belgian hours, from Dhaka. Two years." (Sequesto)

## 2. What others say

Verbatim quotes only. You may excerpt with an ellipsis, never alter wording. Attribute with name, title and company. Never show the letters' addresses, phone numbers, emails or signatures. Both recommenders are fine with being quoted publicly by name.

### Evrard t'Serstevens, Co-Founder & CTO, SEQUESTO BV (Belgium), November 2026

- "Sifatul joined us while our product was changing quickly, and he soon became one of the people I relied on."
- "I would bring him a product need, often loosely defined, and he would come back with a clear technical plan and then build it."
- "He designed and built our AI agent, the core of our product, and it played an important part in our funding round."
- "When we brought on another AI developer, he took the lead, planning the agent's features and building them with the team."
- "When we needed the agent to generate proposals and presentations, Sifatul delivered both features within two months, work that took real research and experimentation."
- "I was very pleased with the result, and so were our customers."
- "He works across the full stack and picks up whatever a feature needs, including infrastructure or a language he had not worked with before."
- "Sifatul was one of the most dependable people on our team. He worked Belgian business hours from Bangladesh, communicated clearly, and saw every problem through from start to finish."
- "What I valued most was his ability to turn an open-ended idea into working software while taking full responsibility for the quality of the result."
- "I would gladly work with him again, and I recommend him strongly and without reservation for AI engineering, full-stack, or backend roles. He would be an asset to any team building serious AI products."

### Paul Thompson, CEO & Founder, HelloScribe AI (USA), August 2024

- "Sifatul Rabbi was a key member of our engineering team and made significant contributions to our project."
- "His diligence, reliability, and commitment to excellence were commendable."
- "Sifatul is a fast learner, constantly seeking new knowledge and skills."
- "His ability to oversee both front-end and back-end deliverables made him an indispensable asset to the team."
- "He was a proactive problem-solver and brought numerous insightful suggestions to the table, leading to improvements in our project's design and execution."
- "He was a valuable collaborator and always willing to go the extra mile."
- "I wholeheartedly recommend Sifatul Rabbi for any position requiring a skilled and dedicated engineer. He is an exceptional talent with a bright future ahead."

## 3. Things he built (stories)

Each story: a title, the situation, what he did, why it mattered, one pull-quote where one fits. Keep each to roughly 80–120 words on the page. Describe problems and outcomes, never the employer's internal system.

### Story A: An agent that fills in the buyer's own documents (Sequesto)

- Situation: Sequesto's customers answer bids and tenders, and buyers want answers in their own Word and PowerPoint templates. The agent needed to produce and edit those files itself.
- What he did: built agentic DOCX generation in about 3 weeks and PPTX in about 5, about 8 weeks for both. Defined quality standards with the CTO and automated evals of the agent's output against them. When edits turned out to be unreliable (some were missed, some broke the file), he tracked down why and designed a new editing approach.
- Why it mattered: document editing went from unpredictable to near-100% reliable, in documents customers submit to buyers. One of those customers, Barona, reported [50–70% savings](https://sequesto.com/resources/case-studies/barona) in proposal time and costs.
- Pull-quote (Evrard): "When we needed the agent to generate proposals and presentations, Sifatul delivered both features within two months, work that took real research and experimentation."

### Story B: An agent that knows each customer (Sequesto)

- Situation: James, the platform's customer-facing AI agent and the core of the product, had to help each company with bid after bid, working through large tender packs.
- What he did: designed, built and owned James end to end, from planning and architecture to code review. Gave it long-term memory and automatic context compaction, so it keeps each company's context across bids and gets through long documents. Built retrieval so it drafts answers from the customer's own past bids, policies and CVs, and in-chat UI (file previews, clickable citations) so people can check every source without leaving the conversation. Brought it into Slack and Microsoft Teams, and made it available on EU-hosted models for customers who need EU data residency. Led feature planning and code review once a second AI developer joined. Made the agent catch made-up citations and retry the step. Then led James's rebuild for a new product with one other developer: v1 in one month, feature parity in two.
- Why it mattered: used across 50+ customer companies; it played an important part in the company's funding round.
- Pull-quote (Evrard): "He designed and built our AI agent, the core of our product, and it played an important part in our funding round."

### Story C: Agents before tool calling existed (HelloScribe)

- Situation: HelloScribe was an AI writing and research product. When he started, the models had no native tool calling.
- What he did: built a multi-step reasoning agent on GPT-4 and Gemini, writing his own tool calling for GPT-3.5 before OpenAI shipped it. Added deep research, sub-agents and research-based planning, and a document editor where the user and the agent edit the same document. Read customer feedback and chat logs to find where the agent failed, then fixed the prompts and the harness. Led a team of four developers through the v2 rebuild and, as co-founder, shaped pricing and product direction.
- Why it mattered: it turned a set of single-prompt text tools into a thinking partner, and the backend held 5,000+ concurrent users in load tests.
- Pull-quote (Paul): "His ability to oversee both front-end and back-end deliverables made him an indispensable asset to the team."

### Story D: Most of a SaaS, built with one founder (X-Booker)

- Situation: a lead, booking and project-management SaaS for surveyors. He was its only engineer, working directly with the founder, until a junior developer joined near the end.
- What he did: designed and built about 90% of the product. Automated lead intake so every new lead became a kanban card and a calendar event, was placed on a map, and notified the right team. Added an AI assistant that manages tasks, calendar, email, lead status and reports. Set up deployment to Kubernetes on Google Cloud. When the junior developer joined, onboarded and mentored them.
- Why it mattered: one engineer turned the founder's ideas into a working product, from backend and AI to deployment.

## 4. Where he's worked (one line each, newest first)

- **SEQUESTO BV**, Full-Stack & AI Developer. Oct 2024 – Nov 2026. Melsele, Belgium, remote contract. Designed, built and owned James, the AI agent at the core of an agentic platform for bid and tender work. (Stories A and B.)
- **Inkphase**, Senior Software Engineer, part-time. May 2026 – Jun 2026. Remote contract. Brought in to get a news portal ready for launch: cut AI assessment costs from cents to fractions of a cent, fixed backend caching, set up Docker, and helped shape its architecture, AI agent and releases.
- **Tambi**, Full-Stack & AI Developer. Aug 2024 – Oct 2024. New York, USA, remote contract. Customer-support automation with LLM agents and live human handover: cut the agent's prompt tokens by half, built a chat-insights pipeline and an embeddable chat widget.
- **HelloScribe AI**, Co-Founder & Lead Full-Stack Developer (co-founder from Feb 2024). Nov 2022 – Jun 2024. Florida, USA, remote. AI writing and research product, a thinking partner for writers and researchers. (Story C.)
- **X-Booker**, Full-Stack Developer & Project Lead. Apr 2022 – Feb 2024. UK, remote contract. (Story D.)
- **Freelance**, Full-Stack Developer. Apr 2021 – May 2023. Platforms for a courier startup, weather data, medical professionals and a boutique hotel.

## 5. What he builds now

### Side projects

- **[iOS Super App](https://github.com/sifatulrabbi/ios-super-app).** An iOS app with a terminal and a web browser that routes its traffic through a WireGuard VPN, backed by a Go API. In progress.
- **[myrunner](https://github.com/sifatulrabbi/myrunner).** A Go service that runs each GitHub Actions job in a fresh virtual machine on his Mac. In progress.
- **This site.** Self-hosted on his own Mac behind a Cloudflare Tunnel. (Never publish configuration, hostnames or ports.)
- **Git-backed blog.** A blog in Go that uses a GitHub repository as its CMS and file store, with an in-memory cache.
- **Directory watcher CLI.** A Go tool that watches a directory and runs a command on change, or serves it over HTTP.

### Blog ("Field notes"), later

Posts in his own voice. Possible first topics: setting up self-hosted CI in an evening; building an iOS terminal-and-browser app with AI tools; general lessons on agent memory, evals, or making document editing reliable. Posts about employer work follow the same sensitivity rules: the general technique, never their system, numbers or customers.

## Numbers safe to feature

- 5 years building full-stack and AI products
- 50+ customer companies using the agent he designed and built (Sequesto)
- 50–70% proposal time and cost savings reported by Barona, a Sequesto customer
- DOCX and PPTX generation in about 8 weeks (3 + 5)
- Document editing from unpredictable to near-100% reliable
- Prompt tokens cut by half (Tambi)
- 5,000+ concurrent users in load tests (HelloScribe)
- Frontend memory 2 GB → 300 MB (HelloScribe)
- About 90% of a SaaS built himself (X-Booker)
- Agents built since before native tool calling
- Every user's data migrated with nothing lost (HelloScribe; no user count).

## Skills (short; the resume has the full list)

- Languages: TypeScript, Python, Go, SQL, JavaScript
- AI & agents: agent harnesses, context engineering, RAG, evals (LLM-as-a-judge, rubric-based), prompt engineering, LangChain, LangGraph
- Backend & data: Node.js, Bun, FastAPI, PostgreSQL, Redis, Elasticsearch, GraphQL, WebSocket
- Frontend: React, Next.js, Vue, Tailwind CSS
- Infrastructure: AWS, Google Cloud, Docker, GitHub Actions, OpenTelemetry, Prometheus
- Practices: system design, testing (integration, E2E, TDD), code review, architecture docs

## Languages

English (fluent), Bengali (native).

## Photos

In `public/` at the repo root: `me.jpg` (155×155), `me2.png` (450×450), `me-sitting-on-chair-tshirt.jpg` (2992×4000, large; downscale a copy before using).

## Decisions made (Dec 2026)

1. Title: Software Engineer (AI & Full-stack).
2. About names Opus 4.5.
3. Inkphase cost cut: included, worded as in section 4, with no amounts.
4. HelloScribe: no user count.
5. Hindi: removed.
6. Recommenders: fine with public quotes.
7. Go rewrite at Sequesto: not included.
8. Barona: named, with the 50–70% figure, because Sequesto publishes the case study.
9. Toptal: his "Top 3% talent, vetted by Toptal" badge is shown beside the references, in Toptal's own artwork and wording, linked to his Toptal profile. Do not restyle or reword it.

## Never display

General: anything not in this file. No company's own metrics (users, revenue, costs, funding amounts) unless the company publishes them. No employer's internal architecture or vendor choices tied to that employer. No customers (except Barona, see decision 8), deals, sales pipeline, product defects or customer complaints. No strategy changes. No descriptions of individuals beyond the recommenders' own titles. No recommenders' contact details or signatures. No configuration of his own servers.

Per company:

- **Sequesto:** weekly or monthly active users (only "50+ customer companies", which they publish); the funding amount; internal product codenames (the customer-facing name "James" is fine); infrastructure and pipeline details (queues, Lambda or Fargate, Elasticsearch pipelines, XML editing, Azure); "unblocked enterprise deals"; customer reports about broken edits; "new product direction"; reasons the engagement ended; team politics.
- **Inkphase:** the client's name or identifying details; any cost figures beyond the AI assessment cost cut in section 4; fixes framed as security issues.
- **Tambi:** their previous self-hosted model; the hosting provider; how the team used to watch logs.
- **HelloScribe:** user counts.
- **X-Booker:** descriptions of the founder (say "the founder" or "working directly with the founder", not "non-technical founder").
