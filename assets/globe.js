// About: the globe behind the name, whole from the start. Three rings lie flat around it, and
// scrolling opens them into an armillary sphere, the old instrument for comparing positions in the sky.
(() => {
  const canvas = document.querySelector('.about-globe canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const moves = window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // phase follows the scroll, from 0 to 1. sweep draws the rings once, on arrival.
  const state = { phase: moves ? 0 : 1, sweep: moves ? 0 : 1 };
  const rad = Math.PI / 180, tilt = 20 * rad, roll = 14 * rad;
  const ink = '#141413', red = '#c33a18';
  const rings = [
    { radius: 1.2, open: 23, node: 20, from: 200, travel: 150, size: 4 },
    { radius: 1.31, open: 62, node: -35, from: 320, travel: -170, size: 5 },
    { radius: 1.43, open: 90, node: 68, from: 95, travel: 215, size: 7, main: true },
  ];
  let side = 0, px = 1;
  const view = (x, y, z) => {
    const v = y * Math.cos(tilt) - z * Math.sin(tilt), d = y * Math.sin(tilt) + z * Math.cos(tilt);
    return [x * Math.cos(roll) + v * Math.sin(roll), x * Math.sin(roll) - v * Math.cos(roll), d];
  };
  const onGlobe = (lat, lon) => view(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
  const onRing = (ring, angle, radius = ring.radius) => {
    const lean = ring.open * rad * state.phase, node = ring.node * rad;
    const x = Math.cos(angle) * radius, side_ = Math.sin(angle) * radius;
    const y = side_ * Math.sin(lean), z = side_ * Math.cos(lean);
    return view(x * Math.cos(node) + z * Math.sin(node), y, z * Math.cos(node) - x * Math.sin(node));
  };
  // The far side shows faintly through the globe.
  const depth = ([x, y, z]) => (z > 0 ? 1 : Math.hypot(x, y) < 1 ? .14 : .5);
  function line(point, color, width, steps = 90, amount = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * px;
    let before = point(0), shade = depth(before);
    ctx.beginPath();
    ctx.moveTo(before[0], before[1]);
    for (let i = 1; i <= steps * amount; i += 1) {
      const p = point(i / steps), next = depth(p);
      ctx.lineTo(p[0], p[1]);
      if (next !== shade) {
        ctx.globalAlpha = shade;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        shade = next;
      }
    }
    ctx.globalAlpha = shade;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function draw() {
    if (!side) return;
    const { phase, sweep } = state, unit = side * .335;
    ctx.setTransform(unit, 0, 0, unit, side / 2, side / 2);
    ctx.clearRect(-3, -3, 6, 6);
    px = canvas.width / canvas.clientWidth / unit;
    const spin = phase * 1.5;
    for (let i = 0; i < 24; i += 1) line((t) => onGlobe((t * 180 - 90) * rad, i * 15 * rad + spin), '#5e5d59', .8, 60);
    for (let lat = -60; lat <= 60; lat += 30) line((t) => onGlobe(lat * rad, t * 360 * rad), '#87867f', .7);
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, 7);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4 * px;
    ctx.stroke();
    // The chosen meridian keeps facing the reader while the others turn.
    line((t) => onGlobe((t * 180 - 90) * rad, -.38), red, 2.6);

    for (const ring of rings) {
      line((t) => onRing(ring, t * 360 * rad), ink, ring.main ? 1.5 : 1.1, 180, sweep);
      if (ring.main) {
        line((t) => onRing(ring, t * 360 * rad, ring.radius + .055), ink, .8, 180, sweep);
        for (let deg = 0; deg < 360 * sweep; deg += 5) {
          const a = onRing(ring, deg * rad), b = onRing(ring, deg * rad, ring.radius + (deg % 30 ? .028 : .055));
          ctx.globalAlpha = depth(a);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.lineWidth = .8 * px;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      const at = onRing(ring, (ring.from + ring.travel * phase) * rad);
      ctx.beginPath();
      ctx.arc(at[0], at[1], ring.size * px * sweep, 0, 7);
      ctx.globalAlpha = depth(at);
      ctx.fillStyle = ring.main ? red : ink;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  new ResizeObserver(() => {
    side = canvas.width = canvas.height = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    draw();
  }).observe(canvas);
  if (!moves) return;
  gsap.to(state, { sweep: 1, duration: 1.8, ease: 'power2.inOut', onUpdate: draw });
  gsap.to(state, {
    phase: 1, ease: 'none', onUpdate: draw,
    scrollTrigger: { trigger: '.about-story', start: 'top top', end: 'bottom bottom', scrub: .5 },
  });
})();
