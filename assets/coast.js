// The coastline stays still. Only the silhouettes in the sky are redrawn.
(() => {
  const canvas = document.querySelector('.coast canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.querySelector('#motion-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const flock = [
    [0, 0, 1], [-40, -16, .84], [-67, 17, .93], [-94, -26, .77],
    [-117, 34, .68], [-144, -18, .59], [-164, 50, .74], [-205, 54, .55],
  ];
  let width, height, frame, last, elapsed = 0;
  let paused = motion.matches;
  let visible = false;

  function paint() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#202c31';
    const scale = Math.min(1.5, Math.max(.73, width / 1050));
    const span = width + 260 * scale;
    const lead = ((elapsed / 28 + .46) % 1) * span - 26 * scale;
    flock.forEach(([dx, dy, size], i) => {
      const phase = elapsed * (4.2 + i * .13) + i * 2.6;
      const glide = Math.max(0, Math.sin(elapsed * 1.1 + i));
      const lift = Math.sin(phase) * (1 - glide) * 8 - 3;
      const drift = Math.sin(elapsed * .75 + i * .45);
      ctx.save();
      ctx.translate(lead + dx * scale, height * .265 + (dy + drift * 9) * scale);
      ctx.scale(scale * size, scale * size);
      ctx.rotate(drift * .12);
      ctx.beginPath();
      ctx.moveTo(-12, lift);
      ctx.quadraticCurveTo(-5, lift - 3, 0, -1);
      ctx.quadraticCurveTo(6, lift - 4, 12, lift - 1);
      ctx.quadraticCurveTo(5, lift - 1, 1, 1.5);
      ctx.lineTo(-1, 1.5);
      ctx.quadraticCurveTo(-6, lift, -12, lift);
      ctx.fill();
      ctx.restore();
    });
  }

  function animate(now) {
    if (now - last >= 1000 / 30) {
      elapsed += Math.min(100, now - last) / 1000;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(frame);
    button.hidden = false;
    button.textContent = paused ? 'Play animations' : 'Pause animations';
    syncDots();
    if (visible && !paused) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  // An unstructured field resolves into a grid, then disperses again.
  const dots = document.querySelector('.lab-evidence canvas');
  const plot = dots.getContext('2d');
  const columns = 96;
  const count = columns * 64;
  const rows = Math.ceil(count / columns);
  const points = Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963;
    const radius = Math.sqrt(i / count);
    return {
      x: 360 + Math.cos(angle) * radius * 340,
      y: 255 + Math.sin(angle) * radius * 220,
      endX: 20 + (i % columns) * 680 / (columns - 1),
      endY: 35 + Math.floor(i / columns) * 440 / (rows - 1),
      accent: i % columns === columns / 2,
    };
  });
  let dotsVisible = false, dotsFrame, progress = .5, previous;
  function drawDots(t) {
    plot.clearRect(0, 0, 720, 510);
    const ease = (1 - Math.cos(t * Math.PI * 2)) / 2;
    plot.fillStyle = '#254747';
    for (const point of points) {
      if (point.accent) continue;
      const x = point.x + (point.endX - point.x) * ease;
      const y = point.y + (point.endY - point.y) * ease;
      plot.fillRect(x - 1, y - 1, 2, 2);
    }
    for (const point of points) {
      if (!point.accent) continue;
      plot.beginPath();
      plot.arc(point.x + (point.endX - point.x) * ease, point.y + (point.endY - point.y) * ease, 2.5, 0, Math.PI * 2);
      plot.fillStyle = '#b53917';
      plot.fill();
    }
  }
  function settle(now) {
    if (now - previous >= 1000 / 30) {
      progress = (progress + Math.min(100, now - previous) / 12000) % 1;
      previous = now;
      drawDots(progress);
    }
    dotsFrame = requestAnimationFrame(settle);
  }
  function syncDots() {
    cancelAnimationFrame(dotsFrame);
    drawDots(progress);
    if (dotsVisible && !paused) {
      previous = performance.now();
      dotsFrame = requestAnimationFrame(settle);
    }
  }
  new ResizeObserver(() => {
    const scale = Math.min(3, devicePixelRatio) * dots.clientWidth / 720;
    dots.width = Math.round(720 * scale);
    dots.height = Math.round(510 * scale);
    plot.setTransform(scale, 0, 0, scale, 0, 0);
    drawDots(progress);
  }).observe(dots);
  new IntersectionObserver(([entry]) => {
    dotsVisible = entry.intersectionRatio >= .25;
    syncDots();
  }, { threshold: .25 }).observe(dots);

  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 3);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  button.addEventListener('click', () => { paused = !paused; sync(); });
})();
