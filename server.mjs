// Production server for enesnal.com (runs in Docker on the Coolify server).
// It does what Vercel did: clean URLs (/blog/post serves blog/post.html and
// /page.html redirects to /page), the cache headers from vercel.json, and the
// functions in api/. Activity and tweet answers are cached in memory like Vercel's edge did.
// Usage: node server.mjs   (PORT defaults to 3000, ROOT to ./public)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const root = path.resolve(here, process.env.ROOT || "public");
const port = Number(process.env.PORT) || 3000;

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf",
};
const compressible = new Set([".html", ".css", ".js", ".mjs", ".json", ".svg", ".txt", ".xml", ".webmanifest"]);

// Same rules as vercel.json
const IMMUTABLE = "public, max-age=31536000, immutable";
function cacheControl(rel) {
  if (rel.startsWith("assets/fonts/")) return IMMUTABLE;
  if (rel.startsWith("assets/")) return "public, max-age=86400, stale-while-revalidate=604800";
  if (/^(styles\.css|app\.js|banner\.js|experiments\.js)$/.test(rel)) return IMMUTABLE;
  return "public, max-age=0, must-revalidate";
}

// ---------- static files ----------

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };

function resolve(urlPath) {
  let clean;
  try { clean = path.normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, ""); } catch { return null; }
  if (clean.split(/[/\\]/).some((part) => part.startsWith("."))) return null; // no dotfiles
  const base = path.join(root, clean);
  if (base !== root && !base.startsWith(root + path.sep)) return null;
  for (const p of [base, base + ".html", path.join(base, "index.html")]) if (isFile(p)) return p;
  return null;
}

// Files never change inside a running container, so read and compress each one once.
const files = new Map();
function load(file) {
  let f = files.get(file);
  if (f) return f;
  const body = fs.readFileSync(file);
  const ext = path.extname(file).toLowerCase();
  const rel = path.relative(root, file).split(path.sep).join("/");
  const stat = fs.statSync(file);
  f = {
    body, rel,
    type: types[ext] || "application/octet-stream",
    etag: `"${stat.size.toString(36)}-${Math.floor(stat.mtimeMs).toString(36)}"`,
    modified: stat.mtime.toUTCString(),
    zip: compressible.has(ext) && body.length > 1024,
    br: null, gz: null,
  };
  if (body.length < 4 * 1024 * 1024) files.set(file, f);
  return f;
}

function encoded(f, accept) {
  if (!f.zip) return null;
  if (/\bbr\b/.test(accept)) {
    f.br ??= zlib.brotliCompressSync(f.body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } });
    return ["br", f.br];
  }
  if (/\bgzip\b/.test(accept)) {
    f.gz ??= zlib.gzipSync(f.body, { level: 9 });
    return ["gzip", f.gz];
  }
  return null;
}

function sendFile(req, res, file, status = 200) {
  const f = load(file);
  const headers = {
    "Content-Type": f.type,
    "Cache-Control": status === 200 ? cacheControl(f.rel) : "public, max-age=0, must-revalidate",
    "ETag": f.etag,
    "Last-Modified": f.modified,
    "X-Content-Type-Options": "nosniff",
  };
  if (f.zip) headers["Vary"] = "Accept-Encoding";
  if (status === 200 && req.headers["if-none-match"] === f.etag) {
    res.writeHead(304, headers);
    return res.end();
  }
  let body = f.body;
  const enc = encoded(f, String(req.headers["accept-encoding"] || ""));
  if (enc) { headers["Content-Encoding"] = enc[0]; body = enc[1]; }
  headers["Content-Length"] = body.length;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}

