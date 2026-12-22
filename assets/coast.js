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
    drawChart();
    if (visible && !paused) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  // The shoreline is fixed. Only the survey resolution changes.
  const chart = document.querySelector('.lab-evidence canvas');
  const ink = chart.getContext('2d');
  const plate = document.createElement('canvas');
  const tau = Math.PI * 2;
  const sea = '#204748';
  const vermilion = '#b73c1c';
  const paper = '#e8e6dc';
  const samples = 1536;
  function coast(i, level = 1) {
    const a = tau * i / samples;
    const depth = Math.max(0, 1 - level);
    const wave = n => Math.sin(a * n + n * 1.4 + depth * 2.2);
    const hills = .16 * wave(3) + .11 * wave(5) + .085 * wave(9) + .05 * wave(16);
    const rocks = .033 * wave(29) + .023 * wave(47) + .014 * wave(93) + .01 * wave(157) + .006 * wave(337);
    const r = level * (.94 + hills * Math.min(1, level ** 2) + rocks * Math.exp(-6 * Math.abs(1 - level)));
    const x = 220 * r * Math.cos(a);
    const y = 145 * r * Math.sin(a);
    return [360 + x + .32 * y + depth * 67, 250 + y - .36 * x - depth * 22];
  }
  function engrave(scale) {
    plate.width = chart.width;
    plate.height = chart.height;
    const g = plate.getContext('2d');
    g.scale(scale, scale);
    g.strokeStyle = sea;
    g.save();
    g.translate(360, 250);
    g.globalAlpha = .35;
    for (let i = 0; i < 180; i++) {
      g.rotate(tau / 180);
      g.beginPath();
      g.moveTo(232, 0);
      g.lineTo(i % 15 ? 236 : 244, 0);
      g.stroke();
    }
    g.globalAlpha = .19;
    g.beginPath();
    g.arc(0, 0, 229, 0, tau);
    g.moveTo(-308, 0);
    g.lineTo(308, 0);
    g.moveTo(0, -250);
    g.lineTo(0, 250);
    g.stroke();
    g.restore();
    // Contours are etched once, independently of the animated traverse.
    for (let j = 39; j > 0; j--) {
      const level = j / 32;
      g.beginPath();
      for (let i = 0; i < samples; i++) g.lineTo(...coast(i, level));
      g.closePath();
      if (j === 32) {
        g.globalAlpha = 1;
        g.fillStyle = paper;
        g.fill();
      }
      g.globalAlpha = j > 32 ? (40 - j) / 18 : .78;
      g.lineWidth = j === 32 ? 2 : j > 32 ? .9 : j % 5 ? 1 : 1.9;
      g.stroke();
    }
  }

  const survey = Array.from({ length: 64 }, (_, i) => coast(i * samples / 64));
  const readout = document.querySelector('.survey-readout');
  const outline = points => points.reduce((sum, [x, y], i) => {
    const [a, b] = points.at(i - 1);
    return sum + Math.hypot(x - a, y - b);
  }, 0);
  const firstOutline = outline(survey.filter((_, i) => i % 8 === 0));
  // From 0, the first eight points, to 3, every point on the coast. The reader's scroll moves it.
  const reading = { phase: 3 };
  function drawChart() {
    ink.clearRect(0, 0, 720, 510);
    ink.drawImage(plate, 0, 0, 720, 510);
    // Subdivide each chord, letting the new survey marks settle on the coast.
    const phase = paused ? 3 : reading.phase;
    const step = 8 >> Math.min(2, Math.floor(phase));
    const part = Math.min(1, (phase - Math.floor(phase)) * 1.4);
    const blend = phase === 3 ? 1 : part * part * (3 - 2 * part);
    const marks = [];
    for (let i = 0; i < survey.length; i += step) {
      const from = survey[i], to = survey[(i + step) % survey.length];
      const mid = survey[i + step / 2];
      marks.push(from, mid.map((v, k) => v * blend + (from[k] + to[k]) * (1 - blend) / 2));
    }
    ink.beginPath();
    for (const point of marks) ink.lineTo(...point);
    ink.closePath();
    ink.strokeStyle = paper;
    ink.lineWidth = 5;
    ink.stroke();
    ink.strokeStyle = vermilion;
    ink.lineWidth = 2.2;
    ink.stroke();
    marks.forEach(([x, y], i) => {
      ink.beginPath();
      ink.arc(x, y, (2.6 + step * .38) * (i % 2 ? blend : 1), 0, tau);
      ink.fillStyle = vermilion;
      ink.fill();
    });
    const points = blend > 0 ? marks.length : marks.length / 2;
    readout.textContent = `${points} points · ${(outline(marks) / firstOutline).toFixed(2)}× the first outline`;
  }
  if (window.gsap && window.ScrollTrigger) {
    gsap.fromTo(reading, { phase: 0 }, {
      phase: 3, ease: 'none', onUpdate: drawChart,
      scrollTrigger: { trigger: chart, start: 'top 72%', end: 'center 42%', scrub: .6 },
    });
  }
  new ResizeObserver(() => {
    const scale = Math.min(3, devicePixelRatio) * chart.clientWidth / 720;
    chart.width = Math.round(720 * scale);
    chart.height = Math.round(510 * scale);
    engrave(scale);
    ink.setTransform(scale, 0, 0, scale, 0, 0);
    drawChart();
  }).observe(chart);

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
