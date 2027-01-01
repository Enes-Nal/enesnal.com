// Refreshes the two snapshots behind the activity board.
//   node scripts/activity-snapshot.cjs
// - assets/gitlab.json: GitLab contributions per day, as { "2026-12-30": 21, … }.
//   Most of that work is in private projects, so it is read with the signed-in
//   `glab` CLI. Only dates and counts are saved, never project names.
// - assets/activity.json: GitHub and GitLab together, the fallback the page uses
//   when /api/activity is not there (local preview) or fails.
const fs = require("node:fs");
const path = require("node:path");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { parse, merge } = require("../api/activity.js");

const run = promisify(execFile);
const assets = path.join(__dirname, "..", "assets");
const GITLAB_ID = 8760066;
// Not contributions: membership changes and deleted branches
const SKIP = new Set(["joined", "left", "expired", "deleted"]);
const arizona = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Phoenix" });

async function gitlab(firstDay) {
  const after = new Date(Date.parse(firstDay) - 864e5).toISOString().slice(0, 10);
  const counts = {};
  for (let page = 1; ; page += 6) {
    const pages = await Promise.all([...Array(6)].map((_, i) =>
      run("glab", ["api", `users/${GITLAB_ID}/events?after=${after}&per_page=100&page=${page + i}`], { maxBuffer: 64e6 })
        .then((r) => JSON.parse(r.stdout))));
    for (const e of pages.flat()) {
      if (SKIP.has(e.action_name)) continue;
      const d = arizona.format(new Date(e.created_at));
      counts[d] = (counts[d] || 0) + 1;
    }
    if (pages.some((p) => p.length < 100)) return Object.fromEntries(Object.entries(counts).sort());
  }
}

(async () => {
  const r = await fetch("https://github.com/users/Enes-Nal/contributions", {
    headers: { "user-agent": "enesnal.com activity" },
  });
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const github = parse(await r.text());
  const lab = await gitlab(github.days[0].d);
  const data = merge(github, lab);
  fs.writeFileSync(path.join(assets, "gitlab.json"), JSON.stringify(lab));
  fs.writeFileSync(path.join(assets, "activity.json"), JSON.stringify(data));
  console.log(`${data.days.length} days, ${data.total} contributions (GitHub ${data.github}, GitLab ${data.gitlab})`);
})().catch((err) => { console.error(err.message); process.exit(1); });
