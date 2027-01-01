// GET /api/activity
// Adds up the GitHub and GitLab contribution calendars and returns JSON:
// { user, total, github, gitlab, updated, days: [{ d: "2026-01-04", n: 3, l: 2 }, …] }
// GitLab's public calendar is empty until "Include private contributions on my
// profile" is on, so days it doesn't show come from assets/gitlab.json
// (scripts/activity-snapshot.cjs).
// Vercel caches the answer at the edge for 6 hours, so GitHub is asked at
// most a few times a day. The page falls back to /assets/activity.json.

const fs = require("node:fs");
const path = require("node:path");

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

// GitLab days as { "2026-12-30": 21 }: the saved snapshot, with live days on top.
async function gitlabDays() {
  let saved = {}, live = {};
  // In the container the assets are under public/
  for (const dir of ["../assets", "../public/assets"]) {
    try { saved = JSON.parse(fs.readFileSync(path.join(__dirname, dir, "gitlab.json"), "utf8")); break; } catch {}
  }
  try {
    const r = await fetch(`https://gitlab.com/users/${USER}/calendar.json`, {
      headers: { "user-agent": "enesnal.com activity" }, signal: AbortSignal.timeout(5000),
    });
    if (r.ok) live = await r.json();
  } catch {}
  const days = { ...saved };
  for (const [d, n] of Object.entries(live)) days[d] = Math.max(days[d] || 0, Number(n) || 0);
  return days;
}

// Adds the GitLab counts to GitHub's days and shades them again: four levels,
// split at the quartiles of the days that have anything.
function merge(github, lab) {
  const days = github.days.map(({ d, n }) => ({ d, n: n + (lab[d] || 0) }));
  const busy = days.map((x) => x.n).filter(Boolean).sort((a, b) => a - b);
  const cut = [0.25, 0.5, 0.75].map((q) => busy[Math.floor(busy.length * q)]);
  for (const x of days) x.l = x.n ? 1 + cut.filter((c) => x.n > c).length : 0;
  const total = days.reduce((s, x) => s + x.n, 0);
  return { ...github, total, github: github.total, gitlab: total - github.total, days };
}

async function handler(req, res) {
  try {
    const r = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: { "user-agent": "enesnal.com activity" },
    });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    const github = parse(await r.text());
    if (!github.days.length) throw new Error("empty calendar");
    const data = merge(github, await gitlabDays());
    res.setHeader("cache-control", "public, s-maxage=21600, stale-while-revalidate=86400");
    res.status(200).json(data);
  } catch (e) {
    res.setHeader("cache-control", "no-store");
    res.status(502).json({ error: String(e.message || e) });
  }
}

module.exports = handler;
module.exports.parse = parse;
module.exports.merge = merge;
