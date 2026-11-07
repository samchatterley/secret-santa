// Local stand-in for Netlify: serves public/, applies the same rewrites as
// netlify.toml and runs the API against an in-memory store (reset on restart).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { createApi, memoryAdapter } from "./lib/api.mjs";

const PORT = Number(process.env.PORT) || 8888;
const PUBLIC = join(import.meta.dirname, "public");
// e.g. ADMIN_EMAILS=you@example.com npm run dev
const api = createApi(memoryAdapter(), { adminEmails: (process.env.ADMIN_EMAILS ?? "").split(",") });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname.startsWith("/api/")) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const response = await api(
      new Request(url, {
        method: req.method,
        headers: req.headers,
        body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks),
      }),
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
    return;
  }

  let path = url.pathname;
  if (/^\/e\/[^/]+\/admin\/?$/.test(path)) path = "/admin.html";
  else if (/^\/e\/[^/]+\/?$/.test(path)) path = "/event.html";
  else if (path === "/") path = "/index.html";
  else if (/^\/(new|login|account|site-admin|privacy)\/?$/.test(path)) path = `/${path.replace(/\//g, "")}.html`;

  const file = normalize(join(PUBLIC, path));
  if (!file.startsWith(PUBLIC)) return void res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": `${TYPES[extname(file)] ?? "application/octet-stream"}; charset=utf-8` });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(PORT, () => console.log(`Secret Santa running at http://localhost:${PORT}`));
