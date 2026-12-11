// GET /api/activity
// Reads the public GitHub contribution calendar and returns it as JSON:
// { user, total, updated, days: [{ d: "2026-01-04", n: 3, l: 2 }, …] }
// Vercel caches the answer at the edge for 6 hours, so GitHub is asked at
// most a few times a day. The page falls back to /assets/activity.json.

const USER = "Enes-Nal";

function parse(html) {
  const days = new Map();
  const cell = /<td\b[^>]*class="ContributionCalendar-day"[^>]*>/g;
  for (const [tag] of html.matchAll(cell)) {
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const d = tag.match(/\bdata-date="([^"]+)"/)?.[1];
    const l = Number(tag.match(/\bdata-level="(\d)"/)?.[1] ?? 0);
    if (id && d) days.set(id, { d, n: 0, l });
  }
  const tip = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g;
  for (const [, id, text] of html.matchAll(tip)) {
    const day = days.get(id);
    const n = text.match(/^([\d,]+) contribution/);
    if (day && n) day.n = Number(n[1].replace(/,/g, ""));
  }
  const list = [...days.values()].sort((a, b) => (a.d < b.d ? -1 : 1));
  return {
    user: USER,
    total: list.reduce((s, x) => s + x.n, 0),
    updated: new Date().toISOString().slice(0, 10),
    days: list,
  };
}

async function handler(req, res) {
  try {
    const r = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: { "user-agent": "enesnal.com activity" },
    });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    const data = parse(await r.text());
    if (!data.days.length) throw new Error("empty calendar");
    res.setHeader("cache-control", "public, s-maxage=21600, stale-while-revalidate=86400");
    res.status(200).json(data);
  } catch (e) {
    res.setHeader("cache-control", "no-store");
    res.status(502).json({ error: String(e.message || e) });
  }
}

module.exports = handler;
module.exports.parse = parse;
