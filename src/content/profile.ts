const careerStart = new Date(2022, 0, 1);

export function yearsOfExperience({
  since,
  today,
}: {
  since: Date;
  today: Date;
}): string {
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0,
  ).getDate();
  const months =
    (today.getFullYear() - since.getFullYear()) * 12 +
    (today.getMonth() - since.getMonth()) +
    (today.getDate() - since.getDate()) / daysInMonth;
  const years = Math.floor(months / 12);
  const extraMonths = months - years * 12;
  if (extraMonths === 0) return `${years}`;
  if (extraMonths > 7) return `${years + 1}`;
  return `${years}.5`;
}

export function aboutMe(today: Date): string {
  const years = yearsOfExperience({ since: careerStart, today });
  return `I build AI agents and the products around them, end to end, for startups people actually use. I've worked remotely with US and European SaaS startups for the last ${years} years, mostly building AI agents used by hundreds to thousands of people, along with the full-stack features around them. Most recently I designed, built and owned the AI agent at the heart of a B2B SaaS, used across 50+ customer companies. I'm most motivated when my work is used by many people, so I think in terms of product and business needs.`;
}

export const profile = {
  name: "Sifatul Rabbi",
  updated: "December 2026",
  oneLiner:
    "Builds AI agents and the products around them, end to end, for startups people actually use.",
  summary:
    "Five years building full-stack and agentic AI products, remotely, for US and European startups. Most recently designed, built and owned the AI agent at the heart of a B2B SaaS, used across 50+ customer companies. Turns needs passed on by founders and leadership into scoped, shipped features.",
  location: "Dhaka, Bangladesh",
  hours: "US or European business hours",
  lookingFor:
    "New teams and great engineers to build with and learn from. Remote.",
  education: {
    degree: "BS in Psychology, Dhaka College, 2019–2023",
    coding: "Self-taught engineer",
  },
  spokenLanguages: [
    { name: "English", level: "fluent" },
    { name: "Bengali", level: "native" },
  ],
  photo: { alt: "Portrait of Sifatul Rabbi", caption: "Sifatul, Dhaka" },
  about: {
    source: "From his LinkedIn",
    paragraphs: [
      "I used to describe myself as a code monkey who enjoyed writing code to move bytes of data around or make boxes move on a screen. Then Opus 4.5 came out, and building whatever I want suddenly felt possible. In one evening I set up my self-hosted server to also run my GitHub Actions, and the other week I built an iOS app with an integrated terminal and web browser. Building became more fun.",
      "I've spent five years working remotely with US and European SaaS startups, mostly building AI agents used by hundreds to thousands of people, along with the full-stack features around them. I'm most motivated when my work is used by many people, so I think in terms of product and business needs.",
    ],
  },
  hero: {
    title: "Software Engineer (AI & Full-stack)",
    focus: "AI agents and the products around them",
  },
  availability:
    "Open to new teams and great engineers to build with and learn from. Remote from Dhaka, working US or European business hours.",
  contact: {
    email: "hello@sifatulrabbi.com",
    socials: [
      {
        label: "GitHub",
        handle: "github.com/sifatulrabbi",
        url: "https://github.com/sifatulrabbi",
      },
      {
        label: "LinkedIn",
        handle: "linkedin.com/in/sifatulrabbi",
        url: "https://www.linkedin.com/in/sifatulrabbi/",
      },
      {
        label: "X",
        handle: "x.com/temujin_h",
        url: "https://x.com/temujin_h",
      },
    ],
    closingLine:
      "Feel free to reach out for collaborations, opportunities, or just to say hi!",
  },
} as const;

export const toptal = {
  anchor: "toptal",
  url: "https://www.toptal.com/developers/resume/md-sifatul-islam-rabbi#0R6zwg",
};
