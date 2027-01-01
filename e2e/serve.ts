// Serves a build with the site's own nginx config, in an nginx of its own. Only
// the ports and the folder differ from live. Needs nginx to be installed.
// Usage: bun e2e/serve.ts <folder> <port> [<port of a stand-in for the API>]
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [folder, port, apiPort = "9876"] = process.argv.slice(2);

const live = readFileSync(
  join(import.meta.dirname, "../nginx/sifatulrabbi.com.conf"),
  "utf8",
);
// Live listens on 80 and 443 alike, so one port stands in for both.
const site = live
  .replace(/^ *listen .*\b80;\n/gm, "")
  .replace(/\b443;/g, `${port};`)
  .replace(/^( *root +).*;/m, `$1"${resolve(folder)}";`)
  .replace("localhost:9876", `localhost:${apiPort}`);

const { stderr } = spawnSync("nginx", ["-V"], { encoding: "utf8" });
const installed = /--conf-path=(\S+)\/nginx\.conf/.exec(stderr ?? "")?.[1];
if (!installed) throw new Error("This needs nginx. Run: brew install nginx");

// Everything nginx writes goes here, and not where the live nginx has its files.
const prefix = mkdtempSync(join(tmpdir(), "portfolio-nginx-"));
const temporary = ["client_body", "proxy", "fastcgi", "uwsgi", "scgi"];
writeFileSync(
  join(prefix, "nginx.conf"),
  `daemon off;
pid nginx.pid;
error_log stderr;
events {}
http {
  include ${installed}/mime.types;
  default_type application/octet-stream;
  access_log off;
${temporary.map((name) => `  ${name}_temp_path ${name};`).join("\n")}
${site}
}
`,
);

const nginx = spawn(
  "nginx",
  ["-p", prefix, "-c", join(prefix, "nginx.conf"), "-e", "stderr"],
  { stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () => nginx.kill("SIGTERM"));
nginx.on("exit", (code) => {
  rmSync(prefix, { recursive: true, force: true });
  process.exit(code ?? 0);
});
