import { expect, test, type APIRequestContext } from "@playwright/test";
import { createServer, type IncomingHttpHeaders } from "node:http";
import { postPath, posts } from "../src/content/posts";

// What nginx answers, from the config that goes live (see serve.ts).

const site = "https://sifatulrabbi.com";
const post = postPath(posts[0]);

const ask = (
  request: APIRequestContext,
  path: string,
  headers: Record<string, string> = {},
) => request.get(path, { maxRedirects: 0, headers });

for (const path of ["/", "/blogs", post, "/terminal", "/live-apps"])
  test(`${path} is there, and is checked for changes each time`, async ({
    request,
  }) => {
    const response = await ask(request, path);
    expect(response.status()).toBe(200);
    expect(response.headers()).toMatchObject({
      "content-type": "text/html",
      "cache-control": "no-cache",
      "access-control-allow-origin": "*",
    });
  });

for (const path of [
  "/no-such-page",
  "/live-apps/no/such/tool",
  "/blogs/read/no-such-post",
  "/blogs/read",
  "/Blogs",
  post.toUpperCase(),
  "/assets",
  "/assets/",
  "/assets/no-such-file.js",
  "/no-such-picture.png",
  "/.well-known/no-such-file",
  "/__spa-fallback.html",
])
  test(`${path} is a 404 that no cache keeps`, async ({ request }) => {
    const response = await ask(request, path);
    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toBe("no-cache");
    expect(await response.text()).toContain("<h1>Not on file</h1>");
  });

for (const [from, to] of [
  ["/blogs/", "/blogs"],
  ["/blogs/?from=feed&page=2", "/blogs?from=feed&page=2"],
  [`${post}/`, post],
  ["/live-apps/html-viewer/", "/live-apps/html-viewer"],
  ["/blogs//", "/blogs"],
  ["/index.html", "/"],
  ["/blogs/index.html", "/blogs"],
  ["//blogs", "/blogs"],
  ["//?from=//feed", "/?from=//feed"],
  ["//example.com", "/example.com"],
  ["//example.com/", "/example.com"],
])
  test(`${from} moves once, to ${to}`, async ({ request, baseURL }) => {
    const response = await ask(request, baseURL + from);
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe(site + to);
  });

test("www moves to the bare domain, with its path and query", async ({
  request,
}) => {
  for (const scheme of ["http", "https"]) {
    const response = await ask(request, "/blogs/read/a%20b?q=1&r=%2F", {
      Host: "www.sifatulrabbi.com",
      "CF-Visitor": `{"scheme":"${scheme}"}`,
    });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe(
      `${site}/blogs/read/a%20b?q=1&r=%2F`,
    );
  }
});

test("a visitor on HTTP moves to HTTPS, one on HTTPS stays", async ({
  request,
}) => {
  const visit = (scheme: string) =>
    ask(request, "/blogs?q=1", {
      Host: "sifatulrabbi.com",
      "CF-Visitor": `{"scheme":"${scheme}"}`,
    });
  const http = await visit("http");
  expect(http.status()).toBe(301);
  expect(http.headers().location).toBe(`${site}/blogs?q=1`);
  expect((await visit("https")).status()).toBe(200);
});

test("only files with a hash in their name are cached for a year", async ({
  request,
}) => {
  const html = await (await ask(request, "/")).text();
  const [script] = /\/assets\/[^"]+\.js/.exec(html)!;
  const cached = async (path: string) => {
    const response = await ask(request, path);
    expect(response.status()).toBe(200);
    return response.headers()["cache-control"];
  };
  expect(await cached(script)).toBe("public, max-age=31536000, immutable");
  expect(await cached("/logo.png")).toBeUndefined();
});

for (const [path, type] of [
  ["/sitemap.xml", "text/xml"],
  ["/robots.txt", "text/plain"],
])
  test(`${path} is ${type}, and is not kept for long`, async ({ request }) => {
    const response = await ask(request, path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe(type);
    expect(response.headers()).not.toHaveProperty("cache-control");
  });

test("/.well-known/ serves its files", async ({ request }) => {
  const response = await ask(request, "/.well-known/discord");
  expect(response.status()).toBe(200);
  expect(response.headers()).toMatchObject({
    "content-type": "application/octet-stream",
    "access-control-allow-origin": "*",
  });
  expect(await response.text()).toMatch(/^dh=/);
});

test("/api goes to the API as it is, and so does its answer", async ({
  request,
}) => {
  const asked: { url?: string; headers: IncomingHttpHeaders }[] = [];
  const api = createServer(({ url, headers }, response) => {
    asked.push({ url, headers });
    response.writeHead(url?.includes("missing") ? 404 : 200);
    response.end("from the API");
  });
  await new Promise<void>((resolve) => api.listen(4175, resolve));
  try {
    const headers = { Host: "sifatulrabbi.com", "X-Forwarded-For": "1.2.3.4" };
    const found = await ask(request, "/api/things/?q=1", headers);
    expect(found.status()).toBe(200);
    expect(found.headers()["access-control-allow-origin"]).toBe("*");
    expect(await found.text()).toBe("from the API");
    expect(asked[0].url).toBe("/api/things/?q=1");
    expect(asked[0].headers).toMatchObject({
      host: "sifatulrabbi.com",
      "x-real-ip": expect.stringMatching(/127\.0\.0\.1|::1/),
      "x-forwarded-for": expect.stringMatching(/^1\.2\.3\.4, /),
      "x-forwarded-proto": "http",
    });

    const missing = await ask(request, "/api/missing", headers);
    expect(missing.status()).toBe(404);
    expect(await missing.text()).toBe("from the API");
  } finally {
    api.close();
  }
});
