# enesnal.com

Personal site of Enes Nal. Plain HTML, CSS and JavaScript with a tiny zero-dependency build step. Hosted on the Hetzner server through Coolify (app `enesnal`): `Dockerfile` runs `server.mjs`, a zero-dependency Node server that does clean URLs, the cache headers and the `api/` functions. The server checks `main` every minute and redeploys when it changes.

- `src/`: the source. Edit here, never the generated HTML.
  - `src/partials/`: layout, icon sprite, identity header, footer
  - `src/pages/`: the home page and the experiments page
  - `src/blog/*.md`: posts with `title`, `date`, `summary` frontmatter (`status: soon` lists it as coming soon, `status: draft` hides it)
- `scripts/build.mjs`: turns `src/` into `index.html`, `experiments.html`, `blog/*.html` and `assets/posts.json`
- `styles.css`, `app.js`, `experiments.js`: styles and behaviour
- `banner.js`: the dotted banner, drawn in a Web Worker so it never slows the page
- `assets/fonts/`: Geist and Geist Mono, served from the site
- `demos/`: standalone demo pages embedded by the experiments page
- `server.mjs`: the production server (clean URLs like Vercel's `cleanUrls`, cache headers, brotli/gzip, `/api/*` with an in-memory cache standing in for Vercel's edge cache)
- `api/activity.js`: function that adds up the GitHub and GitLab contribution calendars (cached 6 h). GitLab's public calendar stays empty until "Include private contributions on my profile" is on, so until then its days come from `assets/gitlab.json`
- `api/tweet.js`: function that returns the latest post from @enescreates if it is under an hour old, for the status island (cached 5 min at the edge). Needs `X_BEARER_TOKEN` set in Coolify → enesnal → Environment Variables; without it the island simply never shows a post. `X_USER_ID` is optional.
- `api/visitors.js`: the total visitors shown under the intro and in the footer. Each browser counts once; no IP addresses are stored. The total is kept in `/data/visitors.json`, so Coolify → enesnal → Persistent Storage needs a volume mounted at `/data`, or the count restarts at zero on every deploy.
- `assets/activity.json`: fallback snapshot; refresh it and `assets/gitlab.json` with `node scripts/activity-snapshot.cjs`
- `assets/previews/`: 960×480 screenshots used by the hover cards
- `DESIGN.md`: the design system

Build and run locally (the activity board falls back to the snapshot):

```bash
node scripts/build.mjs
node scripts/serve.mjs   # clean URLs like Vercel, on :4321
TWEET_DEMO=1 node scripts/serve.mjs   # same, with a sample post in the island
```

The generated files are committed and served as they are. Run the build before you commit: it also stamps pages with a hash of the CSS and scripts (`/app.js?v=…`), which lets the server cache those files for a year (`vercel.json` keeps the same rules for the old Vercel project). Pages are prerendered when a link to them is hovered (speculation rules in the layout).
