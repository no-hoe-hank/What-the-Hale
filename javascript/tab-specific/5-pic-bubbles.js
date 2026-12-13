// Floating picture bubbles for the Pictures tab.
//   - each bubble is a Google Drive photo, cropped to a circle with a fisheye bulge,
//     a pink / purple / green tint, and a glossy soap-film look
//   - a few bubbles drift up the screen all the time (when one leaves or pops, a new one takes its place)
//   - release(n) sends extra one-time bubbles, for the "bubble me" button
//   - double-click (or double-tap) a bubble to pop it
// Usage: const bubbleField = createBubbleField({ ids: [...] });  bubbleField.start();  bubbleField.release(6);  bubbleField.stop();

function createBubbleField({ ids }) {
  const NS = "http://www.w3.org/2000/svg";
  const XLINK = "http://www.w3.org/1999/xlink";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tuning
  const TUNE = {
    BASE: 3,                 // bubbles always floating about (3 on small screens)
    EXTRA: 2,                // bubbles released by one press of "bubble me"
    MAX_TOTAL: 7,           // never more than this on screen at once, however many presses
    MIN_SIZE: 80, MAX_SIZE: 310,   // px across
    SPEED: [43, 75],         // px per second, upward
    DOUBLE_TAP_MS: 400,      // two presses this close together pop a bubble
  };
  const TINTS = ["255, 145, 200", "185, 147, 255", "130, 247, 187"];     // pink, purple, green
//  const TINTS = ["255,105,180", "160,110,255", "70,215,140"];     // pink, purple, green
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const imageUrl = (id) => `https://lh3.googleusercontent.com/d/${id}`;

  const bubbles = new Set();
  const bad = new Set();        // picture ids that wouldn't load (e.g. not shared publicly)
  const timers = new Set();
  let defs = null, svg = null, raf = 0, last = 0, uid = 0, mapURL = null;

  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
    timers.add(t);
  };

  // The fisheye: a picture whose red/green values tell the filter how far to shift each pixel.
  // Pixels are pulled toward the middle, most strongly partway out and not at all at the rim, so the centre magnifies.
  function bulgeMap() {
    if (mapURL) return mapURL;
    const N = 128, A = 0.6, M = 0.5;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = N;
    const g = canvas.getContext("2d");
    const data = g.createImageData(N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const u = ((x + 0.5) / N) * 2 - 1, v = ((y + 0.5) / N) * 2 - 1;
        const r2 = u * u + v * v;
        const k = r2 < 1 ? (A * (1 - r2)) / M : 0;
        const i = (y * N + x) * 4;
        data.data[i] = Math.round(127.5 - 127.5 * u * k);
        data.data[i + 1] = Math.round(127.5 - 127.5 * v * k);
        data.data[i + 2] = 128;
        data.data[i + 3] = 255;
      }
    }
    g.putImageData(data, 0, 0);
    mapURL = canvas.toDataURL("image/png");
    return mapURL;
  }

  // Each bubble gets its own filter so the bulge strength matches its size
  function makeFilter(size) {
    if (!svg) {
      svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.setAttribute("aria-hidden", "true");
      svg.style.position = "absolute";
      defs = document.createElementNS(NS, "defs");
      svg.appendChild(defs);
      document.body.appendChild(svg);
    }
    const filter = document.createElementNS(NS, "filter");
    filter.id = `bubble-bulge-${++uid}`;
    filter.setAttribute("x", "0"); filter.setAttribute("y", "0");
    filter.setAttribute("width", "1"); filter.setAttribute("height", "1");
    filter.setAttribute("color-interpolation-filters", "sRGB");   // keeps the map's values un-tinted

    const map = document.createElementNS(NS, "feImage");
    map.setAttribute("href", bulgeMap());
    map.setAttributeNS(XLINK, "xlink:href", bulgeMap());
    map.setAttribute("preserveAspectRatio", "none");
    map.setAttribute("result", "map");

    const shift = document.createElementNS(NS, "feDisplacementMap");
    shift.setAttribute("in", "SourceGraphic");
    shift.setAttribute("in2", "map");
    shift.setAttribute("scale", String(size / 2));
    shift.setAttribute("xChannelSelector", "R");
    shift.setAttribute("yChannelSelector", "G");

    filter.append(map, shift);
    defs.appendChild(filter);
    return filter;
  }

  function drop(b) {
    if (!bubbles.delete(b)) return;
    b.el.remove();
    b.filter.remove();
  }

  function spawn({ respawn, initial }) {
    const pool = ids.filter((id) => !bad.has(id));
    if (!pool.length) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const size = Math.round(rand(TUNE.MIN_SIZE, Math.min(TUNE.MAX_SIZE, vw * 0.55)));
    const id = pick(pool);
    const tint = pick(TINTS);
    const filter = makeFilter(size);

    const el = document.createElement("div");
    el.className = "bubble";
    el.style.width = el.style.height = `${size}px`;
    el.style.setProperty("--tint", tint);
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "Picture bubble. Double-click to pop it.");
    el.innerHTML = `<div class="bubble-body"><div class="bubble-tint"></div><div class="bubble-film"></div></div>`;
    const body = el.firstElementChild;

    const img = new Image();
    img.alt = "";
    img.draggable = false;
    img.referrerPolicy = "no-referrer";
    img.style.filter = `url(#${filter.id}) saturate(1.15)`;
    body.prepend(img);

    const b = {
      el, // The bubble's outer HTML element, which gets positioned and animated.
      filter, // This bubble's SVG fisheye filter, removed when the bubble is removed.
      size, // Diameter in pixels; used for positioning and the fisheye effect.
      tint, // Chosen colour tint, reused for the bubble's pop effect.
      respawn, // Whether to create a replacement bubble after this one leaves or pops.
      popped: false, // Tracks whether the user has popped this bubble yet.
      hover: false, // True while the pointer is over it; makes it float upward more slowly.
      slow: 1, // Current movement-speed multiplier, eased toward slow/normal based on hover.
      lastTap: 0, // Timestamp of the previous pointer press, used to detect a double-tap.
      retried: false, // Prevents retrying a failed image load more than once.
      x: rand(8, Math.max(9, vw - size - 8)), // Random horizontal starting point, with a small edge margin.
      y: initial ? rand(vh * 0.05, Math.max(vh * 0.06, vh - size * 0.5)) : vh + rand(0, 120), // Initial bubbles start within the viewport; released bubbles begin just below it.
      speed: rand(...TUNE.SPEED), // Random upward speed selected from the configured SPEED range.
      t: rand(0, 20), // Random animation clock offset so bubbles don't all sway in sync.
      phase: rand(0, Math.PI * 2), // Random starting phase for horizontal swaying.
      sway: rand(5, 18), // Narrower horizontal sway distance in pixels.
      swayRate: rand(0.3, 0.8), // Horizontal sway cycles per second.
      wobble: rand(0.045, 0.085), // Stronger squish: scales the bubble more in and out while wobbling.
      wobbleRate: rand(1, 2.2), // Wobble cycles per second.
    };

      //phase: rand(0, Math.PI * 2), // Random starting phase for horizontal swaying.
      //sway: rand(10, 40), // Horizontal sway distance in pixels.
      //swayRate: rand(0.3, 0.8), // Horizontal sway cycles per second.
      //wobble: rand(0.012, 0.035), // Amount the bubble scales in and out while wobbling.
      //wobbleRate: rand(1.4, 2.2), // Wobble cycles per second.
    //};

    // A picture that won't load is skipped from then on (and replaced by another one)
    img.onerror = () => {
      if (!b.retried) { b.retried = true; img.src = imageUrl(id); return; }   // try the full-size link once
      bad.add(id);
      drop(b);
      if (respawn) later(() => spawn({ respawn: true }), 300);
    };
    img.onload = () => el.classList.add("ready");
    img.src = `${imageUrl(id)}=w600`;      // a smaller copy is plenty for a bubble and loads faster

    el.addEventListener("pointerenter", () => { b.hover = true; });     // easier to pop when it slows down
    el.addEventListener("pointerleave", () => { b.hover = false; });
    el.addEventListener("pointerdown", () => {
      const now = performance.now();
      if (now - b.lastTap < TUNE.DOUBLE_TAP_MS) pop(b);
      b.lastTap = now;
    });

    bubbles.add(b);
    document.body.appendChild(el);
    place(b, 0);
  }

  function place(b, dt) {
    b.t += dt;
    const wob = reduceMotion ? 0 : Math.sin(b.t * b.wobbleRate * Math.PI * 2) * b.wobble;
    const x = b.x + (reduceMotion ? 0 : Math.sin(b.t * b.swayRate * Math.PI * 2 + b.phase) * b.sway);
    b.el.style.transform = `translate3d(${x}px, ${b.y}px, 0) scale(${1 + wob}, ${1 - wob})`;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const b of bubbles) {
      if (b.popped) continue;
      b.slow += ((b.hover ? 0.12 : 1) - b.slow) * Math.min(1, dt * 6);
      if (!reduceMotion) b.y -= b.speed * b.slow * dt;
      place(b, dt);
      if (b.y < -b.size - 30) {
        drop(b);
        if (b.respawn) spawn({ respawn: true });
      }
    }
  }

  // Pop: the bubble swells and vanishes, a ring expands, and little droplets fly out
  function pop(b) {
    if (b.popped) return;
    b.popped = true;
    b.el.style.pointerEvents = "none";
    const r = b.el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;

    b.el.firstElementChild.animate(
      [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.1)", opacity: 0.95, offset: 0.4 }, { transform: "scale(1.3)", opacity: 0 }],
      { duration: 260, easing: "ease-out", fill: "forwards" },
    ).onfinish = () => drop(b);

    const ring = document.createElement("div");
    ring.className = "pop-ring";
    ring.style.cssText = `--tint:${b.tint}; left:${cx - R}px; top:${cy - R}px; width:${R * 2}px; height:${R * 2}px;`;
    document.body.appendChild(ring);
    ring.animate(
      [{ transform: "scale(.9)", opacity: 0.95 }, { transform: "scale(1.55)", opacity: 0 }],
      { duration: 480, easing: "ease-out" },
    ).onfinish = () => ring.remove();

    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.2, 0.2);
      const s = rand(6, 14);
      const reach = R * rand(0.3, 0.9);
      const dropEl = document.createElement("div");
      dropEl.className = "pop-drop";
      dropEl.style.cssText =
        `--tint:${b.tint}; width:${s}px; height:${s}px; left:${cx + Math.cos(a) * R * 0.85 - s / 2}px; top:${cy + Math.sin(a) * R * 0.85 - s / 2}px;`;
      document.body.appendChild(dropEl);
      dropEl.animate(
        [{ transform: "translate(0,0) scale(1)", opacity: 1 },
         { transform: `translate(${Math.cos(a) * reach}px, ${Math.sin(a) * reach + rand(20, 50)}px) scale(.3)`, opacity: 0 }],
        { duration: rand(450, 800), easing: "cubic-bezier(.2,.7,.4,1)" },
      ).onfinish = () => dropEl.remove();
    }

    // the always-floating bubbles get replaced a moment later; extras don't come back
    if (b.respawn) later(() => spawn({ respawn: true }), rand(1200, 3000));
  }

  function start() {
    stop();
    const count = window.innerWidth < 600 ? Math.min(3, TUNE.BASE) : TUNE.BASE;
    for (let i = 0; i < count; i++) spawn({ respawn: true, initial: true });
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // "bubble me": a stream of extra bubbles that rise from the bottom and are gone once they leave
  function release(n = TUNE.EXTRA) {
    if (!raf) return;
    const room = TUNE.MAX_TOTAL - bubbles.size - timers.size;
    for (let i = 0; i < Math.min(n, room); i++) later(() => spawn({ respawn: false }), i * 300 + rand(0, 200));
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    timers.forEach(clearTimeout);
    timers.clear();
    [...bubbles].forEach(drop);
    document.querySelectorAll(".pop-ring, .pop-drop").forEach((e) => e.remove());
    svg?.remove();
    svg = defs = null;
  }

  return { start, stop, release };
}


