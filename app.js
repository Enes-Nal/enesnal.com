(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover) and (pointer: fine)");
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ------------------------------------------------------------------
     Everything a preview can show, in one place
     ------------------------------------------------------------------ */
  const P = {
    clipkit: {
      name: "ClipKit", url: "https://clipkit.net", domain: "clipkit.net",
      mark: "/assets/marks/clipkit.png", img: "clipkit",
      note: "A free desktop app for stream clippers. Watch Twitch and Kick side by side, clip the last 30 seconds in one press, get captioned vertical videos.",
      chips: ["Free", "Twitch + Kick", "Windows · macOS · Linux"],
    },
    wellx: {
      name: "Well-X", url: "https://groupwellx.com", domain: "groupwellx.com",
      markSvg: "m-wellx", slides: ["taskflow", "easydrive", "wellnova", "mcs"],
      note: "A group of mobility and healthcare businesses. I design, build and run the web side of all of them.",
      chips: ["5 businesses", "Self-hosted", "Since 2024"],
    },
    hub: {
      name: "Well-X Group", url: "https://groupwellx.com", domain: "groupwellx.com",
      markSvg: "m-wellx", img: "taskflow",
      note: "The group’s home on the web, plus TaskFlow: the internal hub for tasks and affiliates.",
    },
    easydrive: {
      name: "Easy Drive", url: "https://easydrivemobilityrentals.com", domain: "easydrivemobilityrentals.com",
      mark: "/assets/marks/easydrive.svg", img: "easydrive",
      note: "Mobility scooter rentals delivered to hotels and homes around Phoenix, with live pricing and online booking.",
      chips: ["Online booking", "Partner portal", "Driver app"],
    },
    wellnova: {
      name: "WellNova Mobility", url: "https://www.wellnovamobility.com", domain: "wellnovamobility.com",
      mark: "/assets/marks/wellnova.png", img: "wellnova",
      note: "Wheelchairs, scooters, stairlifts and lift chairs, with a showroom and test drives.",
      chips: ["Store", "Showroom", "Rentals"],
    },
    mcs: {
      name: "Mobility Care Service", url: "https://mobilitycareservice.com", domain: "mobilitycareservice.com",
      mark: "/assets/marks/mcs.png", img: "mcs",
      note: "Certified technicians for wheelchair repair, stairlift installs, ramps and white-glove delivery.",
      chips: ["Repairs", "Installs", "Delivery"],
    },
    resume: {
      name: "Resume Match", url: "https://resumeai.enesnal.com", domain: "resumeai.enesnal.com",
      letter: "R", img: "resume",
      note: "Scores a resume against a job, cites the evidence, then rewrites the weak lines.",
      chips: ["React 19", "TypeScript", "LLMs"],
    },
    cozybxd: {
      name: "Cozybxd", url: "https://cozybxd.enesnal.com", domain: "cozybxd.enesnal.com",
      markSvg: "m-cozy", img: "cozybxd",
      note: "Group movie nights, tracked: shared watchlists, swipe voting, attendance and reviews.",
      chips: ["Next.js", "Supabase", "Postgres"],
    },
    filter: {
      name: "Disallowed Content", url: "https://github.com/Enes-Nal/Disallowed-Content", domain: "github.com",
      glyph: "i-bot", gen: "chat",
      note: "A Discord bot that deletes messages with banned words and warns the sender. Word lists live in slash commands.",
      chips: ["Discord", "Node.js"],
    },
    "wellnova-role": {
      name: "WellNova Mobility", url: "https://www.wellnovamobility.com", domain: "Intern Lead",
      mark: "/assets/marks/wellnova.png", img: "wellnova",
      note: "An AI voice agent that answers the phone, Make automations for leads, and a homepage that went from 8.6 MB to 1.1 MB.",
    },
    blacksmith: {
      name: "Black Smith Trade", domain: "2022 – 2024", mark: "/assets/marks/blacksmith.png", gen: "logo", tint: "oklch(55% .14 260)",
      note: "Pricing scripts, an inventory database and a faster sorting system for an online book seller.",
    },
    whitetulip: {
      name: "White Tulip Health", domain: "2020", mark: "/assets/marks/whitetulip.png", gen: "logo", tint: "oklch(70% .12 220)",
      note: "New pages for the foundation’s health webinars, and a full audit of the site.",
    },
    award: {
      name: "Congressional Award", domain: "Gold Medal", glyph: "i-award", gen: "medal",
      note: "The U.S. Congress’s award for young people. Around 300 of 46,000 participants reach Gold.",
    },
    ibm: {
      name: "Data Analysis with Python", url: "https://courses.cognitiveclass.ai/certificates/977bfa9b836d493f8ce954194eec64d2", domain: "IBM", glyph: "i-sparkle", gen: "cert",
      note: "IBM’s certificate in pandas, NumPy and the data analysis workflow around them.",
    },
    sema: {
      name: "Sema Foundation", domain: "2021 – 2024", glyph: "i-users", gen: "sema",
      note: "Group manager on the foundation’s youth council: planning events and running the group.",
    },
    lang: {
      name: "English · Turkish", domain: "Fluent", glyph: "i-globe", gen: "lang",
      note: "I grew up speaking both.",
    },
    "x-pill": { name: "Rolling pill", domain: "Experiment", glyph: "i-flask", img: "x-pill", note: "A slot that rolls through every site ClipKit takes, in each one’s colours." },
    "x-hill": { name: "Seek hill", domain: "Experiment", glyph: "i-flask", img: "x-hill", note: "A VOD’s seek bar as a hill of chat activity, with AI highlights on the peaks." },
    "x-glyphs": { name: "Clipping glyphs", domain: "Experiment", glyph: "i-flask", img: "x-glyphs", note: "54 tiny loops that scrub, cut and render on one canvas." },
    "x-tray": { name: "Tray and Render", domain: "Experiment", glyph: "i-flask", img: "x-tray", note: "A sunken tray, a raised pick, and a Render button with a ring and a glow." },
    asu: {
      name: "Arizona State", domain: "Class of 2027", glyph: "i-cap", gen: "asu",
      note: "B.S. in Computer Science on the software engineering track, with a 4.0 GPA.",
    },
    oss: {
      name: "Side projects", url: "https://github.com/Enes-Nal", domain: "github.com/Enes-Nal",
      glyph: "i-github", gen: "gh",
      note: "Small tools and experiments, most of them built in public.",
    },
  };

  const markHTML = (p, cls = "mark") =>
    p.mark ? `<img class="${cls}" src="${p.mark}" alt="" width="18" height="18">`
    : p.markSvg ? `<svg class="${cls}"><use href="#${p.markSvg}"/></svg>`
    : p.letter ? `<span class="${cls} glyph letter">${p.letter}</span>`
    : `<span class="${cls} glyph"><svg><use href="#${p.glyph}"/></svg></span>`;

  const shot = (name) => `<img src="/assets/previews/${name}.webp" alt="" width="960" height="480" decoding="async" loading="lazy">`;

  function frameHTML(k) {
    const p = P[k];
    if (p.img) return shot(p.img);
    if (p.slides) {
      return `<span class="slides">${p.slides.map((s, i) => shot(s).replace("<img", `<img${i ? "" : " data-on"}`)).join("")}<span class="dots">${p.slides.map((_, i) => `<i${i ? "" : " data-on"}></i>`).join("")}</span></span>`;
    }
    if (p.gen === "chat") {
      return `<span class="gen"><span class="gen-chat">
        <span class="msg"><i style="--c:oklch(76% .15 75)"></i><span>gg, that was close</span></span>
        <span class="msg bad"><i style="--c:oklch(65% .2 25)"></i><span>you’re all ████ at this</span></span>
        <span class="msg bot"><i style="--c:oklch(60% .2 256)"></i><span>Message removed: disallowed word.</span></span>
      </span></span>`;
    }
    if (p.gen === "logo") return `<span class="gen gen-logo" style="--tint:${p.tint}"><img src="${p.mark}" alt=""></span>`;
    if (p.gen === "medal") return `<span class="gen gen-medal"><svg viewBox="0 0 200 100" aria-hidden="true">
        <path d="M86 6h28l-6 34h-16Z" fill="#c8102e"/><path d="M94 6h12l-2 34h-8Z" fill="#fff"/><path d="M98 6h4l-.5 34h-3Z" fill="#1d4ed8"/>
        <circle cx="100" cy="62" r="26" fill="url(#gm)"/><circle cx="100" cy="62" r="20" fill="none" stroke="#fff6" stroke-width="1.5"/>
        <path d="m100 50 3.5 7.3 8 1.1-5.8 5.6 1.4 8-7.1-3.8-7.1 3.8 1.4-8-5.8-5.6 8-1.1Z" fill="#fff8e1"/>
        <defs><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#e5a823"/><stop offset="1" stop-color="#b7791f"/></linearGradient></defs>
        <g fill="#f5c542"><circle cx="54" cy="40" r="2"/><circle cx="148" cy="34" r="2.5"/><circle cx="160" cy="70" r="1.6"/><circle cx="42" cy="74" r="1.6"/></g></svg></span>`;
    if (p.gen === "cert") return `<span class="gen gen-cert"><span class="cert"><b>IBM</b><span>Certificate of completion</span><strong>Data Analysis with Python</strong><i></i></span></span>`;
    if (p.gen === "sema") return `<span class="gen gen-sema">${["oklch(72% .14 155)", "oklch(70% .13 75)", "oklch(66% .16 260)", "oklch(68% .16 330)", "oklch(74% .12 200)"].map((c, k) => `<i style="--c:${c};--k:${k}"></i>`).join("")}<span>Youth council</span></span>`;
    if (p.gen === "lang") return `<span class="gen gen-lang"><span class="bub">Hello</span><span class="bub tr">Merhaba</span></span>`;
    if (p.gen === "asu") return `<span class="gen gen-asu"><span>B.S. CS<small>Software engineering · 2027</small></span></span>`;
    if (p.gen === "gh") return `<span class="gen gen-gh"><span class="mini" data-mini>${"<i></i>".repeat(140)}</span></span>`;
    return "";
  }

  const titleHTML = (p) =>
    `<span class="card-title">${markHTML(p)}<b>${esc(p.name)}</b><span class="card-domain">${esc(p.domain || "")}</span></span>`;
  const chipsHTML = (p) => (p.chips ? `<span class="chips">${p.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</span>` : "");

  /* ------------------------------------------------------------------
     Look (system / light / dark) with a circular reveal
     ------------------------------------------------------------------ */
  const root = document.documentElement;
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const effective = () => root.dataset.theme || (dark.matches ? "dark" : "light");
  const lookSeg = $(".seg.theme");

  function applyLook(look) {
    if (look === "system") delete root.dataset.theme; else root.dataset.theme = look;
    store.set("look", look);
    $$("button", lookSeg).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.look === look)));
    placeSeg(lookSeg);
  }
  lookSeg.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-look]");
    if (!b) return;
    const before = effective();
    const L = { system: ["system", "Matching your system"], light: ["sun", "Light mode"], dark: ["moon", "Dark mode"] }[b.dataset.look];
    const run = () => { applyLook(b.dataset.look); say({ icon: L[0], text: L[1], ms: 1500 }); };
    if (!document.startViewTransition || reduce.matches) return run();
    const after = b.dataset.look === "system" ? (dark.matches ? "dark" : "light") : b.dataset.look;
    if (after === before) return run();
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(run).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 560, easing: "cubic-bezier(.22, 1, .36, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  });

  /* ------------------------------------------------------------------
     Glide: one surface slides between hovered items
     ------------------------------------------------------------------ */
  function makeSurface(container) {
    const s = document.createElement(container.tagName === "UL" ? "li" : "span");
    s.className = "glide-surface";
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("role", "presentation");
    container.prepend(s);
    return s;
  }
  function placeSurface(s, container, el, instant) {
    const c = container.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (instant) s.style.setProperty("--glide", "0s");
    s.style.translate = `${r.left - c.left}px ${r.top - c.top}px`;
    s.style.width = `${r.width}px`;
    s.style.height = `${r.height}px`;
    if (instant) { s.getBoundingClientRect(); s.style.removeProperty("--glide"); }
  }
  function hoverGlide(container, sel) {
    const s = makeSurface(container);
    let cur = null;
    const set = (it) => {
      if (it === cur) return;
      const first = !cur;
      cur?.removeAttribute("data-highlighted");
      cur = it;
      if (!it) { s.removeAttribute("data-on"); return; }
      it.setAttribute("data-highlighted", "");
      placeSurface(s, container, it, first);
      s.setAttribute("data-on", "");
    };
    container.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const it = e.target.closest(sel);
      if (it && container.contains(it)) set(it);
    });
    container.addEventListener("pointerleave", () => set(null));
    if ("ResizeObserver" in window) new ResizeObserver(() => cur && placeSurface(s, container, cur)).observe(container);
    container.addEventListener("focusin", (e) => { const it = e.target.closest(sel); if (it && e.target.matches(":focus-visible")) set(it); });
    container.addEventListener("focusout", (e) => { if (!container.contains(e.relatedTarget)) set(null); });
  }
  $$(".rows.glide").forEach((ul) => hoverGlide(ul, ".row"));

  /* Experience: a role opens to show what I did there */
  $$(".row.xp .row-toggle").forEach((btn) => {
    const row = btn.closest(".row");
    btn.addEventListener("click", () => {
      const open = !row.hasAttribute("data-open");
      row.toggleAttribute("data-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  hoverGlide($(".identity-contacts"), ".icon-btn");

  function placeSeg(seg, instant) {
    const s = seg.querySelector(".glide-surface") || makeSurface(seg);
    const on = seg.querySelector('[aria-checked="true"]');
    if (on) placeSurface(s, seg, on, instant);
  }

  /* ------------------------------------------------------------------
     Banner: slow-drifting value noise, ordered-dithered into dots.
     Time comes from the wall clock, so the pattern carries on across pages.
     ------------------------------------------------------------------ */
  const banner = $(".banner");
  if (banner) {
    const cv = $("canvas", banner), ctx = cv.getContext("2d");
    const CELL = 4, DOT = 3;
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
    let cols = 0, rows = 0, img, buf, rgb = 0, shown = false, visible = true, raf = 0, last = 0;

    const readColor = () => {
      const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      c.fillStyle = getComputedStyle(banner).color; c.fillRect(0, 0, 1, 1);
      const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
      rgb = (b << 16) | (g << 8) | r;
    };
    const size = () => {
      const w = banner.clientWidth, h = banner.clientHeight;
      cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL);
      cv.width = cols * CELL; cv.height = rows * CELL;
      img = ctx.createImageData(cv.width, cv.height);
      buf = new Uint32Array(img.data.buffer);
    };
    const draw = (now) => {
      const t = now / 1000, W = cv.width;
      buf.fill(0);
      const k = CELL / 460; // one noise unit is ~460px wide
      for (let j = 0; j < rows; j++) {
        const ny = j / rows;
        const fall = Math.pow(1 - ny, 2.1);
        const alpha = Math.round(255 * (.5 + .5 * (1 - ny)));
        const color = (alpha << 24) | rgb;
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
      if (!shown) { shown = true; banner.setAttribute("data-ready", ""); }
    };
    const clock = () => Date.now() % 1e9; // wall clock: the drift continues from page to page
    const loop = (now) => {
      raf = 0;
      if (!visible || document.hidden || reduce.matches) return;
      if (now - last > 50) { last = now; draw(clock()); } // ~20fps is plenty for a slow drift
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    readColor(); size(); draw(clock());
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(banner);
    document.addEventListener("visibilitychange", kick);
    reduce.addEventListener?.("change", () => { draw(clock()); kick(); });
    let rs = 0;
    addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => { if (Math.ceil(banner.clientWidth / CELL) !== cols) { size(); draw(clock()); } }, 120); });
    // Recolour when the look changes (light-dark() resolves per theme)
    const recolor = () => requestAnimationFrame(() => { readColor(); draw(clock()); });
    new MutationObserver(recolor).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    dark.addEventListener?.("change", recolor);
    kick();
  }

  /* ------------------------------------------------------------------
     Status island: a dark pill hanging from the top of the page that only
     reports what is happening on the site. What it shows, most important
     first:
       link   the address of the link under the pointer (or keyboard focus)
       note   a notice: a fresh post on X, email copied, look changed,
              the snake's score
       where  the section you just entered (and on hover)
       dot    a scroll-progress ring once you have scrolled
       rest   the page you are on
     Pressing it opens the post it is showing, or goes back to the top.
     ------------------------------------------------------------------ */
  const island = $(".island"), announce = $("[data-announce]");
  const ISL_ICON = {
    tick: '<i class="isl-tick"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg></i>',
    sun: '<svg class="ic"><use href="#i-sun"/></svg>',
    moon: '<svg class="ic"><use href="#i-moon"/></svg>',
    system: '<svg class="ic"><use href="#i-system"/></svg>',
    x: '<svg class="ic"><use href="#i-x"/></svg>',
    game: '<svg class="ic" viewBox="0 0 16 16" fill="currentColor"><rect x="2" y="7" width="3" height="3" rx=".8"/><rect x="5.5" y="7" width="3" height="3" rx=".8"/><rect x="9" y="7" width="3" height="3" rx=".8"/><rect x="9" y="3.5" width="3" height="3" rx=".8"/></svg>',
  };
  let say = () => {}, hush = () => {};
  if (island) {
    let state = "", hold = 0, near = false, note = null, link = null, here = null, flash = false, flashT = 0;
    const part = (k) => island.querySelector(`[data-for="${k}"]`);
    const whereEl = $("[data-where]", island), whereSub = $("[data-where-sub]", island), urlEl = $("[data-url]", island);

    // What the page is, for the resting state
    const minutes = $(".post-meta")?.textContent.match(/(\d+) min read/);
    $("[data-page]", island).textContent = minutes ? `${minutes[1]} min read`
      : root.dataset.home === "true" ? "Home" : ($(".page-head h1")?.textContent.trim() || "");

    // Landmarks to name while scrolling: home sections, post headings, experiments
    const marks = $$("main section[aria-labelledby], .prose h2, article.exp").map((el) => {
      const h = el.matches("h2") ? el : $("h2", el);
      const count = el.querySelector(".count")?.textContent.trim();
      return { el, label: h ? h.textContent.trim() : "", sub: count ? String(+count) : "" };
    }).filter((m) => m.label);

    const scrolled = () => scrollY > 40;
    const pick = () => link ? "link" : note ? "note"
      : scrolled() ? ((flash || near) && here ? "where" : "dot") : "rest";
    const show = (s) => {
      state = s; island.dataset.state = s;
      const p = part(s);
      island.style.setProperty("--isl-w", p.offsetWidth + "px");
      island.style.setProperty("--isl-h", Math.max(34, p.offsetHeight) + "px");
    };
    const render = () => { const s = pick(); if (s !== state) show(s); };
    const tell = (t) => { if (announce) { announce.textContent = ""; requestAnimationFrame(() => (announce.textContent = t)); } };

    const progress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      island.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    };
    const locate = () => {
      const line = innerHeight * .35;
      let now = null;
      if (scrolled()) for (const m of marks) if (m.el.getBoundingClientRect().top < line) now = m;
      if (now === here) return;
      here = now;
      if (here) {
        whereEl.textContent = here.label;
        whereSub.textContent = here.sub; whereSub.hidden = !here.sub;
        flash = true; clearTimeout(flashT);
        flashT = setTimeout(() => { flash = false; render(); }, 1600);
        if (state === "where") show("where"); // re-measure for the new label
      }
      render();
    };

    // Notices. ms 0 keeps it up until hush(); href makes the island open it.
    say = ({ icon = "tick", text, sub = "", ms = 1900, href = "" }) => {
      clearTimeout(hold);
      note = { href, ms };
      part("note").innerHTML = `${ISL_ICON[icon] || ""}<span class="isl-text${href ? " tall" : ""}">${esc(text)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}`;
      if (state === "note") show("note"); else render();
      tell(sub ? `${text}, ${sub}` : text);
      if (ms) hold = setTimeout(hush, ms);
    };
    hush = () => {
      clearTimeout(hold);
      if (note?.href && near) { hold = setTimeout(hush, 900); return; } // keep a post up while it is being read
      note = null; render();
    };

    // The address of whatever link is under the pointer, like a browser's status bar
    const address = (a) => {
      const u = new URL(a.href, location.href);
      if (u.protocol === "mailto:") return decodeURIComponent(u.pathname);
      const host = u.origin === location.origin ? "enesnal.com" : u.host.replace(/^www\./, "");
      return host + (u.pathname === "/" ? "" : u.pathname.replace(/\/$/, "")) + (u.origin === location.origin ? u.hash : "");
    };
    let over = null, linkT = 0;
    const point = (a) => {
      if (a === over) return;
      over = a; clearTimeout(linkT);
      linkT = setTimeout(() => {
        link = a ? address(a) : null;
        if (link) { urlEl.textContent = link; if (state === "link") show("link"); }
        render();
      }, a ? 90 : 120);
    };
    const linkOf = (t) => t.closest?.("a[href]:not(.skip-link)");
    document.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") point(linkOf(e.target)); });
    document.addEventListener("focusin", (e) => { const a = linkOf(e.target); if (a?.matches(":focus-visible")) point(a); });
    document.addEventListener("focusout", () => point(null));
    addEventListener("blur", () => point(null));

    progress(); show(pick());
    document.fonts?.ready.then(() => show(state));
    addEventListener("scroll", () => { progress(); locate(); }, { passive: true });
    addEventListener("resize", progress);
    island.addEventListener("click", () => {
      if (state === "note" && note?.href) return void open(note.href, "_blank", "noopener");
      if (scrolled()) scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
    });
    const hover = (v) => () => { near = v; render(); };
    island.addEventListener("pointerenter", hover(true));
    island.addEventListener("pointerleave", hover(false));
    island.addEventListener("focus", hover(true));
    island.addEventListener("blur", hover(false));

    // A post on X from the last hour shows once per visit (see api/tweet.js)
    const ago = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m}m ago` : "1h ago"; };
    fetch("/api/tweet").then((r) => (r.ok ? r.json() : null)).then((d) => {
      const t = d?.tweet;
      if (!t) return;
      const age = Date.now() - Date.parse(t.at);
      if (!(age < 3600e3)) return;
      try { if (sessionStorage.getItem("tweet-seen") === t.id) return; sessionStorage.setItem("tweet-seen", t.id); } catch {}
      setTimeout(() => say({ icon: "x", text: t.text, sub: ago(age), ms: 9000, href: t.url }), 900);
    }).catch(() => {});
  }

  /* ------------------------------------------------------------------
     Identity: docks into the blurred header on scroll
     ------------------------------------------------------------------ */
  const identity = $(".identity");
  const onScroll = () => {
    const y = scrollY;
    identity.toggleAttribute("data-docked", y > 24);
    root.toggleAttribute("data-scrolled", y > 4);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* On the home page the identity link just scrolls back to the top */
  const isHome = root.dataset.home === "true";
  $(".identity-link").addEventListener("click", (e) => {
    if (!isHome) return;
    e.preventDefault();
    scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
  });

  /* ------------------------------------------------------------------
     Inline preview cards
     ------------------------------------------------------------------ */
  const azNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Phoenix" }));
  const azTime = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Phoenix", hour: "numeric", minute: "2-digit" }).format(new Date());

  function skyHTML() {
    const stars = Array.from({ length: 26 }, (_, i) => {
      const x = (i * 97.3) % 288, y = (i * 41.7) % 88;
      return `<circle cx="${x.toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="${i % 5 ? .7 : 1.1}" fill="#fff" opacity="${.4 + (i % 3) * .2}"/>`;
    }).join("");
    return `<span class="sky"><svg viewBox="0 0 288 144" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g class="stars">${stars}</g>
      <path d="M12 124 Q144 -34 276 124" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 4"/>
      <circle class="sun" r="9" cx="144" cy="40" style="fill:var(--sun, #ffd36b)"/>
      <path d="M0 144V112l26-10 22 7 30-20 26 15 22-9 34 18 30-16 34 12 28-11 36 12v44Z" style="fill:var(--ridge, #c7744a)"/>
      <path d="M0 144v-18l40-6 52 8 60-7 48 6 88-4v21Z" style="fill:var(--ground, #a65a37)"/>
      <g style="stroke:var(--cactus, #3e6b47)" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M226 130V82" stroke-width="9"/><path d="M226 110h10V92" stroke-width="6"/><path d="M226 102h-9V88" stroke-width="6"/>
        <path d="M60 132v-22" stroke-width="5"/><path d="M60 122h5v-8" stroke-width="3.5"/>
      </g>
    </svg></span>`;
  }

  function paintSky(el) {
    const now = azNow();
    const h = now.getHours() + now.getMinutes() / 60;
    const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
    const c = Math.cos((2 * Math.PI * (doy - 172)) / 365);
    const rise = 6.45 - 1.05 * c, set = 18.5 + 1.15 * c;
    const day = h >= rise && h <= set;
    const t = day ? (h - rise) / (set - rise) : ((h < rise ? h + 24 : h) - set) / (24 - set + rise);
    const e = Math.sin(Math.PI * t); // 0 at the horizon, 1 overhead
    const bx = (1 - t) ** 2 * 12 + 2 * (1 - t) * t * 144 + t ** 2 * 276;
    const by = (1 - t) ** 2 * 124 + 2 * (1 - t) * t * -34 + t ** 2 * 124;
    const sun = el.querySelector(".sun");
    sun.setAttribute("cx", bx.toFixed(1));
    sun.setAttribute("cy", by.toFixed(1));
    const s = el.querySelector(".sky").style;
    if (day && e > .28) {
      s.setProperty("--sky", "linear-gradient(#5aa2e6, #b9dcf6)");
      s.setProperty("--sun", "#fff1b8"); s.setProperty("--stars", 0);
      s.setProperty("--ridge", "#c7744a"); s.setProperty("--ground", "#a65a37"); s.setProperty("--cactus", "#3e6b47");
    } else if (day) {
      s.setProperty("--sky", "linear-gradient(#6b7fd1, #f0a35e 70%, #f7c873)");
      s.setProperty("--sun", "#ffd36b"); s.setProperty("--stars", 0);
      s.setProperty("--ridge", "#8c4a3a"); s.setProperty("--ground", "#6e3a2e"); s.setProperty("--cactus", "#2c3b2f");
    } else {
      s.setProperty("--sky", "linear-gradient(#0a1230, #22305c)");
      s.setProperty("--sun", "#e8edf7"); s.setProperty("--stars", 1);
      s.setProperty("--ridge", "#19213f"); s.setProperty("--ground", "#121833"); s.setProperty("--cactus", "#0d1228");
    }
    const tEl = el.querySelector("[data-az]");
    if (tEl) tEl.textContent = azTime();
  }

  function inlineCardHTML(k) {
    if (k === "arizona") {
      return `<span class="preview-card" aria-hidden="true"><span class="card">${skyHTML()}<span class="card-body"><span class="card-title"><b>Arizona, US</b><span class="card-domain" data-az></span></span><span class="card-note">Mountain Standard Time all year. Arizona skips daylight saving, so the clocks here never change.</span></span></span></span>`;
    }
    const p = P[k];
    return `<span class="preview-card" aria-hidden="true"><span class="card">
      <a class="card-shot" href="${p.url}" target="_blank" rel="noopener" tabindex="-1" draggable="false">${frameHTML(k)}<span class="card-open"><svg class="ic"><use href="#i-arrow"/></svg></span></a>
      <span class="card-body">${titleHTML(p)}<span class="card-note">${esc(p.note)}</span>${chipsHTML(p)}</span>
    </span></span>`;
  }

  const previews = $$(".preview[data-p]");
  previews.forEach((el) => el.insertAdjacentHTML("beforeend", inlineCardHTML(el.dataset.p)));
  const azCard = $('.preview[data-p="arizona"]');

  function fitCard(el) {
    if (el === azCard) paintSky(el);
    const card = el.querySelector(".card");
    const r = el.getBoundingClientRect();
    const w = card.offsetWidth || 288, h = card.offsetHeight || 260;
    const g = parseFloat(getComputedStyle(root).getPropertyValue("--gutter")) || 16;
    const left = r.left - 8;
    let shift = 0;
    if (left + w > innerWidth - g) shift = innerWidth - g - w - left;
    if (left + shift < g) shift = g - left;
    el.style.setProperty("--shift", `${shift}px`);
    el.classList.toggle("up", r.bottom + h + 16 > innerHeight && r.top - h - 16 > 0);
  }
  previews.forEach((el) => {
    el.addEventListener("pointerenter", () => fitCard(el));
    el.addEventListener("focusin", () => fitCard(el));
  });

  // Touch: first tap opens the card, second tap follows the link.
  const closeCards = (except) => previews.forEach((p) => p !== except && p.removeAttribute("data-open"));
  document.addEventListener("click", (e) => {
    const pv = e.target.closest(".preview[data-p]");
    if (!pv) return closeCards();
    if (canHover.matches) return;
    if (e.target.closest(".card")) return;
    if (!pv.hasAttribute("data-open")) {
      e.preventDefault();
      closeCards(pv);
      fitCard(pv);
      pv.setAttribute("data-open", "");
    } else if (!e.target.closest("a")) {
      pv.removeAttribute("data-open");
    }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCards(); document.activeElement?.blur?.(); } });

  // Slideshows (Well-X)
  setInterval(() => {
    if (document.hidden || reduce.matches) return;
    $$(".slides").forEach((sl) => {
      const imgs = $$("img", sl), dots = $$(".dots i", sl);
      const i = imgs.findIndex((x) => x.hasAttribute("data-on"));
      const n = (i + 1) % imgs.length;
      imgs[i]?.removeAttribute("data-on"); dots[i]?.removeAttribute("data-on");
      imgs[n].setAttribute("data-on", ""); dots[n]?.setAttribute("data-on", "");
    });
  }, 2200);

  /* Hobbies: split into letters, each word moves its own way */
  $$(".hobby").forEach((el) => {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.innerHTML = [...text].map((ch, i) => `<span class="l" aria-hidden="true" style="--i:${i}">${ch === " " ? " " : esc(ch)}</span>`).join("");
    let t;
    const on = () => {
      clearTimeout(t);
      el.removeAttribute("data-on"); void el.offsetWidth; el.setAttribute("data-on", "");
      if (el.dataset.hobby === "motion") t = setTimeout(() => el.removeAttribute("data-on"), 1400);
    };
    const off = () => { if (el.dataset.hobby !== "motion") el.removeAttribute("data-on"); };
    el.addEventListener("pointerenter", on);
    el.addEventListener("pointerleave", off);
    el.addEventListener("focus", on);
    el.addEventListener("blur", off);
    el.addEventListener("click", () => (el.hasAttribute("data-on") && el.dataset.hobby !== "motion" ? off() : on()));
  });

  /* ------------------------------------------------------------------
     Pointer preview: one card that follows the cursor over rows,
     springs into place, leans with your speed and crossfades
     ------------------------------------------------------------------ */
  const pp = $(".pointer-preview");
  const ppFrame = $(".pp-frame", pp), ppCap = $(".pp-caption", pp);
  const made = {};
  let ppKey = null, ppOpen = false, capTimer;
  let mx = -999, my = -999, x = 0, y = 0, vx = 0, vy = 0, rot = 0, raf = 0;

  function ensure(k) {
    if (made[k]) return made[k];
    const f = document.createElement("span");
    f.style.display = "block";
    f.innerHTML = frameHTML(k);
    const fr = f.firstElementChild || f;
    ppFrame.append(fr);
    const c = document.createElement("div");
    c.innerHTML = `${titleHTML(P[k])}<span class="card-note">${esc(P[k].note)}</span>`;
    ppCap.append(c);
    if (P[k].gen === "gh") fillMini(fr);
    return (made[k] = { fr, c });
  }
  function show(k) {
    if (k === ppKey) return;
    const m = ensure(k);
    const h0 = ppCap.offsetHeight;
    if (ppKey) { made[ppKey].fr.removeAttribute("data-shown"); made[ppKey].c.removeAttribute("data-shown"); }
    m.fr.setAttribute("data-shown", "");
    m.c.setAttribute("data-shown", "");
    if (ppOpen && h0) {
      ppCap.style.height = "auto";
      const h1 = ppCap.offsetHeight;
      ppCap.style.height = `${h0}px`;
      void ppCap.offsetHeight;
      ppCap.style.height = `${h1}px`;
      clearTimeout(capTimer);
      capTimer = setTimeout(() => (ppCap.style.height = ""), 280);
    }
    ppKey = k;
  }
  function target() {
    const w = pp.offsetWidth, h = pp.offsetHeight;
    let tx = mx + 22, ty = my - h * .55;
    if (tx + w > innerWidth - 12) tx = mx - 22 - w;
    ty = Math.max(12, Math.min(innerHeight - h - 12, ty));
    return [tx, ty];
  }
  function tick() {
    const [tx, ty] = target();
    if (reduce.matches) { x = tx; y = ty; vx = vy = 0; }
    else {
      vx = (vx + (tx - x) * .17) * .7;
      vy = (vy + (ty - y) * .17) * .7;
      x += vx; y += vy;
    }
    rot += (Math.max(-6, Math.min(6, vx * .45)) - rot) * .2;
    pp.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    const still = Math.abs(tx - x) < .3 && Math.abs(ty - y) < .3 && Math.abs(rot) < .05;
    raf = ppOpen || !still ? requestAnimationFrame(tick) : 0;
  }
  function openPP(k) {
    show(k);
    if (!ppOpen) {
      ppOpen = true;
      [x, y] = target(); vx = vy = rot = 0;
      pp.style.setProperty("--ox", `${mx - x}px`);
      pp.style.setProperty("--oy", `${my - y}px`);
      pp.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      pp.setAttribute("data-open", "");
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function closePP() {
    if (!ppOpen) return;
    ppOpen = false;
    pp.removeAttribute("data-open");
  }
  function hitTest(el) {
    if (!canHover.matches) return closePP();
    const row = el?.closest?.(".row[data-pp]");
    if (row && !row.closest(".projects[data-view='grid']")) openPP(row.dataset.pp);
    else closePP();
  }
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    mx = e.clientX; my = e.clientY;
    hitTest(e.target);
  }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) closePP(); });
  addEventListener("blur", closePP);
  addEventListener("scroll", () => { if (mx > -999) hitTest(document.elementFromPoint(mx, my)); }, { passive: true });
  // Warm the images so the first hover is instant
  const warm = () => Object.keys(P).forEach((k) => { if (P[k].img) new Image().src = `/assets/previews/${P[k].img}.webp`; });
  if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);

  /* ------------------------------------------------------------------
     Projects: list or grid
     ------------------------------------------------------------------ */
  const projects = $(".projects");
  const viewSeg = $(".block-head .seg:not(.theme)");
  if (projects) {
  $$(".grid .tile", projects).forEach((li, i) => {
    const p = P[li.dataset.k];
    li.style.setProperty("--n", i);
    li.innerHTML = `<span class="card-shot">${frameHTML(li.dataset.k)}</span>
      <span class="card-body" style="display:block">${titleHTML(p).replace(`<b>${esc(p.name)}</b>`, `<a href="${p.url}" target="_blank" rel="noopener"><b>${esc(p.name)}</b></a>`)}<span class="card-note">${esc(p.note)}</span></span>`;
  });
  function setView(v, animate) {
    const run = () => {
      projects.dataset.view = v;
      $$("button", viewSeg).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.view === v)));
      placeSeg(viewSeg);
    };
    store.set("projects-view", v);
    if (animate && document.startViewTransition && !reduce.matches) document.startViewTransition(run);
    else run();
  }
  viewSeg.addEventListener("click", (e) => { const b = e.target.closest("button[data-view]"); if (b && projects.dataset.view !== b.dataset.view) setView(b.dataset.view, true); });
  setView(store.get("projects-view") === "grid" ? "grid" : "list");
  }

  // Initial segment positions (after fonts settle so widths are right)
  const look = store.get("look");
  applyLook(look === "light" || look === "dark" ? look : "system");
  const settle = () => { if (viewSeg) placeSeg(viewSeg, true); placeSeg(lookSeg, true); };
  settle();
  document.fonts?.ready.then(settle);
  addEventListener("resize", settle);

  /* ------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------ */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); }
    catch { location.href = `mailto:${b.dataset.copy}`; return; }
    b.setAttribute("data-copied", "");
    setTimeout(() => b.removeAttribute("data-copied"), 1600);
    say({ icon: "tick", text: "Email copied" });
  }));

  /* ------------------------------------------------------------------
     Footer: year + Arizona clock
     ------------------------------------------------------------------ */
  $("[data-year]").textContent = new Date().getFullYear();
  const clock = $("[data-clock]"), dot = $(".clock-dot");
  const tickClock = () => {
    clock.textContent = azTime();
    const h = azNow().getHours();
    dot.style.setProperty("--dot", h >= 7 && h < 19 ? "oklch(78% .16 75)" : "oklch(65% .14 262)");
    if (azCard?.matches(":hover, :focus-within, [data-open]")) paintSky(azCard);
  };
  tickClock();
  setInterval(tickClock, 15000);

  /* ------------------------------------------------------------------
     Activity board + snake
     ------------------------------------------------------------------ */
  const board = $(".board");
  let fillMini = () => {};
  if (board) {
  const totalEl = $(".board-total"), subEl = $(".board-sub");
  const btnPause = $('[data-snake="pause"]'), btnPlay = $('[data-snake="play"]');
  const pad = $(".pad");
  let data = null, weeks = [], cols = 0, cells = [], lv = [], base = [];
  let snake = [], dir = [1, 0], nextDir = [1, 0], mode = "auto", running = false, visible = false, timer = 0, score = 0, grow = 0;
  const defaultSub = subEl.textContent;
  const hint = () => (canHover.matches ? "eaten. Arrow keys or WASD to steer, Esc to stop." : "eaten. Swipe the board or use the arrows.");

  async function loadActivity() {
    for (const u of ["/api/activity", "/assets/activity.json"]) {
      try {
        const r = await fetch(u);
        if (!r.ok) continue;
        const d = await r.json();
        if (d?.days?.length) return d;
      } catch {}
    }
    return null;
  }

  function toWeeks(days) {
    const out = [];
    const first = new Date(days[0].d + "T12:00:00Z").getUTCDay();
    let wk = Array(first).fill(null);
    for (const day of days) {
      wk.push(day);
      if (wk.length === 7) { out.push(wk); wk = []; }
    }
    if (wk.length) out.push(wk.concat(Array(7 - wk.length).fill(null)));
    return out;
  }

  function fitCols() {
    const w = board.clientWidth - parseFloat(getComputedStyle(board).paddingLeft) * 2;
    const gap = parseFloat(getComputedStyle(board).getPropertyValue("--gap")) || 3;
    return Math.max(10, Math.min(weeks.length, Math.floor((w + gap) / (8 + gap))));
  }

  function renderBoard() {
    if (!weeks.length) return;
    const c = fitCols();
    if (c === cols && cells.length) return;
    cols = c;
    const show = weeks.slice(-cols);
    board.style.setProperty("--cols", cols);
    const frag = document.createDocumentFragment();
    cells = []; lv = []; base = [];
    show.forEach((wk) => wk.forEach((day) => {
      const i = document.createElement("i");
      const l = day ? day.l : -1;
      if (day) { i.dataset.l = l; i.dataset.d = day.d; i.dataset.n = day.n; }
      else i.style.visibility = "hidden";
      frag.append(i); cells.push(i); lv.push(Math.max(0, l)); base.push(Math.max(0, l));
    }));
    board.replaceChildren(frag);
    resetSnake();
  }

  const idx = (cx, cy) => cx * 7 + cy;
  const wrap = (cx, cy) => [((cx % cols) + cols) % cols, ((cy % 7) + 7) % 7];

  function resetSnake(len = 5) {
    const cy = 3;
    snake = Array.from({ length: len }, (_, k) => [len - 1 - k, cy]);
    dir = nextDir = [1, 0];
    grow = 0;
    draw();
  }

  let drawn = [];
  function draw() {
    drawn.forEach((i) => cells[i]?.classList.remove("s", "h"));
    drawn = snake.map(([cx, cy]) => idx(cx, cy));
    drawn.forEach((i, k) => cells[i]?.classList.add(k ? "s" : "h"));
  }

  function bfs() {
    const start = snake[0];
    const body = new Set(snake.slice(0, -1).map(([a, b]) => idx(a, b)));
    const seen = new Map([[idx(...start), null]]);
    const q = [start];
    const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    while (q.length) {
      const cur = q.shift();
      const ci = idx(...cur);
      if (ci !== idx(...start) && lv[ci] > 0) {
        let step = ci, prev = seen.get(step);
        while (prev !== null && prev !== idx(...start)) { step = prev; prev = seen.get(step); }
        const sx = Math.floor(step / 7), sy = step % 7;
        let dx = sx - start[0], dy = sy - start[1];
        if (Math.abs(dx) > 1) dx = -Math.sign(dx);
        if (Math.abs(dy) > 1) dy = -Math.sign(dy);
        return [dx, dy];
      }
      for (const [dx, dy] of D) {
        const n = wrap(cur[0] + dx, cur[1] + dy), ni = idx(...n);
        if (seen.has(ni) || body.has(ni)) continue;
        seen.set(ni, ci);
        q.push(n);
      }
    }
    return null;
  }

  function step() {
    if (mode === "auto") {
      const d = bfs();
      if (d) dir = d;
      else {
        // nothing left to eat: let it all grow back
        if (lv.every((l) => l === 0)) refill();
        const safe = [[1, 0], [0, 1], [-1, 0], [0, -1]].find(([dx, dy]) => {
          const n = wrap(snake[0][0] + dx, snake[0][1] + dy);
          return !snake.some(([a, b]) => a === n[0] && b === n[1]);
        });
        if (safe) dir = safe;
      }
    } else {
      if (!(nextDir[0] === -dir[0] && nextDir[1] === -dir[1])) dir = nextDir;
    }
    const head = wrap(snake[0][0] + dir[0], snake[0][1] + dir[1]);
    const hi = idx(...head);
    const hitSelf = snake.slice(0, -1).some(([a, b]) => a === head[0] && b === head[1]);
    if (hitSelf) {
      if (mode === "play") return gameOver();
      resetSnake();
      return;
    }
    snake.unshift(head);
    if (lv[hi] > 0) {
      const n = +cells[hi].dataset.n || 1;
      lv[hi] = 0;
      cells[hi].dataset.l = 0;
      cells[hi].classList.remove("pop"); void cells[hi].offsetWidth; cells[hi].classList.add("pop");
      if (mode === "play") { score += n; grow += 1; subEl.textContent = hint(); totalEl.textContent = `${score} contribution${score === 1 ? "" : "s"}`; say({ icon: "game", text: "Snake", sub: `${score} eaten`, ms: 0 }); }
      else if (snake.length < 12) grow += 1;
      if (mode === "play" && lv.every((l) => l === 0)) refill();
    }
    if (grow > 0) grow--; else snake.pop();
    draw();
  }

  let refilling = false;
  function refill() {
    if (refilling) return;
    refilling = true;
    setTimeout(() => (refilling = false), cols * 18 + 60);
    cells.forEach((c, i) => {
      if (!base[i]) return;
      setTimeout(() => { lv[i] = base[i]; c.dataset.l = base[i]; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }, Math.floor(i / 7) * 18);
    });
  }

  function loop() {
    clearTimeout(timer);
    if (!running || !visible || document.hidden) return;
    step();
    const speed = mode === "play" ? Math.max(70, 150 - snake.length * 3) : 130;
    timer = setTimeout(loop, speed);
  }
  function setRunning(on) {
    running = on;
    btnPause.textContent = on ? "Pause" : "Resume";
    loop();
  }
  function setTotal() {
    totalEl.textContent = data ? data.total.toLocaleString("en-US") : "–";
    subEl.textContent = defaultSub;
  }

  function startPlay() {
    mode = "play"; score = 0;
    cells.forEach((c, i) => { lv[i] = base[i]; if (c.dataset.d) c.dataset.l = base[i]; });
    resetSnake(3);
    totalEl.textContent = "0 contributions";
    subEl.textContent = hint();
    say({ icon: "game", text: "Snake", sub: "0 eaten", ms: 0 });
    btnPlay.textContent = "Stop";
    board.style.touchAction = "none";
    if (!canHover.matches) pad.hidden = false;
    board.focus({ preventScroll: true });
    setRunning(true);
  }
  function stopPlay() {
    if (mode === "play") hush();
    mode = "auto";
    btnPlay.textContent = "Play a round";
    board.style.touchAction = "";
    pad.hidden = true;
    cells.forEach((c, i) => { lv[i] = base[i]; if (c.dataset.d) c.dataset.l = base[i]; });
    resetSnake();
    setTotal();
    setRunning(!reduce.matches);
  }
  function gameOver() {
    running = false;
    clearTimeout(timer);
    snake.forEach(([a, b], k) => setTimeout(() => cells[idx(a, b)]?.classList.remove("s", "h"), k * 30));
    drawn = [];
    totalEl.textContent = `Game over: ${score} contribution${score === 1 ? "" : "s"}`;
    subEl.textContent = "eaten.";
    say({ icon: "game", text: "Game over", sub: `${score} eaten`, ms: 2400 });
    btnPlay.textContent = "Play again";
    mode = "over";
    board.style.touchAction = "";
    pad.hidden = true;
  }

  btnPause.addEventListener("click", () => (mode === "over" ? stopPlay() : setRunning(!running)));
  btnPlay.addEventListener("click", () => (mode === "play" ? stopPlay() : startPlay()));
  const turn = (d) => { if (mode === "play") nextDir = d; };
  const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  addEventListener("keydown", (e) => {
    if (mode !== "play") return;
    if (e.key === "Escape") return stopPlay();
    const d = DIRS[e.key] || DIRS[e.key.toLowerCase?.()];
    if (!d || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    turn(d);
  });
  pad.addEventListener("click", (e) => { const b = e.target.closest("[data-dir]"); if (b) turn(DIRS[b.dataset.dir]); });
  let sw = null;
  board.addEventListener("pointerdown", (e) => { if (mode === "play") sw = [e.clientX, e.clientY]; });
  board.addEventListener("pointerup", (e) => {
    if (!sw) return;
    const dx = e.clientX - sw[0], dy = e.clientY - sw[1];
    sw = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });

  // Hover a day to read it
  const fmtDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  board.addEventListener("pointerover", (e) => {
    const c = e.target.closest("i[data-d]");
    if (!c || mode !== "auto") return;
    const n = +c.dataset.n;
    totalEl.textContent = n ? `${n} contribution${n === 1 ? "" : "s"}` : "No contributions";
    subEl.textContent = `on ${fmtDay.format(new Date(c.dataset.d + "T12:00:00Z"))}.`;
  });
  board.addEventListener("pointerleave", () => { if (mode === "auto") setTotal(); });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; loop(); }, { rootMargin: "80px" }).observe(board);
  document.addEventListener("visibilitychange", loop);
  let rsz;
  addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(renderBoard, 150); });

  fillMini = function (fr) {
    const mini = fr.querySelector?.("[data-mini]");
    if (!mini) return;
    const last = data ? data.days.slice(-140) : [];
    $$("i", mini).forEach((i, k) => { i.dataset.l = last[k] ? last[k].l : (k * 7919) % 5 === 0 ? 2 : 0; });
  }

  loadActivity().then((d) => {
    data = d;
    if (!d) { subEl.textContent = "Activity is taking a break. See it on GitHub."; return; }
    weeks = toWeeks(d.days);
    renderBoard();
    setTotal();
    $$("[data-mini]").forEach((m) => fillMini({ querySelector: () => m }));
    setRunning(!reduce.matches);
  });
  }
})();
