import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as dossier from "../src/content/dossier";
import * as experiencesModule from "../src/content/experiences";
import * as notes from "../src/content/notes";
import * as profileModule from "../src/content/profile";
import * as referencesModule from "../src/content/references";
import * as skillsModule from "../src/content/skills";
import * as storiesModule from "../src/content/stories";
import { experiences } from "../src/content/experiences";
import { profile } from "../src/content/profile";
import { references } from "../src/content/references";
import { stories } from "../src/content/stories";
import { exhibits, record } from "../src/content/dossier";
import { posts, type Post } from "../src/content/posts";

const brief = readFileSync(join(__dirname, "../redesigns/content.md"), "utf8");

function stringsIn(value: unknown, seen = new Set<unknown>()): string[] {
  if (typeof value === "string") return [value];
  if (value === null || typeof value !== "object" || seen.has(value)) return [];
  seen.add(value);
  return Object.values(value).flatMap((v) => stringsIn(v, seen));
}

const allContent = stringsIn([
  dossier,
  experiencesModule,
  notes,
  profileModule,
  referencesModule,
  skillsModule,
  storiesModule,
  profileModule.aboutMe(new Date(2026, 11, 3)),
]).join("\n");

function contentAbout(company: string): string {
  return stringsIn([
    experiences.filter((e) => e.company === company),
    record.filter((r) => r.org === company),
    stories.filter((s) => s.experience.company === company),
  ]).join("\n");
}

describe("never display", () => {
  test.each([
    ["Azure", /azure/i],
    ["Lambda", /lambda/i],
    ["Fargate", /fargate/i],
    ["queues", /\bqueues?\b/i],
    ["XML editing", /\bxml\b/i],
    ["funding amounts", /[$€£]\s?\d|\d\s?(k|m|million|billion)\b/i],
    ["non-technical founder", /non-technical/i],
    ["unblocked enterprise deals", /unblock|enterprise deal/i],
    ["new product direction", /new product direction/i],
    ["user counts", /\d[\d,]*\+?\s+(?!concurrent)(\w+\s+)?users/i],
    ["server configuration", /nginx|localhost|\bport\s?\d/i],
  ])("%s", (_, pattern) => {
    expect(allContent).not.toMatch(pattern);
  });

  test("no email address other than his own", () => {
    const emails = allContent.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [];
    expect(new Set(emails)).toEqual(new Set([profile.contact.email]));
  });

  test("no phone numbers", () => {
    expect(allContent).not.toMatch(/\+?\d[\d ().-]{7,}\d/);
  });

  test("no Elasticsearch tied to Sequesto", () => {
    expect(contentAbout("SEQUESTO BV")).not.toMatch(/elasticsearch|pipeline/i);
  });

  test("no Inkphase security framing, or costs beyond the approved line", () => {
    const approved =
      "cut AI assessment costs from cents to fractions of a cent";
    expect(contentAbout("Inkphase")).toMatch(/news portal/);
    expect(contentAbout("Inkphase")).toContain(approved);
    expect(contentAbout("Inkphase").replaceAll(approved, "")).not.toMatch(
      /cost|saving|security/i,
    );
  });

  test("no Tambi hosting or log-watching details", () => {
    expect(contentAbout("Tambi")).toMatch(/prompt tokens/);
    expect(contentAbout("Tambi")).not.toMatch(/self-hosted|hosting|logs/i);
  });
});

describe("references", () => {
  const quotes = references.flatMap((r) => r.paragraphs.flat());

  test.each(quotes.map((q) => [q.text]))("%s is quoted verbatim", (text) => {
    expect(brief).toContain(`"${text}"`);
  });

  test("emphasis is a part of its quote", () => {
    for (const quote of [...quotes, dossier.featuredReference]) {
      if (quote.emphasis) expect(quote.text).toContain(quote.emphasis);
    }
  });

  test("the featured reference is a quote on file", () => {
    expect(quotes.map((q) => q.text)).toContain(dossier.featuredReference.text);
  });

  test.each(references.map((r) => [r.name, r]))(
    "%s is attributed with name, title, company and date",
    (_, ref) => {
      for (const field of [ref.name, ref.title, ref.company, ref.date]) {
        expect(field).not.toHaveLength(0);
      }
      expect(brief).toContain(`### ${ref.name}, ${ref.title}, ${ref.company}`);
    },
  );
});