(function () {
  const albumHref = () => new URL(C.PICTURES_URL).href;
  let opener = null;

  // Catch every click on a link to the album, wherever it is on the page
  document.addEventListener("click", (e) => {
    const link = e.target.closest && e.target.closest("a[href]");
    if (!link || link.href !== albumHref()) return;
    e.preventDefault();
    opener = link;
    openGate();
  }, true);

  function openGate() {
    if (document.querySelector(".gate-overlay")) return;
    const overlay = document.createElement("div");
    overlay.className = "lb-overlay gate-overlay";
    overlay.innerHTML = `
      <form class="lb-dialog gate-dialog" role="dialog" aria-modal="true" aria-labelledby="gate-title" autocomplete="off">
        <div class="lb-head">
          <h3 id="gate-title">Password, please</h3>
          <button class="lb-close" type="button" aria-label="Close">✕</button>
        </div>
        <div class="gate-body">
          <p>Type the password to open this link.</p>
          <input class="gate-input" type="password" inputmode="numeric" autocomplete="off" aria-label="Password" aria-describedby="gate-msg">
          <p class="gate-msg" id="gate-msg" role="alert"></p>
          <button class="btn btn-orange" type="submit">Let me in</button>
        </div>
      </form>`;
    document.body.appendChild(overlay);

    const form = overlay.querySelector("form");
    const input = overlay.querySelector(".gate-input");
    const msg = overlay.querySelector(".gate-msg");

    function close() {
      overlay.remove();
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    }
    function onKey(e) { if (e.key === "Escape") close(); }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = input.value.trim();
      const dest = code === "1116" ? C.PICTURES_URL : code === "1234" ? C.MADDY_BLAST_URL : null;
      if (!dest) {
        msg.textContent = "Sorry, that's not it. Try again!";
        input.value = "";
        input.classList.remove("gate-shake");
        void input.offsetWidth;                 // restart the shake
        input.classList.add("gate-shake");
        input.focus();
        return;
      }
      close();
      window.open(dest, "_blank", "noopener");  // opened straight from the click so pop-up blockers allow it
    });
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    overlay.querySelector(".lb-close").addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    input.focus();
  }
})();