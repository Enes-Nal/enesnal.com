---
title: Our site got slower when we left Replit. Here’s why.
date: 2026-12-08
summary: Moving off a platform is easy. Noticing what it quietly did for you is not.
---

In November I moved all five of Well-X’s apps off Replit and onto a server we run ourselves. A day after WellNova Mobility’s store went across, the team told me the same thing: the site felt slower.

They were right. Here is what was going on, and what fixed it.

## Measure before guessing

The first instinct is to blame the new server. It was barely working: load around 0.1, plenty of memory. So I measured the page instead, from a normal laptop on a normal connection, and logged how long each request took on the server.

Four things stood out.

- **Every product photo took about a second.** Each image request made three trips to object storage back to back: does it exist, what is it, then the bytes. On Replit a CDN sat in front and hid that. On our box, 892 image requests in twelve hours had a median of 1,011 ms.
- **One JavaScript bundle held every page.** The public site and about 80 staff portal pages shipped as a single 4.3 MB file.
- **The homepage preloaded 7 MB of PNGs.** React 19 adds a `<link rel="preload">` for every image that isn’t lazy, and many of ours were 2 to 4.5 MB each.
- **The server is far away.** Our box is in Germany. Replit’s edge was close to our customers in Arizona and California.

## What changed

**A small image cache in the server.** Public images now live in memory once they’re fetched, are rechecked by ETag every few minutes, and are dropped the moment someone uploads a new one. Browsers get proper `304 Not Modified` answers. A warm product photo went from 1.1 to 1.4 seconds down to 0.17 s.

**Portal pages load on demand.** Each staff page is its own chunk now, fetched in the background once the portal opens. Customers never download the admin.

**WebP copies of every image.** The build makes a `.webp` next to each PNG and serves it when the browser accepts it. 114 copies, most of them a tenth of the size.

**Real HTML first.** The homepage used to flash its heading, go blank while the app booted, then render again. Now the server sends the prerendered page for each public URL, so the first thing you see is the real one.

Later we also put Cloudflare in front, which handles the distance problem for anything cacheable.

## The numbers

| | Before | After |
|---|---|---|
| Homepage load | 2.9 s | 1.5 s |
| First paint | 2.1 s | 1.5 s |
| Homepage weight | 8.6 MB | 1.07 MB |
| Warm product photo | 1.1–1.4 s | 0.17 s |

## What I’d tell myself before the move

A hosted platform does a lot of quiet work for you: a CDN, compression, someone else’s idea of caching. When you leave, write down what it did, not just what you deployed. Then measure the old site before you switch it off, so “it feels slower” has a number to compare against.
