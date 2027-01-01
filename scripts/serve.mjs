// Local dev server that matches Vercel's cleanUrls: /blog/post serves blog/post.html,
// /blog serves blog/index.html. /api/activity is not emulated, so the board uses the snapshot.
// Usage: node scripts/serve.mjs [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const visitors = createRequire(import.meta.url)("../api/visitors.js"); // counts into .data/ locally

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.argv[2]) || 4321;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain",
};

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };

function resolve(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, "");
  const base = path.join(root, clean);
  if (!base.startsWith(root)) return null;
  for (const p of [base, base + ".html", path.join(base, "index.html")]) if (isFile(p)) return p;
  return null;
}

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname === "/api/visitors") return visitors(req, res);
  // /api/tweet needs X credentials, so locally it answers with nothing,
  // or with a sample post when started as: TWEET_DEMO=1 node scripts/serve.mjs
  if (pathname === "/api/tweet") {
    const tweet = process.env.TWEET_DEMO ? {
      id: "demo", url: "https://x.com/enescreates",
      text: "Shipped word-timed captions in ClipKit today. Clip the last 30 seconds and the words land on the beat.",
      at: new Date(Date.now() - 12 * 60000).toISOString(),
    } : null;
    res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ tweet }));
  }
  // Like Vercel: /page.html redirects to /page
  if (pathname.endsWith(".html")) {
    const to = pathname.replace(/(index)?\.html$/, "").replace(/(.)\/$/, "$1") || "/";
    res.writeHead(308, { Location: to }); return res.end();
  }
  const file = resolve(pathname);
  if (!file) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("404: " + pathname); }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}`));
