// Decorative fish animation used by the home-page button.
function releaseFish() {
  const FISH_FACES_RIGHT = false;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(230, vw * 0.34);
  const h = w * 0.55;
  const margin = w * 0.8;

  const fish = document.createElement("img");
  fish.className = "swimming-fish";
  fish.src = "images/fishgif.gif";
  fish.alt = "";
  fish.setAttribute("aria-hidden", "true");
  fish.style.width = `${w}px`;
  fish.style.height = `${h}px`;
  fish.style.zIndex = Math.random() < 0.5 ? "0" : "5";
  document.body.appendChild(fish);

  const fromLeft = Math.random() < 0.5;
  let x = fromLeft ? -margin : vw + margin;
  let y = h + Math.random() * Math.max(0, vh - 2 * h);
  let heading = fromLeft ? 0 : Math.PI;
  let flip = fromLeft ? 1 : -1;

  const route = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => ({
    x: vw * (0.08 + Math.random() * 0.84),
    y: h + Math.random() * Math.max(0, vh - 2 * h),
  }));
  const exitRight = Math.random() < 0.5;
  const exit = {
    x: exitRight ? vw + margin * 2 : -margin * 2,
    y: h + Math.random() * Math.max(0, vh - 2 * h),
  };

  const speed = 130 + Math.random() * 90;
  const TURN = 1.6;
  const reach = (speed * 1.25 / TURN) * 1.2;
  let legTime = 0;
  let total = 0;
  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    total += dt;
    legTime += dt;

    const finalLeg = route.length === 0;
    const target = finalLeg ? exit : route[0];
    let diff = Math.atan2(target.y - y, target.x - x) - heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    heading += Math.max(-TURN * dt, Math.min(TURN * dt, diff));

    const v = speed * (1 + 0.25 * Math.sin(total * 3));
    x += Math.cos(heading) * v * dt;
    y += Math.sin(heading) * v * dt;

    if (!finalLeg && (Math.hypot(target.x - x, target.y - y) < reach || legTime > 8 || total > 45)) {
      route.shift();
      legTime = 0;
    }

    if (route.length === 0 && (x < -margin || x > vw + margin)) {
      fish.remove();
      return;
    }

    const want = Math.cos(heading) >= 0 ? 1 : -1;
    flip += Math.max(-dt * 5, Math.min(dt * 5, want - flip));

    const tilt = Math.atan2(Math.sin(heading), Math.abs(Math.cos(heading)));
    const angle = tilt * (flip < 0 ? -1 : 1) * 0.6 + Math.sin(total * 6) * 0.04;
    const bob = Math.sin(total * 2.2) * 6;
    const scaleX = flip * (FISH_FACES_RIGHT ? 1 : -1);

    fish.style.transform =
      `translate(${x - w / 2}px, ${y - h / 2 + bob}px) rotate(${angle}rad) scaleX(${scaleX})`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
