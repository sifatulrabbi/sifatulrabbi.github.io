export type Quote = {
  text: string;
  emphasis?: string;
};

export type Reference = {
  name: string;
  title: string;
  company: string;
  country: string;
  date: string;
  paragraphs: Quote[][];
};

export type QuoteOnFile = Quote & {
  reference: Reference;
};

export const evrard: Reference = {
  name: "Evrard t'Serstevens",
  title: "Co-Founder & CTO",
  company: "SEQUESTO BV",
  country: "Belgium",
  date: "November 2026",
  paragraphs: [
    [
      {
        text: "Sifatul joined us while our product was changing quickly, and he soon became one of the people I relied on.",
      },
    ],
    [
      {
        text: "I would bring him a product need, often loosely defined, and he would come back with a clear technical plan and then build it.",
        emphasis:
          "he would come back with a clear technical plan and then build it.",
      },
    ],
    [
      {
        text: "He designed and built our AI agent, the core of our product, and it played an important part in our funding round.",
        emphasis:
          "He designed and built our AI agent, the core of our product,",
      },
    ],
    [
      {
        text: "When we brought on another AI developer, he took the lead, planning the agent's features and building them with the team.",
      },
    ],
    [
      {
        text: "When we needed the agent to generate proposals and presentations, Sifatul delivered both features within two months, work that took real research and experimentation.",
      },
      {
        text: "I was very pleased with the result, and so were our customers.",
      },
    ],
    [
      {
        text: "He works across the full stack and picks up whatever a feature needs, including infrastructure or a language he had not worked with before.",
      },
    ],
    [
      {
        text: "Sifatul was one of the most dependable people on our team. He worked Belgian business hours from Bangladesh, communicated clearly, and saw every problem through from start to finish.",
      },
    ],
    [
      {
        text: "What I valued most was his ability to turn an open-ended idea into working software while taking full responsibility for the quality of the result.",
      },
    ],
    [
      {
        text: "I would gladly work with him again, and I recommend him strongly and without reservation for AI engineering, full-stack, or backend roles. He would be an asset to any team building serious AI products.",
        emphasis:
          "I would gladly work with him again, and I recommend him strongly and without reservation",
      },
    ],
  ],
};

export const paul: Reference = {
  name: "Paul Thompson",
  title: "CEO & Founder",
  company: "HelloScribe AI",
  country: "USA",
  date: "August 2024",
  paragraphs: [
    [
      {
        text: "Sifatul Rabbi was a key member of our engineering team and made significant contributions to our project.",
      },
    ],
    [
      {
        text: "His diligence, reliability, and commitment to excellence were commendable.",
      },
    ],
    [
      {
        text: "Sifatul is a fast learner, constantly seeking new knowledge and skills.",
      },
    ],
    [
      {
        text: "His ability to oversee both front-end and back-end deliverables made him an indispensable asset to the team.",
        emphasis:
          "His ability to oversee both front-end and back-end deliverables made him an indispensable asset to the team.",
      },
    ],
    [
      {
        text: "He was a proactive problem-solver and brought numerous insightful suggestions to the table, leading to improvements in our project's design and execution.",
      },
    ],
    [
      {
        text: "He was a valuable collaborator and always willing to go the extra mile.",
      },
    ],
    [
      {
        text: "I wholeheartedly recommend Sifatul Rabbi for any position requiring a skilled and dedicated engineer. He is an exceptional talent with a bright future ahead.",
        emphasis:
          "I wholeheartedly recommend Sifatul Rabbi for any position requiring a skilled and dedicated engineer.",
      },
    ],
  ],
};

export const references: Reference[] = [evrard, paul];

export function attribution(reference: Reference): string {
  return `${reference.name}, ${reference.title}, ${reference.company}`;
}

export function quoteOnFile(
  reference: Reference,
  startsWith: string,
  emphasis?: string,
): QuoteOnFile {
  const quote = reference.paragraphs
    .flat()
    .find((q) => q.text.startsWith(startsWith));
  if (!quote) {
    throw new Error(
      `No quote from ${reference.name} starts with "${startsWith}"`,
    );
  }
  return { reference, text: quote.text, emphasis };
}
