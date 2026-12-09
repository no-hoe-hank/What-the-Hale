// Decorative fish animation used by the home-page button.
function releaseFish() {
 // Set to true if your fish gif faces right, false if it faces left
  const FISH_FACES_RIGHT = false;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(230, vw * 0.34);       // fish size
  const h = w * 0.55;
  const margin = w * 0.8;                   // how far past the edge counts as "fully offscreen"

  const fish = document.createElement("img");
  fish.className = "swimming-fish";         // position: fixed in the CSS, so it never changes the page height
  fish.src = "images/fishgif.gif";
  fish.alt = "";
  fish.setAttribute("aria-hidden", "true");
  fish.style.width = `${w}px`;
  fish.style.height = `${h}px`;
  fish.style.zIndex = Math.random() < 0.5 ? "0" : "5";   // behind the page content, or in front of it
  document.body.appendChild(fish);

// Start just beyond a random side, at a random height
  const fromLeft = Math.random() < 0.5;
  let x = fromLeft ? -margin : vw + margin;
  let y = h + Math.random() * (vh - 2 * h);
  let heading = fromLeft ? 0 : Math.PI;     // direction of travel, in radians
  let flip = fromLeft ? 1 : -1;             // -1..1, glides between facing left and right

  // Route: 1-3 random spots on screen, then out past a random side
  const route = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => ({
    x: vw * (0.08 + Math.random() * 0.84),
    y: h + Math.random() * (vh - 2 * h),
  }));
  const exitRight = Math.random() < 0.5;
  const exit = { x: exitRight ? vw + margin * 2 : -margin * 2, y: h + Math.random() * (vh - 2 * h) };

  const speed = 130 + Math.random() * 90;   // px per second
  const TURN = 1.6;                         // max turning speed (radians per second): lower = wider, lazier curves
  const reach = (speed * 1.25 / TURN) * 1.2; // how close counts as "arrived" at a spot
  let legTime = 0;                          // time spent heading to the current spot
  let total = 0;
  let last = performance.now();


 function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    total += dt;
    legTime += dt;

    // Steer toward the next spot (or the exit), turning only a little each frame
    const finalLeg = route.length === 0;
    const target = finalLeg ? exit : route[0];
    let diff = Math.atan2(target.y - y, target.x - x) - heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));            // wrap to -π..π
    heading += Math.max(-TURN * dt, Math.min(TURN * dt, diff));

    // Swim in little bursts: a gentle speed-up and glide
    const v = speed * (1 + 0.25 * Math.sin(total * 3));
    x += Math.cos(heading) * v * dt;
    y += Math.sin(heading) * v * dt;

    // Move on when we arrive, or if a spot takes too long, or if the swim drags on
    if (!finalLeg && (Math.hypot(target.x - x, target.y - y) < reach || legTime > 8 || total > 45)) {
      route.shift();
      legTime = 0;
    }

    // Only remove the fish once it is fully off either side of the screen
    if (route.length === 0 && (x < -margin || x > vw + margin)) {
      fish.remove();
      return;
    }

    // Turn around smoothly (the fish narrows and widens instead of snapping)
    const want = Math.cos(heading) >= 0 ? 1 : -1;
    flip += Math.max(-dt * 5, Math.min(dt * 5, want - flip));

    // Tilt nose up/down with the swim direction, plus a small tail wag and bob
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
