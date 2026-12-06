// "pay me money" button behaviours:
//   1) a copy that roams the background (slide / hop / jump / tadpole) and chases the cursor
//   2) the real button on the Pay tab, which slowly creeps after the cursor
// Usage: const moneyButtons = createMoneyButtons({ url, label });

function createMoneyButtons({ url, label }) {
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tuning: change these numbers to change how the buttons behave
  const TUNE = {
    TRIGGER: 110,            // px: cursor this close to the roaming button wakes it up
    CHASE_SPEED: 190,        // px/s: roaming button's top chase speed (a quick cursor outruns it)
    FLEE_RATE: 250,          // px/s: cursor pulling away faster than this...
    FLEE_TIME: 0.3,          // ...for this many seconds makes the roaming button give up
    WAIT: [4, 15],            // seconds the roaming button stays offscreen between passes
    PAY_DELAY: 6,            // seconds on the Pay tab before the button starts creeping toward you
    PAY_SPEED: [40, 120],    // px/s: creep speed starts slow and ramps up to this
    PAY_FLEE_RATE: 70,       // the Pay tab button is slower, so it gives up more easily
  };

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  // Where the mouse is (touch screens are ignored, so phones just see the roaming)
  const cursor = { x: 0, y: 0, here: false };
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    cursor.x = e.clientX;
    cursor.y = e.clientY;
    cursor.here = true;
  });
  document.documentElement.addEventListener("mouseleave", () => { cursor.here = false; });

  // Move b toward (tx, ty) with eased speed, so starts and stops are smooth. Returns the distance.
  function steer(b, tx, ty, maxSpeed, dt) {
    const dx = tx - b.x, dy = ty - b.y;
    const d = Math.hypot(dx, dy) || 0.0001;
    const want = Math.min(maxSpeed, d * 3);       // slow down when close
    const k = 1 - Math.exp(-5 * dt);
    b.vx += (dx / d * want - b.vx) * k;
    b.vy += (dy / d * want - b.vy) * k;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    return d;
  }

  // True once the cursor has been pulling away quickly for long enough
  function fleeWatcher(rate, time) {
    let prev = null, timer = 0;
    return {
      reset() { prev = null; timer = 0; },
      update(dist, dt) {
        if (prev !== null && dt > 0) {
          timer = (dist - prev) / dt > rate ? timer + dt : Math.max(0, timer - dt * 2);
        }
        prev = dist;
        return timer > time;
      },
    };
  }

  // ---------- Roaming background button ----------

  // A "plan" is one trip across the screen: { T: seconds, at(t) -> { x, y, rot, sx, sy } }
  function buildPlan(name, vw, vh, bw, bh) {
    const M = bw / 2 + 24;
    const inside = (x, y) => x > -M && x < vw + M && y > -M && y < vh + M;

    // A straight line through a random spot at a random angle, starting and ending offscreen
    const a = rand(0, Math.PI * 2), ux = Math.cos(a), uy = Math.sin(a);
    const cx = vw * rand(0.2, 0.8), cy = vh * rand(0.2, 0.8);
    const edge = (sign) => {
      let k = 0;
      while (inside(cx + ux * sign * k, cy + uy * sign * k)) k += 10;
      return { x: cx + ux * sign * k, y: cy + uy * sign * k };
    };
    const S = edge(-1), E = edge(1);
    const len = Math.hypot(E.x - S.x, E.y - S.y);
    const along = (s) => ({ x: S.x + (E.x - S.x) * s, y: S.y + (E.y - S.y) * s });
    const dir = ux >= 0 ? 1 : -1;

    if (name === "slide") {
      const T = Math.max(8, len / rand(110, 150));
      return { T, at: (t) => ({ ...along(t / T), rot: 0, sx: 1, sy: 1 }) };
    }

    if (name === "hop") {                       // crouch, spring, fly, land, repeat
      const cycle = 1.1, N = Math.max(3, Math.ceil(len / rand(110, 150))), H = rand(60, 100);
      return {
        T: N * cycle,
        at(t) {
          const k = Math.min(N - 1, Math.floor(t / cycle));
          const ph = t / cycle - k;             // 0..1 within this hop
          let s = k / N, dy = 0, sx = 1, sy = 1, rot = 0, squash = 0;
          if (ph < 0.3) squash = ph / 0.3;                       // crouching
          else if (ph < 0.8) {                                    // in the air
            const u = (ph - 0.3) / 0.5;
            s = (k + u) / N;
            dy = -H * 4 * u * (1 - u);
            sy = 1 + 0.15 * Math.sin(Math.PI * u);
            sx = 1 - 0.07 * Math.sin(Math.PI * u);
            rot = (u - 0.5) * 0.3 * dir;
          } else {                                                // landing
            s = (k + 1) / N;
            squash = 1 - (ph - 0.8) / 0.2;
          }
          if (squash) { sy = 1 - 0.22 * squash; sx = 1 + 0.12 * squash; }
          const p = along(s);
          return { x: p.x, y: p.y + dy, rot, sx, sy };
        },
      };
    }

    if (name === "jump") {
      // Shoots up from below the screen along y = x² (curving ever steeper),
      // then floats back down along an upside-down parabola.
      const d = Math.random() < 0.5 ? 1 : -1;
      const x0 = d > 0 ? vw * rand(0.05, 0.4) : vw * rand(0.6, 0.95);
      const yBase = vh + bh / 2 + 30;
      const apexY = vh * rand(0.1, 0.45);
      const H = yBase - apexY;
      const Tr = 2.4, Tf = 5.6;                 // quick rise, slow float down
      const vx = vw * rand(0.04, 0.07);         // steady sideways drift
      return {
        T: Tr + Tf,
        at(t) {
          const x = x0 + d * vx * t;
          if (t < Tr) {
            const u = t / Tr;
            return { x, y: yBase - H * u * u, rot: -d * 0.3 * u, sx: 1 - 0.1 * u, sy: 1 + 0.18 * u };
          }
          const v = (t - Tr) / Tf;
          return { x, y: apexY + H * v * v, rot: d * 0.3 * (2 * v - 1), sx: 1 - 0.1 * (1 - v), sy: 1 + 0.18 * (1 - v) };
        },
      };
    }

    // tadpole: wiggles side to side while wriggling forward
    const T = Math.max(8, len / 100);
    const amp = 28, w = Math.PI * 2 * 0.9, fwd = len / T;
    return {
      T,
      at(t) {
        const p = along(t / T + 0.008 * Math.sin(w * 1.6 * t));   // little forward surges
        const off = amp * Math.sin(w * t);
        return {
          x: p.x - uy * off, y: p.y + ux * off,
          rot: 0.4 * Math.atan2(amp * w * Math.cos(w * t), fwd),
          sx: 1 + 0.05 * Math.sin(w * 2 * t), sy: 1,
        };
      },
    };
  }

  let r = null;   // roamer, created the first time it's switched on

  function createRoamer() {
    const el = document.createElement("a");
    el.className = "btn money-roamer";
    el.href = url;
    el.target = "_blank";
    el.rel = "noopener";
    el.textContent = label;
    el.tabIndex = -1;                           // it's a decorative copy; the real button is on the Pay tab
    el.setAttribute("aria-hidden", "true");
    el.style.transform = "translate(-9999px, -9999px)";
    document.body.appendChild(el);

    const s = {
      el, raf: 0, state: "wait", timer: 0, last: 0, t: 0, plan: null, lastMotion: null,
      b: { x: -9999, y: -9999, vx: 0, vy: 0 },
      vis: { rot: 0, sx: 1, sy: 1 },
      flee: fleeWatcher(TUNE.FLEE_RATE, TUNE.FLEE_TIME),
    };

    s.frame = (now) => {
      s.raf = requestAnimationFrame(s.frame);
      const dt = Math.min((now - s.last) / 1000, 0.05);
      s.last = now;
      const vw = window.innerWidth, vh = window.innerHeight;
      const bw = el.offsetWidth, bh = el.offsetHeight;
      const M = bw / 2 + 30;
      const { b, vis } = s;
      const easeVis = (rot) => {
        const k = 1 - Math.exp(-8 * dt);
        vis.rot += (rot - vis.rot) * k;
        vis.sx += (1 - vis.sx) * k;
        vis.sy += (1 - vis.sy) * k;
      };

      if (s.state === "wait") {
        b.x = b.y = -9999;
        s.timer -= dt;
        if (s.timer <= 0) {
          // pick a motion different from the last one and stick with it for the whole trip
          s.lastMotion = pick(["slide", "hop", "jump", "tadpole"].filter((m) => m !== s.lastMotion));
          s.plan = buildPlan(s.lastMotion, vw, vh, bw, bh);
          s.t = 0;
          s.state = "pass";
        }
      } else if (s.state === "pass") {
        s.t = Math.min(s.t + dt, s.plan.T);
        const p = s.plan.at(s.t);
        b.x = p.x; b.y = p.y; vis.rot = p.rot; vis.sx = p.sx; vis.sy = p.sy;
        const onScreen = b.x > 0 && b.x < vw && b.y > 0 && b.y < vh;
        if (s.t >= s.plan.T) {
          s.state = "wait";
          s.timer = rand(...TUNE.WAIT);
        } else if (cursor.here && onScreen && Math.hypot(cursor.x - b.x, cursor.y - b.y) < TUNE.TRIGGER) {
          b.vx = b.vy = 0;
          s.flee.reset();
          s.state = "chase";
        }
      } else if (s.state === "chase") {
        const d = steer(b, cursor.x, cursor.y, TUNE.CHASE_SPEED, dt);
        easeVis(clamp(b.vx / TUNE.CHASE_SPEED * 0.25, -0.25, 0.25));   // lean into the chase
        if (!cursor.here || s.flee.update(d, dt)) s.state = "leave";
      } else {                                   // "leave": give up and drift off the nearest edge
        const edges = [[b.x, -M * 2, b.y], [vw - b.x, vw + M * 2, b.y], [b.y, b.x, -M * 2], [vh - b.y, b.x, vh + M * 2]];
        const [, tx, ty] = edges.reduce((best, e) => (e[0] < best[0] ? e : best));
        steer(b, tx, ty, 170, dt);
        easeVis(0);
        if (b.x < -M || b.x > vw + M || b.y < -M || b.y > vh + M) {
          s.state = "wait";
          s.timer = rand(...TUNE.WAIT);
        }
      }

      el.style.transform =
        `translate3d(${b.x - bw / 2}px, ${b.y - bh / 2}px, 0) rotate(${vis.rot}rad) scale(${vis.sx}, ${vis.sy})`;
    };
    return s;
  }

  // Turn the roaming button on or off (it's switched off while you're on the Pay tab)
  function setRoamerActive(on) {
    if (reduceMotion) return;
    if (!on) {
      if (r) { cancelAnimationFrame(r.raf); r.raf = 0; r.el.style.display = "none"; }
      return;
    }
    if (!r) r = createRoamer();
    if (r.raf) return;
    r.el.style.display = "";
    r.b.x = r.b.y = -9999;
    r.state = "wait";
    r.timer = rand(1.5, 4);
    r.last = performance.now();
    r.raf = requestAnimationFrame(r.frame);
  }

  // ---------- The real button on the Pay tab ----------
  let payRaf = 0, payEl = null;

  function startPayChaser(el) {
    stopPayChaser();
    if (reduceMotion || !el) return;
    payEl = el;
    const o = { x: 0, y: 0, vx: 0, vy: 0 };     // how far the button has crept from its home spot
    const flee = fleeWatcher(TUNE.PAY_FLEE_RATE, TUNE.FLEE_TIME);
    let state = "idle", timer = TUNE.PAY_DELAY, chaseTime = 0, last = performance.now();

    function frame(now) {
      payRaf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // where the button's centre would be if it were at home (works even if the page scrolls)
      const rect = el.getBoundingClientRect();
      const hx = rect.left + rect.width / 2 - o.x;
      const hy = rect.top + rect.height / 2 - o.y;

      if (state === "idle") {
        timer -= dt;
        if (timer <= 0 && cursor.here) { state = "chase"; chaseTime = 0; flee.reset(); }
      } else if (state === "chase") {
        chaseTime += dt;
        const speed = Math.min(TUNE.PAY_SPEED[1], TUNE.PAY_SPEED[0] + chaseTime * 8);   // slowly gets bolder
        const d = steer(o, cursor.x - hx, cursor.y - hy, speed, dt);
        if (!cursor.here || flee.update(d, dt)) state = "return";
      } else {                                   // "return": give up and shuffle back home
        if (steer(o, 0, 0, 90, dt) < 2) {
          o.x = o.y = o.vx = o.vy = 0;
          state = "idle";
          timer = TUNE.PAY_DELAY * 0.7;
        }
      }
      el.style.transform = `translate(${o.x}px, ${o.y}px)`;
    }
    payRaf = requestAnimationFrame(frame);
  }

  function stopPayChaser() {
    cancelAnimationFrame(payRaf);
    payRaf = 0;
    if (payEl) payEl.style.transform = "";
    payEl = null;
  }

  return { setRoamerActive, startPayChaser, stopPayChaser };
}
