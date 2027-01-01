// Serves a build the way nginx will: the file, then `index.html` in the matching
// folder, then a 404 with the fallback page. Usage: bun e2e/serve.ts <folder> <port>
import { join, resolve } from "node:path";

const [folder, port] = process.argv.slice(2);
const root = resolve(folder);

async function find(pathname: string) {
  for (const path of [pathname, join(pathname, "index.html")]) {
    const file = Bun.file(join(root, path));
    if (await file.exists()) return file;
  }
}

Bun.serve({
  port: Number(port),
  async fetch(request) {
    const file = await find(decodeURIComponent(new URL(request.url).pathname));
    if (!file)
      return new Response(Bun.file(join(root, "__spa-fallback.html")), {
        status: 404,
      });

    // Without this a browser downloads each stylesheet twice, which nginx never causes.
    const changed = new Date(file.lastModified).toUTCString();
    const headers = { "Last-Modified": changed };
    if (request.headers.get("If-Modified-Since") === changed)
      return new Response(null, { status: 304, headers });
    return new Response(file, { headers });
  },
});
