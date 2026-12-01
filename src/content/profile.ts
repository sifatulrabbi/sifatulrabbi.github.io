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
  hero: {
    title: "Software Engineer (AI & Full-stack)",
    focus: "AI agents and the products around them",
  },
  availability:
    "Open to new teams and great engineers to build with and learn from. Remote from Dhaka, working US or European business hours.",
  contact: {
    email: "sifatulrabbii@gmail.com",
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