import {
  dossierMeta,
  fileLabel,
  coverLabel,
  figureSpacing,
  sentenceList,
  spokenLanguages,
  splitEmphasis,
  typographic,
} from "../src/modules/Dossier/text";
import { profile } from "../src/content/profile";
import { skills } from "../src/content/skills";

describe("typographic", () => {
  test("turns straight apostrophes into typographic ones", () => {
    expect(typographic("Evrard t'Serstevens")).toBe("Evrard t’Serstevens");
    expect(typographic("the buyer's own documents")).toBe(
      "the buyer’s own documents",
    );
  });

  test("leaves text without apostrophes alone", () => {
    expect(typographic("SEQUESTO BV")).toBe("SEQUESTO BV");
  });
});

describe("sentenceList", () => {
  test("lowercases common phrases after the first, keeps names as written", () => {
    expect(sentenceList(skills["AI & agents"])).toBe(
      "Agent harnesses, context engineering, RAG, evals (LLM-as-a-judge, rubric-based), prompt engineering, LangChain, LangGraph",
    );
    expect(sentenceList(skills.Practices)).toBe(
      "System design, testing (integration, E2E, TDD), code review, architecture docs",
    );
  });

  test("keeps product names with capitals intact", () => {
    expect(sentenceList(skills.Infrastructure)).toBe(
      "AWS, Google Cloud, Docker, GitHub Actions, OpenTelemetry, Prometheus",
    );
    expect(sentenceList(skills.Frontend)).toBe(
      "React, Next.js, Vue, Tailwind CSS",
    );
  });
});

test("the folder labels file him surname first", () => {
  expect(fileLabel(profile.name)).toBe("Rabbi, Sifatul");
  expect(coverLabel(profile.name)).toBe("Rabbi, S.");
});

test("spoken languages read as one line", () => {
  expect(spokenLanguages(profile.spokenLanguages)).toBe(
    "English (fluent), Bengali (native)",
  );
});

describe("splitEmphasis", () => {
  test("splits the text around its emphasis", () => {
    expect(
      splitEmphasis(
        "Used across 50+ customer companies; it played",
        "50+ customer companies;",
      ),
    ).toEqual(["Used across ", "50+ customer companies;", " it played"]);
  });

  test("returns the whole text when there is no emphasis", () => {
    expect(splitEmphasis("Plain text.")).toEqual(["Plain text.", "", ""]);
  });

  test("returns the whole text when the emphasis is not in it", () => {
    expect(splitEmphasis("Plain text.", "missing")).toEqual([
      "Plain text.",
      "",
      "",
    ]);
  });
});

test("a figure's number and unit are held together by a thin space", () => {
  expect(figureSpacing("2 GB")).toBe("2 GB");
  expect(figureSpacing("5,000+")).toBe("5,000+");
});

test("the page title and description match the prototype", () => {
  expect(dossierMeta).toEqual({
    title: "Sifatul Rabbi, personal file",
    description:
      "Sifatul Rabbi, Software Engineer (AI & Full-stack). Builds AI agents and the products around them, end to end, for startups people actually use.",
  });
});
