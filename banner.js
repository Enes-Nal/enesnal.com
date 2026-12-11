/* Banner: slow-drifting gradient noise, ordered-dithered into dots.
   Runs in a Web Worker on an OffscreenCanvas, so drawing never competes
   with scrolling, hovering or typing on the page. Browsers without
   OffscreenCanvas load this as a plain script and app.js drives it.
   Time comes from the wall clock, so the pattern carries on across pages. */
(() => {
  const CELL = 4, DOT = 3, FRAME = 50; // ~20fps is plenty for a slow drift
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16);
  const P = new Uint8Array(512);
  { // fixed seed, so every page draws the same sky
    const p = [...Array(256).keys()]; let seed = 1337;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 255; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  }
  // 2D gradient (Perlin) noise, 0..1. Smoother than value noise: no grid-aligned edges.
  const GX = [1, -1, 1, -1, 1.41, -1.41, 0, 0], GY = [1, 1, -1, -1, 0, 0, 1.41, -1.41];
  const grad = (h, x, y) => GX[h & 7] * x + GY[h & 7] * y;
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const X = xi & 255, Y = yi & 255;
    const a = grad(P[P[X] + Y], xf, yf), b = grad(P[P[X + 1] + Y], xf - 1, yf);
    const c = grad(P[P[X] + Y + 1], xf, yf - 1), d = grad(P[P[X + 1] + Y + 1], xf - 1, yf - 1);
    const n = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    return n * .7 + .5;
  };
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const clock = () => Date.now() % 1e9;

  // One banner on one canvas (an OffscreenCanvas in the worker, a real one otherwise)
  function makeBanner(cv, onReady) {
    const ctx = cv.getContext("2d");
    let cols = 0, rows = 0, img, buf, rgb = 0, still = false, paused = false, timer = 0, shown = false;
    const draw = () => {
      if (!buf) return;
      const t = clock() / 1000, W = cv.width;
      buf.fill(0);
      const k = CELL / 460; // one noise unit is ~460px wide
      for (let j = 0; j < rows; j++) {
        const ny = j / rows;
        const fall = Math.pow(1 - ny, 2.1);
        if (fall * 1.45 < BAYER[0]) break; // nothing can light up below here
        const color = (Math.round(255 * (.5 + .5 * (1 - ny))) << 24) | rgb;
        const y = j * k * 1.9;
        for (let i = 0; i < cols; i++) {
          const x = i * k;
          // three octaves, each rotated so their grids never line up
          const f = noise(x + t * .03, y - t * .01) * .6
                  + noise((x * .87 - y * .5) * 2.1 - t * .045 + 7.3, (x * .5 + y * .87) * 2.1 + t * .018) * .27
                  + noise((x * .5 + y * .87) * 4.6 + 3.1, (y * .5 - x * .87) * 4.6 - t * .05) * .13;
          const d = smooth(.44, .62, f) * fall * 1.4 + fall * .05;
          if (d <= BAYER[((j & 3) << 2) | (i & 3)]) continue;
          let o = j * CELL * W + i * CELL;
          for (let r = 0; r < DOT; r++, o += W) { buf[o] = color; buf[o + 1] = color; buf[o + 2] = color; }
        }
      }
      ctx.putImageData(img, 0, 0);
      if (!shown) { shown = true; onReady(); }
    };
    const tick = () => { timer = 0; draw(); schedule(); };
    const schedule = () => { if (!timer && !still && !paused) timer = setTimeout(tick, FRAME); };
    return {
      // w, h in CSS px; color as 0xAABBGGRR without alpha
      set({ w, h, color, reduce, pause }) {
        if (color !== undefined) rgb = color;
        if (reduce !== undefined) still = reduce;
        if (pause !== undefined) paused = pause;
        if (w !== undefined && Math.ceil(w / CELL) !== cols || h !== undefined && Math.ceil(h / CELL) !== rows) {
          cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL);
          cv.width = cols * CELL; cv.height = rows * CELL;
          img = ctx.createImageData(cv.width, cv.height);
          buf = new Uint32Array(img.data.buffer);
        }
        if (paused) { clearTimeout(timer); timer = 0; return; }
        draw(); schedule();
      },
    };
  }

  if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
    let b;
    self.onmessage = ({ data }) => {
      if (data.canvas) b = makeBanner(data.canvas, () => self.postMessage("ready"));
      b?.set(data);
    };
  } else {
    self.makeBanner = makeBanner;
  }
})();