const NOT_FOUND = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Not found</title><style>body{font:15px/1.5 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#fff;color:#111}
@media(prefers-color-scheme:dark){body{background:#0a0a0a;color:#eee}}a{color:inherit}</style>
<main><p>404: this page does not exist. <a href="/">Go home</a></p></main>`;

// ---------- api/ functions, with a small in-memory cache ----------

// Gives a Vercel-style (req, res) pair to the handler and collects what it sends.
function runHandler(handler, req) {
  return new Promise((done, fail) => {
    const out = { status: 200, headers: {}, body: "" };
    const res = {
      setHeader(k, v) { out.headers[k.toLowerCase()] = String(v); return res; },
      status(code) { out.status = code; return res; },
      json(data) { out.headers["content-type"] = "application/json; charset=utf-8"; out.body = JSON.stringify(data); done(out); return res; },
      send(data) { out.body = typeof data === "string" ? data : JSON.stringify(data); done(out); return res; },
      end(data) { out.body = data ? String(data) : ""; done(out); return res; },
    };
    Promise.resolve().then(() => handler(req, res)).catch(fail);
  });
}

// How long Vercel's edge would have kept the answer: s-maxage and stale-while-revalidate.
function ttl(cc = "") {
  const fresh = Number(cc.match(/s-maxage=(\d+)/)?.[1] || 0);
  const stale = Number(cc.match(/stale-while-revalidate=(\d+)/)?.[1] || 0);
  return { fresh: fresh * 1000, stale: stale * 1000 };
}

const apis = new Map();
for (const name of ["activity", "tweet"]) {
  const file = path.join(here, "api", `${name}.js`);
  if (fs.existsSync(file)) apis.set(`/api/${name}`, { handler: require(file), cached: null, pending: null });
}

// Never cached: every request reads or changes the visitor total
const visitors = require(path.join(here, "api", "visitors.js"));

function refresh(api, req) {
  api.pending ??= runHandler(api.handler, req)
    .then((out) => {
      const { fresh, stale } = ttl(out.headers["cache-control"]);
      api.cached = { out, freshUntil: Date.now() + fresh, staleUntil: Date.now() + fresh + stale };
      return out;
    })
    .finally(() => { api.pending = null; });
  return api.pending;
}

async function sendApi(req, res, api) {
  let out;
  const now = Date.now();
  const c = api.cached;
  if (c && now < c.freshUntil) out = c.out;
  else if (c && now < c.staleUntil) { out = c.out; refresh(api, req).catch(() => {}); }
  else {
    try { out = await refresh(api, req); }
    catch (err) { out = { status: 500, headers: { "content-type": "application/json" }, body: JSON.stringify({ error: String(err.message || err) }) }; }
  }
  const headers = { ...out.headers, "cache-control": "no-cache" };
  res.writeHead(out.status, headers);
  res.end(req.method === "HEAD" ? undefined : out.body);
}

// ---------- routing ----------

const server = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, "http://localhost"); } catch { res.writeHead(400); return res.end(); }
  const { pathname, search } = url;

  if (pathname === "/healthz") { res.writeHead(200, { "Content-Type": "text/plain" }); return res.end("ok"); }

  if (pathname === "/api/visitors") return visitors(req, res);
  const api = apis.get(pathname);
  if (api) return void sendApi(req, res, api);
  if (pathname.startsWith("/api/")) { res.writeHead(404, { "Content-Type": "application/json" }); return res.end('{"error":"not found"}'); }

  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, { Allow: "GET, HEAD" }); return res.end(); }

  // Like Vercel's cleanUrls: /page.html → /page, /blog/index.html → /blog
  if (pathname.endsWith(".html")) {
    const to = pathname.replace(/(index)?\.html$/, "").replace(/(.)\/$/, "$1") || "/";
    res.writeHead(308, { Location: to + search });
    return res.end();
  }

  const file = resolve(pathname);
  if (!file) {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" });
    return res.end(req.method === "HEAD" ? undefined : NOT_FOUND);
  }
  try { sendFile(req, res, file); }
  catch { if (!res.headersSent) res.writeHead(500); res.end(); }
});

server.keepAliveTimeout = 65_000;
server.listen(port, "0.0.0.0", () => console.log(`enesnal.com on :${port}, serving ${root}`));
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => server.close(() => process.exit(0)));
