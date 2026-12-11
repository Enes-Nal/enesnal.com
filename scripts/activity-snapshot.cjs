// Refreshes assets/activity.json, the fallback the page uses when
// /api/activity is not there (local preview) or fails.
//   node scripts/activity-snapshot.cjs
const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("../api/activity.js");

(async () => {
  const r = await fetch("https://github.com/users/Enes-Nal/contributions", {
    headers: { "user-agent": "enesnal.com activity" },
  });
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const data = parse(await r.text());
  const out = path.join(__dirname, "..", "assets", "activity.json");
  fs.writeFileSync(out, JSON.stringify(data));
  console.log(`${data.days.length} days, ${data.total} contributions → ${out}`);
})();
