// GET  /api/visitors → { count }
// POST /api/visitors → counts a new visitor, then { count }
//
// The browser remembers that it was counted (localStorage) and only POSTs once.
// As a backstop, the same address and browser counts at most once a day. That
// list is hashed and lives in memory only; the disk holds nothing but the total.
//
// The total is in DATA_DIR/visitors.json. DATA_DIR must be persistent storage,
// or every deploy starts again from zero (see README.md).
const fs = require("node:fs");
const path = require("node:path");
const { createHash, randomBytes } = require("node:crypto");

const DIR = process.env.DATA_DIR || path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "visitors.json");
const DAY = 24 * 60 * 60 * 1000;
const MAX_SEEN = 50_000;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python|node/i;

const salt = randomBytes(16);
const seen = new Map(); // hash → when it was counted, oldest first

// Read from disk every time: during a deploy the old and new containers overlap.
function readCount() {
  let text;
  try { text = fs.readFileSync(FILE, "utf8"); }
  catch (err) { if (err.code === "ENOENT") return 0; throw err; }
  const { count } = JSON.parse(text);
  // A damaged file is an error, never a reason to start over at zero
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("visitors.json is damaged");
  return count;
}

function writeCount(count) {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({ count }));
  fs.renameSync(tmp, FILE);
}

function isNew(req) {
  const ua = String(req.headers["user-agent"] || "");
  if (!ua || BOT.test(ua)) return false;
  const site = req.headers["sec-fetch-site"];
  if (site && site !== "same-origin") return false;
  const now = Date.now();
  for (const [k, at] of seen) { if (now - at < DAY && seen.size < MAX_SEEN) break; seen.delete(k); }
  const ip = req.headers["cf-connecting-ip"] || String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress;
  const key = createHash("sha256").update(salt).update(`${ip}\n${ua}`).digest("base64");
  if (seen.has(key)) return false;
  return () => seen.set(key, now);
}

module.exports = (req, res) => {
  const send = (status, data, extra) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra });
    res.end(req.method === "HEAD" ? undefined : JSON.stringify(data));
  };
  if (!["GET", "HEAD", "POST"].includes(req.method)) return send(405, { error: "method not allowed" }, { Allow: "GET, HEAD, POST" });
  try {
    let count = readCount();
    const remember = req.method === "POST" && isNew(req);
    if (remember) { writeCount(++count); remember(); }
    send(200, { count });
  } catch (err) {
    console.error("visitors:", err.message);
    send(503, { error: "unavailable" });
  }
};