describe("stories", () => {
  test("cases A to D, in order", () => {
    expect(stories.map((s) => s.label)).toEqual([
      "Case A",
      "Case B",
      "Case C",
      "Case D",
    ]);
  });

  test.each(stories.map((s) => [s.label, s]))(
    "%s has every required field",
    (_, story) => {
      for (const field of [
        story.title,
        story.situation,
        ...story.whatHeDid,
        story.whyItMattered,
      ]) {
        expect(field.trim()).not.toHaveLength(0);
      }
      expect(experiences).toContain(story.experience);
      if (story.emphasis) {
        expect([...story.whatHeDid, story.whyItMattered].join(" ")).toContain(
          story.emphasis,
        );
      }
      if (story.pullQuote) {
        expect(story.pullQuote.reference.paragraphs.flat()).toContainEqual(
          expect.objectContaining({ text: story.pullQuote.text }),
        );
      }
    },
  );
});

describe("record", () => {
  test("one entry per experience, newest first", () => {
    expect(record.map((r) => r.org)).toEqual(experiences.map((e) => e.company));
  });

  test("an entry reads like the prototype's register line", () => {
    expect(record[0]).toEqual({
      org: "SEQUESTO BV",
      dates: "Oct 2024 to Nov 2026",
      role: "Full-Stack & AI Developer. Melsele, Belgium, remote contract.",
      line: "Designed, built and owned James, the AI agent at the core of an agentic platform for bid and tender work.",
      cases: [stories[0], stories[1]],
      quote: dossier.recordQuotes[0],
    });
  });

  test("a quote sits only on the record of the company its author led", () => {
    const quoted = record.filter((r) => r.quote);
    expect(quoted.map((r) => r.org)).toEqual(["SEQUESTO BV", "HelloScribe AI"]);
    for (const entry of quoted) {
      expect(entry.quote?.reference.company).toBe(entry.org);
    }
  });

  test("record quotes are not reused from the cases or the hero", () => {
    const elsewhere = [
      dossier.featuredReference.text,
      ...stories.map((s) => s.pullQuote?.text),
    ];
    for (const quote of dossier.recordQuotes) {
      expect(elsewhere).not.toContain(quote.text);
    }
  });
});

test("exhibits are lettered in order", () => {
  expect(exhibits.map((e) => e.id).join("")).toBe("ABCDEFGHI");
});

test("a story's link is a part of why it mattered", () => {
  for (const story of stories) {
    if (story.link) expect(story.whyItMattered).toContain(story.link.text);
  }
});

test("every exhibit has a figure and a caption", () => {
  for (const exhibit of exhibits) {
    expect(exhibit.figure).not.toHaveLength(0);
    expect(exhibit.caption).not.toHaveLength(0);
  }
});

describe("the Field notes card", () => {
  const first: Post = {
    id: "nats-jetstream-and-temporal",
    title: "NATS JetStream between the parts, Temporal inside them",
    summary: "A case study.",
    category: "Case study",
    tags: [],
    publishedOn: "2026-12-30",
  };
  const second: Post = {
    ...first,
    id: "a-second-post",
    title: "A second post",
    publishedOn: "2099-01-01",
  };

  test("reads as it did when the first post went up", () => {
    expect(dossier.postsUp([first])).toEqual({
      status: "First post is up",
      latest: {
        title: "NATS JetStream between the parts, Temporal inside them",
        path: "/blogs/read/nats-jetstream-and-temporal",
      },
    });
  });

  test("moves on to the newest post when a second one is added", () => {
    expect(dossier.postsUp([second, first])).toEqual({
      status: "2 posts are up",
      latest: { title: "A second post", path: "/blogs/read/a-second-post" },
    });
  });

  test("shows the newest post on file", () => {
    expect(dossier.fieldNotes.latest.title).toBe(posts[0].title);
  });
});
