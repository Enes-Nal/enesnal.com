---
title: Rebuilding this site, layer by layer
date: 2026-12-09
summary: One accent, a 40rem column, and a card that follows your cursor.
---

The old version of this site was a resume with animations. It said everything and nothing stood out. This one tries to do less, better.

## The rules

- **One column, 40rem wide.** Long enough for a sentence to breathe, short enough that your eyes never hunt for the next line.
- **Greys do the work.** Four steps of ink and four of surface, all in OKLCH so light and dark mode are the same design with the numbers flipped. There is one accent, a blue, and it only shows up where something is alive: the activity board, a focus ring, the caret in “coding agents”.
- **15px text.** Small, but with tight tracking and generous line height it reads calmer than 16px did.
- **No borders where a shade will do.** Cards are raised with a 1px inner hairline and a soft shadow that only exists in light mode.

## The card that follows you

Hover a row in Experience or Projects and a preview card comes along with your cursor. It isn’t glued to the pointer. It chases it on a spring, and it leans a little in the direction you’re moving:

```js
vx = (vx + (targetX - x) * 0.17) * 0.7;
x += vx;
rotation += (clamp(vx * 0.45, -6, 6) - rotation) * 0.2;
```

Move between rows and the same card stays open. The screenshot crossfades and the caption’s height animates to fit, so it feels like one object changing its mind rather than popups appearing and disappearing.

## Small things

- A single grey surface slides between whatever row you’re pointing at, instead of each row lighting up on its own.
- The header blurs what scrolls under it in nine layers, each a little stronger than the last, so there’s no hard edge.
- “Arizona” opens a little sky in Arizona time. The sun moves along its arc through the day, and at night you get the moon and stars.
- The activity board is my GitHub calendar, and a snake eats the lit squares. You can play it.

## No framework

It’s HTML, CSS and one script. A 200-line build step stitches the shared header and footer into each page and turns these posts from Markdown into HTML. Everything else is what your browser already knows how to do.
