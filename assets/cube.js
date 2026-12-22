// The black cube at the end of About. Each click rolls it over and leaves a line on it: first a meridian,
// then an equator. The third turns it to face the reader and opens the page behind it.
// On that page (data-cube="open") the same cube is hollow, with a light inside.
// It is drawn like the engravings on the site: every tone is a set of lines, thicker where the light falls.
(() => {
  const button = document.querySelector('.cube');
  const canvas = button?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  button.hidden = false;
  const hollow = button.dataset.cube === 'open';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const red = '#e4492b';
  const times = (a, b) => a.map((row) => b[0].map((_, c) => row.reduce((sum, v, i) => sum + v * b[i][c], 0)));
  const turn = (axis, angle) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    return [[[1, 0, 0], [0, c, -s], [0, s, c]], [[c, 0, s], [0, 1, 0], [-s, 0, c]], [[c, -s, 0], [s, c, 0], [0, 0, 1]]][axis];
  };
  const faces = [0, 1, 2].flatMap((axis) => [1, -1].map((sign) => {
    const at = (u, v) => { const p = [0, 0, 0]; p[axis] = sign; p[(axis + 1) % 3] = u; p[(axis + 2) % 3] = v; return p; };
    return { normal: at(0, 0), corners: [at(1, 1), at(-1, 1), at(-1, -1), at(1, -1)] };
  }));
  // A loop around the middle of the cube, one stretch per face.
  const loop = (axis) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map((from, i, all) => [from, all[(i + 1) % 4]].map(([u, v]) => {
    const p = [0, 0, 0]; p[(axis + 1) % 3] = u; p[(axis + 2) % 3] = v; return p;
  }));
  const loops = [loop(0), loop(1)];
  // The same hand every time: a fixed table of small irregularities.
  const hand = Array.from({ length: 512 }, (_, i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); });
  const wander = (i) => hand[((i % 512) + 512) % 512] - .5;
  const LINES = 40, STEPS = 12;
  const fresh = () => ({ pose: turn(0, 0), axis: 2, roll: 0, drawn: hollow ? [1, 1] : [0, 0], face: 0, hop: 0, shake: 0, lean: [0, 0] });
  let state = fresh(), clicks = 0, waiting = 0, busy = false, side = 0;

  function draw() {
    if (!side) return;
    const { face } = state, away = 1 - face, unit = side * .235;
    const base = times(turn(2, state.shake), times(turn(0, (.44 + state.lean[1]) * away), turn(1, (-.66 + state.lean[0]) * away)));
    const m = times(times(base, turn(state.axis, state.roll)), state.pose);
    const spin = (p) => m.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
    const flat = ([x, y, z]) => { const k = 7 / (7 - z); return [side / 2 + (x * k + state.shake * .5) * unit, side / 2 - y * k * unit - state.hop * unit]; };
    const trace = (points) => { ctx.beginPath(); points.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...flat(spin(p)))); };
    // A face is seen when its normal points past the eye, seven units away.
    const seen = (f) => spin(f.normal)[2] > 1 / 7;
    const px = side / canvas.clientWidth;
    // An edge is gone over twice, never quite in the same place.
    const edge = (a, b, color, width, seed) => [0, 1].forEach((pass) => {
      ctx.beginPath();
      for (let i = 0; i <= 6; i += 1) {
        const [x, y] = flat(spin(a.map((v, k) => v + (b[k] - v) * i / 6)));
        const off = (n) => wander(seed * 31 + pass * 97 + i * 7 + n) * 1.5 * px;
        ctx[i ? 'lineTo' : 'moveTo'](x + off(0), y + off(3));
      }
      ctx.strokeStyle = color; ctx.lineWidth = width * (pass ? .55 : 1) * px; ctx.stroke();
    });
    const outline = (f, color, width) => f.corners.forEach((a, i) => edge(a, f.corners[(i + 1) % 4], color, width, faces.indexOf(f) * 4 + i));
    // Lines across a face. `tone` goes from 0, almost none, to 1, almost solid.
    const hatch = (f, tone, color) => {
      const [a, b, c, d] = f.corners, id = faces.indexOf(f) * 53, gap = unit * 2 / LINES;
      const at = (u, v) => a.map((_, k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v);
      ctx.strokeStyle = color; ctx.lineCap = 'butt';
      for (let n = 0; n < LINES; n += 1) {
        for (let i = 0; i < STEPS; i += 1) {
          const u = i / STEPS, grain = wander(id + n * 17) * .7 + wander(id + n * 29 + i * 5) * .45;
          // The light fades along the face, and the burin skips now and then.
          const width = gap * (tone * (1.15 - u * .75) + grain * (.1 + tone * .16));
          if (width < gap * .05) continue;
          const v = (n + .5 + wander(id + n * 3 + i) * .14) / LINES;
          const v2 = (n + .5 + wander(id + n * 3 + i + 1) * .14) / LINES;
          ctx.beginPath(); ctx.moveTo(...flat(spin(at(u, v)))); ctx.lineTo(...flat(spin(at(u + 1 / STEPS + .004, v2))));
          ctx.lineWidth = Math.min(width, gap * .8); ctx.stroke();
        }
      }
      ctx.lineCap = 'round';
    };
    ctx.clearRect(0, 0, side, side);
    ctx.lineJoin = ctx.lineCap = 'round';
    const lines = (front) => loops.forEach((parts, i) => {
      const reach = state.drawn[i] * 4;
      parts.forEach(([a, b], n) => {
        const part = Math.min(1, reach - n);
        const middle = a.map((v, k) => (v + b[k]) / 2);
        if (part <= 0 || seen({ normal: middle }) !== front) return;
        trace([a, a.map((v, k) => v + (b[k] - v) * part)]);
        ctx.strokeStyle = i ? '#faf9f5' : red;
        ctx.globalAlpha = away * (front ? 1 : .3);
        ctx.lineWidth = (hollow ? 1.5 : 2) * px;
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
    });
    if (hollow) {
      const edges = (front) => faces.filter((f) => seen(f) === front)
        .forEach((f) => outline(f, `rgb(250 249 245 / ${front ? .85 : .25})`, 1.3));
      edges(false); lines(false);
      const [x, y] = flat([0, 0, 0]), sun = unit * .32;
      ctx.strokeStyle = red;
      for (let i = 0; i < 120; i += 1) {
        const angle = i / 120 * Math.PI * 2, from = sun * (1.16 + wander(i) * .1), to = sun * (1.9 + wander(i * 3) * 1.1 + (i % 2) * .5);
        ctx.beginPath(); ctx.moveTo(x + Math.cos(angle) * from, y + Math.sin(angle) * from); ctx.lineTo(x + Math.cos(angle) * to, y + Math.sin(angle) * to);
        ctx.globalAlpha = .55 + wander(i * 7) * .5; ctx.lineWidth = .9 * px; ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(x, y, sun, 0, 7); ctx.fillStyle = red; ctx.fill();
      edges(true); lines(true);
      return;
    }
    // The shadow is ruled on the ground, away from the light.
    ctx.strokeStyle = '#141413';
    for (let n = 0; n < 15; n += 1) {
      const v = n / 14 * 2 - 1, half = Math.sqrt(Math.max(0, 1 - v * v)) * 1.45 * (1 - state.hop * .3);
      const x = side / 2 + (.34 + v * -.1) * unit, y = side / 2 + (1.5 + v * .3) * unit;
      ctx.globalAlpha = away * (.62 - state.hop) * (.75 + wander(n * 5) * .5);
      ctx.beginPath(); ctx.moveTo(x - half * unit * (.95 + wander(n) * .1), y); ctx.lineTo(x + half * unit * (1.08 + wander(n + 40) * .3), y + wander(n + 9) * px);
      ctx.lineWidth = (.8 + wander(n + 20) * .5) * px; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    faces.filter(seen).forEach((f) => {
      const [x, y, z] = spin(f.normal);
      const light = Math.max(0, y * .72 + z * .16 - x * .36);
      const ink = Math.round(18 * away);
      trace(f.corners); ctx.closePath();
      ctx.fillStyle = `rgb(${ink} ${ink} ${ink})`; ctx.fill();
      ctx.globalAlpha = away;
      hatch(f, .13 + light * .6, '#f1e6cf');
      outline(f, '#f1e6cf', .9);
      ctx.globalAlpha = 1;
    });
    lines(true);
  }
  const play = (duration, step) => new Promise((done) => {
    if (still.matches) { step(1); draw(); done(); return; }
    const from = performance.now();
    const frame = (now) => {
      const t = Math.min(1, Math.max(0, (now - from) / duration));
      step(t); draw();
      if (t < 1) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
  const settle = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const smooth = (t) => t * t * (3 - 2 * t);
  async function rollOver(duration) {
    const n = clicks;
    state.axis = n % 2 ? 2 : 0;
    const way = n % 2 ? -1 : 1;
    await play(duration, (t) => {
      state.roll = way * settle(t) * Math.PI / 2;
      state.hop = hollow ? 0 : Math.sin(Math.PI * Math.min(1, t * 1.5)) * .32;
      if (!hollow && n <= 2) state.drawn[n - 1] = smooth(t);
    });
    state.pose = times(turn(state.axis, way * Math.PI / 2), state.pose);
    state.roll = 0;
  }
  async function open() {
    await play(520, (t) => { state.face = smooth(t); });
    const cover = document.createElement('div');
    const box = canvas.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    const edge = box.width * .47 * 7 / 6;
    cover.className = 'cube-cover';
    cover.style.cssText = `left:${x - edge / 2}px;top:${y - edge / 2}px;width:${edge}px;height:${edge}px`;
    document.body.append(cover);
    const reach = 2 * Math.max(x, innerWidth - x, y, innerHeight - y) / edge + .2;
    await play(480, (t) => { cover.style.transform = `scale(${1 + (reach - 1) * t ** 3})`; });
    location.href = button.dataset.to;
  }
  async function run() {
    if (busy) return;
    busy = true;
    while (waiting) {
      waiting -= 1; clicks += 1;
      if (!hollow && clicks === 3) { await open(); return; }
      await rollOver(waiting ? 320 : 760);
    }
    busy = false;
  }
  // A light shiver, twice, each time the reader reaches it. After a click it has no more to say.
  if (!hollow) new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || clicks || busy || still.matches) return;
    play(1700, (t) => {
      const beat = t < .4 ? t / .4 : t > .6 ? (t - .6) / .4 : 0;
      state.shake = clicks || busy ? 0 : Math.sin(beat * Math.PI * 9) * Math.sin(beat * Math.PI) * .075;
    });
  }, { threshold: 1, rootMargin: '0px 0px -8% 0px' }).observe(canvas);
  button.addEventListener('click', () => { waiting += 1; run(); });
  if (matchMedia('(hover: hover)').matches) {
    const area = hollow ? document.documentElement : button;
    let aim = [0, 0], moving = false;
    const follow = () => {
      state.lean = state.lean.map((v, i) => v + (aim[i] - v) * .12);
      if (!busy) draw();
      moving = Math.hypot(aim[0] - state.lean[0], aim[1] - state.lean[1]) > .002;
      if (moving) requestAnimationFrame(follow);
    };
    const look = (x, y) => { if (still.matches) return; aim = [x, y]; if (!moving) { moving = true; requestAnimationFrame(follow); } };
    area.addEventListener('pointermove', (e) => {
      const box = canvas.getBoundingClientRect(), range = hollow ? innerWidth : box.width;
      look((e.clientX - box.left - box.width / 2) / range * .7, (e.clientY - box.top - box.height / 2) / range * .4);
    });
    area.addEventListener('pointerleave', () => look(0, 0));
  }
  // Coming back with the browser's button finds the cube closed again.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    document.querySelector('.cube-cover')?.remove();
    state = fresh(); clicks = waiting = 0; busy = false; draw();
  });
  new ResizeObserver(() => {
    side = canvas.width = canvas.height = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    draw();
  }).observe(canvas);
  if (hollow) play(1800, (t) => { state.roll = (1 - (1 - t) ** 4 - 1) * Math.PI; });
})();
