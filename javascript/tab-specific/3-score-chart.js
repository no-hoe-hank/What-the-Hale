// Top-10 score chart: one colour-coded line per player over the past week.
// "Now" is fixed at the 6-day mark (one empty day sits to its right, used for name labels),
// so the lines' ends only move up and down while the time axis scrolls left beneath them.
//
// Usage: const chart = createScoreChart(canvasElement);
//        chart.setData([{ key, name, score, history: [[timeInMs, score], ...] }, ...])  // best player first
//        chart.destroy();

function createScoreChart(canvas) {
  const DAY = 864e5;
  const WEEK = 7 * DAY;
  const RAMP = 2.5 * 36e5;                  // a score change is drawn as a short slope this long
  const PALETTE = ["#ff7a00", "#1e88e5", "#2fb344", "#e91e8c", "#8e44ff",
                   "#00a6a6", "#e6b800", "#e53935", "#5c6bc0", "#8d6e63"];
  const INK = "#06304f";
  const pad = { l: 50, r: 64, t: 12, b: 26 };   // right margin leaves room for the player names
  const font = (getComputedStyle(document.documentElement).getPropertyValue("--humanist") || "sans-serif").trim();

  const ctx = canvas.getContext("2d");
  const colors = new Map();                 // player key -> colour (kept while they stay in the top 10)
  const seen = new Map();                   // player key -> last score we saw
  const shown = new Map();                  // player key -> animated height of the line's end
  let players = [], dom = null, w = 0, h = 0, raf = 0, last = 0;

  const niceStep = (x) => {
    const p = Math.pow(10, Math.floor(Math.log10(x)));
    const f = x / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  };

  // Keep the baseline at zero and size the upper bound to the highest score
  // visible this week, so the leader's score drives the scale without clipping others.
  function targetDomain() {
    const t0 = Date.now() - 6 * DAY;
    let hi = 0;
    for (const p of players) {
      const vals = [p.score, ...p.hist.filter(([t]) => t > t0).map(([, v]) => v)];
      const carry = p.hist.filter(([t]) => t <= t0).pop();
      if (carry) vals.push(carry[1]);
      for (const v of vals) hi = Math.max(hi, v);
    }
    if (!Number.isFinite(hi) || hi <= 0) return { lo: 0, hi: 100 };
    const paddedHi = hi * 1.1;
    const step = niceStep(paddedHi / 4);
    return { lo: 0, hi: Math.ceil(paddedHi / step) * step };
  }

  function setData(list) {
    const now = Date.now();
    const keep = new Set(list.map((p) => p.key));
    for (const m of [colors, seen, shown]) for (const k of [...m.keys()]) if (!keep.has(k)) m.delete(k);

    players = list.map((p) => {
      if (!colors.has(p.key)) {
        const taken = [...colors.values()];
        colors.set(p.key, PALETTE.find((c) => !taken.includes(c)) || "#888");
      }
      const hist = p.history.slice();
      // if the recorded history is behind the leaderboard, show the new score from now
      if (hist.length && hist[hist.length - 1][1] !== p.score) hist.push([now, p.score]);
      if (!shown.has(p.key)) shown.set(p.key, p.score);
      seen.set(p.key, p.score);
      return { ...p, hist, color: colors.get(p.key) };
    });
    if (!dom) dom = targetDomain();
    kick();
  }

  // Animation only runs while something is actually moving; otherwise nothing is redrawn
  function kick() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const k = 1 - Math.exp(-6 * dt);
    let moving = false;
    for (const p of players) {
      const d = p.score - shown.get(p.key);
      if (Math.abs(d) < 0.05) shown.set(p.key, p.score);
      else { shown.set(p.key, shown.get(p.key) + d * k); moving = true; }
    }
    const tgt = targetDomain();
    for (const side of ["lo", "hi"]) {
      const d = tgt[side] - dom[side];
      if (Math.abs(d) < 0.05) dom[side] = tgt[side];
      else { dom[side] += d * k; moving = true; }
    }
    draw();
    raf = moving ? requestAnimationFrame(tick) : 0;
  }

  function draw() {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.font = `11px ${font}`;
    const now = Date.now(), t0 = now - 6 * DAY;
    const L = pad.l, R = w - pad.r, T = pad.t, B = h - pad.b, pw = R - L, ph = B - T;
    const X = (t) => L + ((t - t0) / WEEK) * pw;
    const headX = X(now);

    if (!players.length || !dom) {
      ctx.fillStyle = INK; ctx.textAlign = "center";
      ctx.fillText("No scores yet", w / 2, h / 2);
      return;
    }
    const Y = (v) => B - ((v - dom.lo) / (dom.hi - dom.lo || 1)) * ph;

    // glassy plot area
    const g = ctx.createLinearGradient(0, T, 0, B);
    g.addColorStop(0, "rgba(255,255,255,.8)");
    g.addColorStop(0.5, "rgba(255,255,255,.4)");
    g.addColorStop(1, "rgba(255,214,170,.4)");
    ctx.fillStyle = g;
    ctx.fillRect(L, T, pw, ph);
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2;
    ctx.strokeRect(L, T, pw, ph);

    // y axis
    const step = niceStep((dom.hi - dom.lo) / 4);
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
    for (let v = Math.ceil(dom.lo / step) * step; v <= dom.hi + 1e-6; v += step) {
      const y = Math.round(Y(v)) + 0.5;
      ctx.strokeStyle = "rgba(6,48,79,.22)";
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke();
      ctx.fillStyle = INK;
      const compactNumber = (n) => n >= 1_000 ? `${Math.round(n / 100) / 10}k` : n.toLocaleString();
      ctx.fillText(compactNumber(v), L - 6, y);
      //ctx.fillText(Math.round(v).toLocaleString(), L - 6, y);
    }

    // time axis: a line at each midnight, labelled with the weekday; these scroll left as time passes
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    const day = new Date(t0); day.setHours(24, 0, 0, 0);
    for (; day.getTime() < t0 + WEEK; day.setDate(day.getDate() + 1)) {
      const x = Math.round(X(day.getTime())) + 0.5;
      ctx.strokeStyle = "rgba(6,48,79,.22)";
      ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, B); ctx.stroke();
      if (Math.abs(x - headX) > 30) {
        ctx.fillStyle = INK;
        ctx.fillText(day.toLocaleDateString(undefined, { weekday: "short" }), x + 3, B + 15);
      }
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255,122,0,.7)"; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(headX, T); ctx.lineTo(headX, B); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#c94a00"; ctx.textAlign = "center";
    ctx.fillText("now", headX, B + 15);

    // lines (best player drawn last, so they sit on top)
    const labels = [];
    ctx.save();
    ctx.beginPath(); ctx.rect(L, T, pw, ph); ctx.clip();
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const p of [...players].reverse()) {
      const hv = shown.get(p.key);
      const pts = [];
      let prevT = t0, prevV;
      for (const [t, v] of p.hist) if (t <= t0) prevV = v;          // value the week started with
      if (prevV !== undefined) pts.push([t0, prevV]);
      for (const [t, v] of p.hist) {
        if (t <= t0 || t > now) continue;
        if (prevV !== undefined) pts.push([Math.max(prevT, t - RAMP), prevV]);
        pts.push([t, v]);
        prevT = t; prevV = v;
      }
      pts.push([now, hv]);
      if (headX - X(pts[0][0]) < 14) pts.unshift([now - (14 / pw) * WEEK, pts[0][1]]);   // stub for brand-new lines

      ctx.beginPath();
      pts.forEach(([t, v], i) => (i ? ctx.lineTo(X(t), Y(v)) : ctx.moveTo(X(t), Y(v))));
      ctx.strokeStyle = p.color; ctx.lineWidth = 2.5;
      ctx.shadowColor = p.color; ctx.shadowBlur = 4;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // glossy dot at the end of the line
      const y = Y(hv);
      ctx.beginPath(); ctx.arc(headX, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(headX - 1.5, y - 1.5, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fill();
      labels.push({ y, name: p.name, color: p.color });
    }
    ctx.restore();

    // names beside the line ends, nudged apart so they don't overlap
    labels.sort((a, b) => a.y - b.y);
    for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 13);
    for (let i = labels.length - 1; i >= 0; i--) {
      const max = i === labels.length - 1 ? B - 5 : labels[i + 1].y - 13;
      labels[i].y = Math.min(labels[i].y, max);
    }
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    const room = w - 4 - (headX + 20);
    for (const l of labels) {
      let name = l.name;
      while (name.length > 1 && ctx.measureText(name).width > room) name = name.slice(0, -1);
      if (name !== l.name) name = name.slice(0, -1) + "…";
      ctx.fillStyle = l.color; ctx.fillRect(headX + 9, l.y - 4, 8, 8);
      ctx.fillStyle = INK; ctx.fillText(name, headX + 20, l.y);
    }
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const clock = setInterval(draw, 60000);   // the time axis only moves ~1px per 20 minutes, so once a minute is plenty

  function destroy() {
    cancelAnimationFrame(raf);
    clearInterval(clock);
    observer.disconnect();
  }

  return { setData, destroy };
}
