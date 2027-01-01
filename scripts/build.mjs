// Builds the static site from src/.
//   node scripts/build.mjs
// - src/pages/*.html → /<name>.html, each wrapped in the shared layout
// - src/blog/*.md    → /blog/<slug>.html, /blog/index.html (Writing) and /assets/posts.json
// - the home page's Writing rows come from the posts, newest first
// No dependencies. The output is plain static HTML that Vercel serves as is.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src");
const read = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
const write = (p, s) => {
  const out = path.join(ROOT, p);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, s);
  console.log("wrote", p);
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const partial = (name) => read(`partials/${name}.html`);

// One version for the CSS and scripts, from their contents. Pages ask for
// /app.js?v=<hash>, so browsers can keep these files for a year (vercel.json)
// and still get the new ones the moment a deploy changes them.
const hash = createHash("sha256");
for (const f of ["styles.css", "app.js", "banner.js", "experiments.js"]) hash.update(fs.readFileSync(path.join(ROOT, f)));
// The icons and screenshots too: app.js and versionImages() put the version on
// their addresses, so browsers and Cloudflare never show an old picture.
for (const dir of ["assets/marks", "assets/previews"]) {
  for (const f of fs.readdirSync(path.join(ROOT, dir)).sort()) hash.update(fs.readFileSync(path.join(ROOT, dir, f)));
}
const V = hash.digest("hex").slice(0, 10);
const versionImages = (html) => html.replace(/(src=")(\/assets\/(?:marks|previews)\/[^"?]+)(")/g, `$1$2?v=${V}$3`);

function layout(meta, body) {
  const vars = {
    title: meta.title ? `${meta.title} · Enes Nal` : "Enes Nal",
    ogTitle: meta.title || "Enes Nal",
    description: meta.description || "Software engineer and founder of ClipKit. Lead software engineer at Well-X.",
    canonical: `https://enesnal.com${meta.path || "/"}`,
    ogType: meta.ogType || "website",
    scripts: (meta.scripts || ["/app.js"]).map((s) => `<script src="${s}?v=${V}" defer></script>`).join("\n  "),
    bodyClass: meta.bodyClass || "",
    home: meta.path === "/" ? "true" : "false",
    v: V,
  };
  let html = partial("layout")
    .replace("{{> sprite}}", partial("sprite"))
    .replace("{{> identity}}", partial("identity"))
    .replace("{{> footer}}", partial("footer"))
    .replace("{{body}}", () => body);
  for (const [k, v] of Object.entries(vars)) html = html.replaceAll(`{{${k}}}`, k === "scripts" ? v : esc(v));
  return versionImages(html);
}

/* ---------- Markdown (the small subset the posts use) ---------- */
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(esc(c)) - 1}\u0000`);
  s = esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a class="link" href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/ -- /g, " – ");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}
function markdown(src) {
  const lines = src.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    const fence = l.match(/^```(\w*)/);
    if (fence) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      out.push(`<pre><code${fence[1] ? ` data-lang="${fence[1]}"` : ""}>${esc(code.join("\n"))}</code></pre>`);
      continue;
    }
    const h = l.match(/^(#{2,3})\s+(.*)/);
    if (h) {
      const id = h[2].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      out.push(`<h${h[1].length} id="${id}">${inline(h[2])}</h${h[1].length}>`);
      i++; continue;
    }
    if (/^---+$/.test(l)) { out.push("<hr>"); i++; continue; }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const [head, , ...rest] = rows;
      out.push(`<div class="table"><table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rest.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^>\s?/.test(l)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
      out.push(`<blockquote><p>${inline(q.join(" "))}</p></blockquote>`);
      continue;
    }
    if (/^(\s*[-*]|\s*\d+\.)\s+/.test(l)) {
      const ordered = /^\s*\d+\./.test(l);
      const items = [];
      while (i < lines.length && /^(\s*[-*]|\s*\d+\.)\s+/.test(lines[i])) {
        let item = lines[i++].replace(/^(\s*[-*]|\s*\d+\.)\s+/, "");
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) item += " " + lines[i++].trim();
        items.push(`<li>${inline(item)}</li>`);
      }
      out.push(`<${ordered ? "ol" : "ul"}>${items.join("")}</${ordered ? "ol" : "ul"}>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|```|>|\||\s*[-*]\s|\s*\d+\.\s|---+$)/.test(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}
function frontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return [{}, src];
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^"(.*)"$/, "$1");
  }
  return [meta, src.slice(m[0].length)];
}

const monthYear = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const longDate = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/* ---------- Blog ---------- */
const posts = [];
const soon = [];
for (const f of fs.readdirSync(path.join(SRC, "blog")).filter((f) => f.endsWith(".md"))) {
  const [meta, body] = frontmatter(read(`blog/${f}`).replace(/\r/g, ""));
  const slug = f.replace(/\.md$/, "");
  if (meta.status === "soon") { soon.push({ title: meta.title }); continue; }
  if (meta.status === "draft") continue;
  const words = body.split(/\s+/).filter(Boolean).length;
  posts.push({ slug, title: meta.title, date: meta.date, summary: meta.summary || "", minutes: Math.max(1, Math.round(words / 230)), html: markdown(body) });
}
posts.sort((a, b) => (a.date < b.date ? 1 : -1));

const row = (p) => `<li class="row">
              <a class="row-name row-link" href="/blog/${p.slug}">${esc(p.title)}</a>
              <span class="leader" aria-hidden="true"></span>
              <span class="row-date"><time datetime="${p.date}">${monthYear(p.date)}</time></span>
              <svg class="row-arrow" aria-hidden="true"><use href="#i-arrow"/></svg>
            </li>`;
const soonRow = (s) => `<li class="row is-soon">
              <span class="row-name muted">${esc(s.title)}</span>
              <span class="leader" aria-hidden="true"></span>
              <span class="soon">Soon</span>
            </li>`;

for (const p of posts) {
  const i = posts.indexOf(p);
  const next = posts[i - 1], prev = posts[i + 1];
  const body = `<article class="post arrive" style="--arrive-index:1">
      <a class="back link quiet" href="/blog"><svg class="ic" aria-hidden="true"><use href="#i-back"/></svg>Writing</a>
      <header class="post-head">
        <h1>${esc(p.title)}</h1>
        <p class="post-meta"><time datetime="${p.date}">${longDate(p.date)}</time> · ${p.minutes} min read</p>
      </header>
      <div class="prose">
${p.html}
      </div>
      <nav class="post-nav" aria-label="More writing">
        ${prev ? `<a class="post-nav-item" href="/blog/${prev.slug}"><small>Older</small><b>${esc(prev.title)}</b></a>` : "<span></span>"}
        ${next ? `<a class="post-nav-item right" href="/blog/${next.slug}"><small>Newer</small><b>${esc(next.title)}</b></a>` : "<span></span>"}
      </nav>
    </article>`;
  write(`blog/${p.slug}.html`, layout({ title: p.title, description: p.summary, path: `/blog/${p.slug}`, ogType: "article" }, body));
}

const byYear = {};
for (const p of posts) (byYear[p.date.slice(0, 4)] ||= []).push(p);
const blogIndex = `<section class="page-head arrive" style="--arrive-index:1">
      <h1>Writing</h1>
      <p>Notes from building ClipKit, running a handful of business sites, and making the web feel nice.</p>
    </section>
    ${Object.keys(byYear).sort().reverse().map((y, k) => `<section class="block arrive" style="--arrive-index:${k + 2}" aria-label="${y}">
      <div class="block-head"><h2>${y}</h2><span class="count">${String(byYear[y].length).padStart(2, "0")}</span></div>
      <ul class="rows glide" data-glide>
            ${byYear[y].map((p) => row(p).replace('<span class="leader"', `<span class="row-meta">${esc(p.summary)}</span>\n              <span class="leader"`)).join("\n            ")}
            ${k === 0 ? soon.map(soonRow).join("\n            ") : ""}
      </ul>
    </section>`).join("\n    ")}`;
write("blog/index.html", layout({ title: "Writing", description: "Writing by Enes Nal.", path: "/blog" }, blogIndex));
write("assets/posts.json", JSON.stringify(posts.map(({ html, ...p }) => p)));

/* ---------- Pages ---------- */
const writingRows = [...posts.slice(0, 4).map(row), ...soon.slice(0, 2).map(soonRow)].join("\n            ");
for (const f of fs.readdirSync(path.join(SRC, "pages")).filter((f) => f.endsWith(".html"))) {
  let src = read(`pages/${f}`).replace(/\r/g, "");
  const m = src.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\n?/);
  const meta = m ? JSON.parse(m[1]) : {};
  if (m) src = src.slice(m[0].length);
  src = src.replace("{{writing}}", writingRows).replace("{{postCount}}", String(posts.length).padStart(2, "0"));
  write(f, layout(meta, src));
}
