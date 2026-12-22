// Contents rail: names at the top of the page, dots while reading.
// A drop travels from dot to dot with the reader's progress and merges with each one.
(() => {
  const nav = document.querySelector('.r-toc');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map((a) => document.getElementById(a.hash.slice(1)));
  if (sections.length < 2 || sections.includes(null)) return;
  const items = [...nav.querySelectorAll('li')];
  const marked = document.querySelector('.post-section'); // site.js marks the current section there
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  const X = 10;       // centre of the column of dots
  const DOT = 2.5;
  const DROP = 5;
  const PULL = 15;    // how far apart two shapes start to reach for each other

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'toc-drops');
  svg.setAttribute('aria-hidden', 'true');
  const dots = items.map(() => svg.appendChild(document.createElementNS(NS, 'circle')));
  const drop = svg.appendChild(document.createElementNS(NS, 'path'));
  nav.append(svg);
  nav.classList.add('is-drops');

  let ys = [];
  const measure = () => {
    const top = nav.getBoundingClientRect().top;
    ys = items.map((li) => { const r = li.getBoundingClientRect(); return r.top - top + r.height / 2; });
    svg.setAttribute('height', nav.offsetHeight);
    dots.forEach((c, i) => { c.setAttribute('cx', X); c.setAttribute('cy', ys[i]); c.setAttribute('r', DOT); });
  };

  // Where the drop belongs: it rests on a dot at each end of a section and moves between.
  const target = () => {
    const line = innerHeight * 0.3;
    const tops = sections.map((s) => s.getBoundingClientRect().top);
    let i = 0;
    while (i + 1 < tops.length && tops[i + 1] <= line) i += 1;
    if (!marked) links.forEach((a, n) => a.setAttribute('aria-current', String(n === i)));
    if (still.matches || i === tops.length - 1) return ys[i];
    const t = Math.min(1, Math.max(0, (line - tops[i]) / (tops[i + 1] - tops[i])));
    return ys[i] + (ys[i + 1] - ys[i]) * t * t * (3 - 2 * t);
  };

  // Smooth union of the drop and every dot. Negative means inside the liquid.
  const field = (x, y, at) => {
    let d = Math.hypot(x, y - at) - DROP;
    for (const c of ys) {
      const e = Math.hypot(x, y - c) - DOT;
      const h = Math.max(0, PULL - Math.abs(d - e)) / PULL;
      d = Math.min(d, e) - h * h * PULL / 4;
    }
    return d;
  };
  const solve = (inside, outside, f) => {
    for (let n = 0; n < 14; n += 1) {
      const mid = (inside + outside) / 2;
      if (f(mid) < 0) inside = mid; else outside = mid;
    }
    return inside;
  };
  const edge = (at, step) => {
    let y = at;
    while (field(0, y + step, at) < 0 && Math.abs(y - at) < 80) y += step;
    return solve(y, y + step, (v) => field(0, v, at));
  };
  const draw = (at) => {
    const top = edge(at, -0.5);
    const bottom = edge(at, 0.5);
    const right = [];
    const N = 56;
    for (let n = 0; n <= N; n += 1) {
      const y = (top + bottom) / 2 - Math.cos(Math.PI * n / N) * (bottom - top) / 2;
      right.push([n % N ? solve(0, 14, (x) => field(x, y, at)) : 0, y]);
    }
    const left = right.slice(1, -1).reverse().map(([x, y]) => [-x, y]);
    drop.setAttribute('d', `M${[...right, ...left].map(([x, y]) => `${(X + x).toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`);
  };

  let at = null;
  let frame = 0;
  const tick = () => {
    frame = 0;
    if (!nav.offsetHeight) { at = null; return; }
    const goal = target();
    const gap = at === null || still.matches ? 0 : goal - at;
    at = Math.abs(gap) < 0.05 ? goal : at + gap * 0.16;
    draw(at);
    if (at !== goal) frame = requestAnimationFrame(tick);
  };
  const wake = () => { frame ||= requestAnimationFrame(tick); };
  const onScroll = () => {
    nav.classList.toggle('is-reading', scrollY > 90 && nav.getBoundingClientRect().top < innerHeight * .4);
    wake();
  };
  const reset = () => { measure(); at = null; wake(); };
  addEventListener('scroll', onScroll, { passive: true });
  new ResizeObserver(reset).observe(nav);
  addEventListener('resize', wake);
  document.fonts?.ready.then(reset);
  measure();
  onScroll();
})();
