# Design system

Base system taken from chroxify.com, plus a few components from sumitsharma.pro. Everything lives in `styles.css` as tokens on `:root`, and dark mode uses `light-dark()`.

## Foundations

| | Value |
|---|---|
| Font | Geist 400 / 500 (headings, names, links), Geist Mono for counts |
| Body | 15px / 1.6, letter-spacing -0.011em, color `--fg-3` |
| Measure | `--measure: 40rem`, gutter `clamp(1.25rem, 4vw, 2rem)` |
| Ink | `--fg-1` faint · `--fg-2` secondary · `--fg-3` body · `--fg-4` headings (OKLCH zinc) |
| Surfaces | `--background`, `--bg-1` raised, `--bg-2..4` fills and hairlines, `--bg-a*` / `--fg-a*` alpha steps |
| Accent | One blue, `--primary-4` (oklch 60% .215 256), with `--primary-a1..a4` for the activity scale |
| Radii | surface 1.25rem, card 1.125rem, nested 0.875rem, image 0.75rem, mark 7px, pill |
| Elevation | `--raised-shadow`: a 1px inset hairline plus soft drops in light mode only |
| Motion | `--ease-out (.23,1,.32,1)`, `--ease-emphasized (.22,1,.36,1)`; 120ms for state, 200ms for movement |

## Components

- **Identity**: photo avatar, name and role. It stays sticky and docks into a 9-layer progressive-blur header.
- **Inline preview link**: an 18px mark and a medium-weight name. After 180ms of hover (or focus, or a first tap on touch), it shows an 18rem card with a 2:1 screenshot, title, domain, note and chips. Cards shift so they stay in the viewport and flip upward near the bottom.
- **Arizona card**: a live sky in Arizona time, with a sun or moon on its arc, red rocks and a saguaro.
- **Rows**: mark, name, meta, a dotted leader, the date and an arrow that appears on hover. One `.glide-surface` slides between the hovered rows.
- **Pointer preview**: a single floating card follows the cursor over rows on spring physics. It leans with horizontal speed, crossfades between items and animates its caption height.
- **Segmented control**: a pill with a sliding thumb. It switches projects between List and Grid, and sets the look (System / Light / Dark). A theme change does a circular view-transition reveal from the button.
- **Activity board**: GitHub and GitLab contributions together (`/api/activity`). A snake eats contributions on its own, and "Play a round" lets you steer it with the arrow keys, WASD, a swipe or the on-screen pad.
- **Banner**: drifting gradient noise, ordered-dithered (Bayer 4×4) into 3px dots in `--primary-4`, fading out above the identity. It runs on the wall clock, so it carries on from page to page; it pauses off screen and stands still with reduced motion.
- **Status island**: a dark pill fixed at the top centre. It only reports what is happening on the site. At the top it names the page ("Home", "Writing", "4 min read"). Once you scroll it shrinks to a scroll-progress ring and briefly names each section, post heading or experiment you enter (hover shows it again). Hovering a link (or focusing it with the keyboard) shows its address, like a browser's status bar. It carries the site's notices: a post on X from the last hour (grows to two lines, stays while hovered, opens the post when pressed, once per visit), email copied, look changed, the snake's live score and game over. Otherwise pressing it goes back to the top. Call `say({ icon, text, sub, ms })` in `app.js` (`ms: 0` keeps it up until `hush()`).
- **Expandable role**: an experience row with a chevron. A click anywhere on the row opens its bullets with a `grid-template-rows` 0fr→1fr reveal; bullets blur in one after another and key phrases (`em.hl`) get a marker sweep.
- **Highlight rows**: rows with a tinted glyph mark (`.mark.tint`, colour from `--t`) whose preview cards are drawn in code (medal, certificate, avatars, speech bubbles).
- **Post**: back link, title, date and reading time, then `.prose` (headings, lists, code, quotes, tables) and an older/newer pair of cards.
- **Experiment**: a live stage (16:10, dark, ivory or plain) with a title, date, note and chips under it. Each demo starts only when it scrolls into view.
- **Hobby words**: each word has its own move: typing with a caret, a lifting wave, and shrinking.

## Rules

- Use only the tokens; no raw colors outside the generated preview frames and the sky.
- New hover visuals need a touch path (tap to open) and a keyboard path (focus).
- Respect `prefers-reduced-motion`: the snake starts paused, and there is no wave, blink or spring.
