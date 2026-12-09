// Mobile-only: turns the tab buttons into a scrollable, looping dome.
//   - drag/swipe the dome to move through the tabs; after "pay me" comes "home" again
//   - tapping a tab centres it (and opens it, via your normal showTab code)
//   - on wider screens nothing happens and your normal tab layout is untouched
// Load this BEFORE main.js. It also sets two CSS variables the mobile CSS uses:
//   --dome-rise (how far the teddy circle rises above the panel) and --logo-h (header logo height).

(function () {
  const nav = document.getElementById("tabs");
  if (!nav) return;
  const logo = document.querySelector(".site-header h1");
  const tabs = [...nav.querySelectorAll(".tab")];
  const N = tabs.length;
  const mq = window.matchMedia("(max-width: 600px)");     // keep in step with the mobile CSS breakpoint
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tuning
  const SPACING = 90;      // px between tabs (smaller = more overlap)
  const OVERLAP = 15;      // keep in step with margin-top in responsive.css   // px between neighbouring tabs along the track
  const BAND = 44;         // thickness of the dome track (px)
  const FLATNESS = 0.6;    // dome height compared with its half-width (lower = flatter)

  const NS = "http://www.w3.org/2000/svg";
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  let on = false, svg = null, g = null;
  let offset = 0, target = 0, raf = 0, last = 0;       // offset is measured in tabs; tab i sits at (i - offset)
  let drag = null, suppressClick = false;

  // ---- geometry: an arch, with a table of distances along its middle line ----
  function measure() {
    const W = nav.clientWidth;
    const rx = W / 2 - 2, ry = Math.round(rx * FLATNESS);
    const mrx = rx - BAND / 2, mry = ry - BAND / 2;          // the middle of the track, where the tabs ride
    const K = 240, ts = [], lens = [];
    let len = 0, px = 0, py = 0;
    for (let k = 0; k <= K; k++) {
      const t = -Math.PI / 2 + (Math.PI * k) / K;
      const x = mrx * Math.sin(t), y = -mry * Math.cos(t);
      if (k) len += Math.hypot(x - px, y - py);
      ts.push(t); lens.push(len); px = x; py = y;
    }
    g = { W, rx, ry, mrx, mry, H: ry, ts, lens, total: len, reach: len / 2 * 0.9 };
  }

  // x, y and tilt of the point that is distance d (px) along the track from the top centre

  function placeAt(d) {
    const half = g.total / 2;
    const u = clamp(d + half, 0, g.total);
    let lo = 0, hi = g.lens.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (g.lens[mid] <= u) lo = mid; else hi = mid; }
    const f = (u - g.lens[lo]) / ((g.lens[hi] - g.lens[lo]) || 1);
    const t = g.ts[lo] + (g.ts[hi] - g.ts[lo]) * f;
    return {
      x: g.W / 2 + g.mrx * Math.sin(t),
      y: g.H - g.mry * Math.cos(t) + Math.max(0, Math.abs(d) - half),   // past the end, slide under the panel
      a: Math.atan2(g.mry * Math.sin(t), g.mrx * Math.cos(t)),
    };
  }

  function layout() {
    const ring = N * SPACING;
    tabs.forEach((el, i) => {
      let d = (i - offset) * SPACING;
      d = ((((d + ring / 2) % ring) + ring) % ring) - ring / 2;
      const p = placeAt(d);
      const near = Math.min(1, Math.abs(d) / (g.total / 2));
      el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.a}rad) scale(${1.12 - 0.3 * near})`;
      el.style.zIndex = String(1000 - Math.round(Math.abs(d)));
    });
  }

  function build() {
    measure();
    nav.style.height = `${g.H}px`;
    const { W, rx, ry, H } = g, cx = W / 2, irx = rx - BAND, iry = ry - BAND;
    const d = `M ${cx - rx} ${H} A ${rx} ${ry} 0 0 1 ${cx + rx} ${H} L ${cx + irx} ${H} A ${irx} ${iry} 0 0 0 ${cx - irx} ${H} Z`;
    svg?.remove();
    nav.querySelector(".dome-shade")?.remove();
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "dome-svg");
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = `
      <defs><linearGradient id="dome-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#c3f3f78b"/><stop offset=".45" stop-color="#8fe0eea0"/>
        <stop offset=".5" stop-color="#63cee3a8"/><stop offset="1" stop-color="#3fb5cfac"/>
      </linearGradient></defs>
      <path d="${d}" fill="url(#dome-fill)" stroke="rgba(218, 245, 250, 0.55)" stroke-width="2"/>`;
    nav.prepend(svg);
    // shadow that sits on top of the lower tabs
    nav.insertAdjacentHTML("beforeend", `
      <svg class="dome-shade" width="${W}" height="${H}" aria-hidden="true">
        <defs><linearGradient id="dome-dim" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".3" stop-color="#06304f" stop-opacity="0"/>
          <stop offset=".85" stop-color="#06304f" stop-opacity=".55"/>
        </linearGradient></defs>
        <path d="${d}" fill="url(#dome-dim)"/>
      </svg>`);
    document.documentElement.style.setProperty("--dome-rise", `${Math.max(0, iry - 6 - OVERLAP)}px`);
    if (logo) document.documentElement.style.setProperty("--logo-h", `${logo.offsetHeight}px`);
    layout();
  }

  // ---- movement ----
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const diff = target - offset;
    if (Math.abs(diff) < 0.002) { offset = target; layout(); raf = 0; return; }
    offset += diff * (1 - Math.exp(-dt * 8));
    layout();
    raf = requestAnimationFrame(tick);
  }
  function kick() {
    if (reduceMotion) { offset = target; layout(); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function center(i, instant) {
    target = i + N * Math.round((offset - i) / N);          // the closest copy of tab i
    if (instant) { offset = target; layout(); } else kick();
  }
  const activeIndex = () => tabs.findIndex((t) => t.classList.contains("active"));

  // ---- input ----
  nav.addEventListener("pointerdown", (e) => {
    if (!on || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), v: 0, startOffset: offset, moved: false };
  });
  nav.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; nav.setPointerCapture(e.pointerId); }
    if (!drag.moved) return;
    const now = performance.now();
    drag.v = 0.5 * drag.v + 0.5 * ((e.clientX - drag.lastX) / Math.max(1, now - drag.lastT));   // px per ms
    drag.lastX = e.clientX; drag.lastT = now;
    offset = target = drag.startOffset - dx / SPACING;
    layout();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    suppressClick = true;                                    // a swipe shouldn't also "click" a tab
    setTimeout(() => { suppressClick = false; }, 60);
    target = Math.round(offset - (d.v * 180) / SPACING);     // fling a little, then settle on a tab
    kick();
  }
  nav.addEventListener("pointerup", endDrag);
  nav.addEventListener("pointercancel", endDrag);
  nav.addEventListener("click", (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); } }, true);

  tabs.forEach((el, i) => {
    el.addEventListener("click", () => { if (on) center(i); });
    el.addEventListener("focus", () => { if (on) center(i); });       // keyboard users can reach every tab
  });
  new MutationObserver(() => {                                        // opening a tab (e.g. from the URL) centres it
    const a = activeIndex();
    if (on && a >= 0 && !drag) center(a);
  }).observe(nav, { attributes: true, subtree: true, attributeFilter: ["class"] });

  // ---- switching between mobile and desktop ----
  let pending = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => { if (on) build(); });
  });

  function enable() {
    if (on) return;
    on = true;
    nav.classList.add("dome-on");
    offset = target = Math.max(0, activeIndex());
    build();
    ro.observe(nav);
    if (logo) ro.observe(logo);
  }
  function disable() {
    if (!on) return;
    on = false;
    ro.disconnect();
    cancelAnimationFrame(raf); raf = 0;
    nav.querySelector(".dome-shade")?.remove();
    nav.classList.remove("dome-on");
    nav.style.height = "";
    tabs.forEach((t) => t.removeAttribute("style"));
    document.documentElement.style.removeProperty("--dome-rise");
    document.documentElement.style.removeProperty("--logo-h");
  }
  mq.addEventListener("change", (e) => (e.matches ? enable() : disable()));
  if (mq.matches) enable();
})();
