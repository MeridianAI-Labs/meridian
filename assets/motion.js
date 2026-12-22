// Scroll-driven motion (GSAP + ScrollTrigger). Every drawing is complete in the HTML and CSS.
// This file only holds back what is still below the fold, then draws it as the reader arrives.
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const below = (el) => el.getBoundingClientRect().top > innerHeight;

  // One timeline per kind of figure, in the order the figure should be read.
  const DRAW = {
    // A path runs until it is through, or until it hits the wall.
    '.doors'(el, tl) {
      $$('tbody tr', el).forEach((row, r) => $$('td', row).forEach((cell, c) => {
        const line = cell.querySelector('i');
        const shut = cell.classList.contains('is-shut');
        const at = r * .22 + c * .12;
        const time = shut ? .45 : .9;
        tl.from(line, { backgroundSize: '0% 2px', duration: time, ease: shut ? 'power1.in' : 'power2.inOut', clearProps: 'backgroundSize' }, at);
        if (shut) tl.fromTo(line, { '--hit': 1.45 }, { '--hit': 1, duration: .5, ease: 'power3.out', immediateRender: false }, at + time);
        else tl.fromTo(line, { '--tip': 0 }, { '--tip': 1, duration: .2 }, at + time - .1);
      }));
    },
    // Threads leave the companies; each source of models grows as they arrive.
    '.minds'(el, tl) {
      const threads = $$('.thread:not(.is-open)', el);
      const own = threads.filter((p) => !p.getAttribute('d').includes('C'));
      const shared = threads.filter((p) => !own.includes(p));
      const suns = $$('.sun', el);
      const draw = (paths, at, duration) => paths.forEach((path, i) => {
        const length = path.getTotalLength();
        tl.fromTo(path, { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' }, at + i * .05);
      });
      draw(own, 0, .6);
      tl.from(suns.slice(0, own.length), { scale: 0, transformOrigin: '50% 50%', duration: .35, ease: 'power2.out', stagger: .05 }, .5);
      draw(shared, .5, .9);
      tl.from(suns.slice(own.length), { scale: 0, transformOrigin: '50% 50%', duration: .9, ease: 'power2.out', stagger: .15 }, 1.1);
      tl.from($$('.is-open, .ring, .note, .hub', el), { opacity: 0, duration: .5 }, 1.5);
    },
    // Growth leaves the zero line in either direction.
    '.growth'(el, tl) {
      const zero = parseFloat(el.querySelector('.bar i').style.left);
      $$('li', el).forEach((row, i) => {
        const bar = row.querySelector('.bar i');
        const falls = parseFloat(bar.style.left) < zero;
        tl.from(bar, { scaleX: 0, transformOrigin: falls ? '100% 50%' : '0% 50%', duration: .8, ease: 'power3.out' }, i * .05)
          .from(row.querySelector('b'), { opacity: 0, duration: .4 }, i * .05 + .3);
      });
    },
    // Each forecast travels from the firm's earlier number to its current one.
    '.outlook'(el, tl) {
      $$('.track', el).forEach((track, i) => {
        const before = track.querySelector('u');
        const now = track.querySelector('b');
        const at = i * .15;
        if (before) {
          tl.from(before, { opacity: 0, duration: .3 }, at)
            .from(track.querySelector('i'), { scaleX: 0, transformOrigin: '0% 50%', duration: .9, ease: 'power2.inOut' }, at + .2)
            .fromTo(now, { left: before.style.left }, { left: now.style.left, duration: .9, ease: 'power2.inOut' }, at + .2);
        } else tl.from(now, { opacity: 0, duration: .4 }, at + .6);
        tl.from(now.querySelector('span'), { opacity: 0, duration: .4 }, at + 1);
      });
    },
    '.cost-bars'(el, tl) {
      tl.from($$('.cost-track span', el), { scaleX: 0, transformOrigin: '0% 50%', duration: .9, ease: 'power3.out', stagger: .12 });
    },
    // Observable Plot. The range of an estimate appears before the estimate itself.
    '.plot'(el, tl) {
      $$('.plot-panel svg', el).forEach((svg, i) => {
        const at = i * .12;
        const mark = (name) => $$(`g[aria-label="${name}"]`, svg);
        const bars = mark('bar').at(-1);
        const ranges = mark('rule').flatMap((g) => $$('line', g)).filter((l) => l.getAttribute('x1') !== l.getAttribute('x2'));
        const values = [...mark('dot'), ...mark('tick'), ...mark('text')];
        tl.from(svg, { opacity: 0, duration: .3 }, at);
        if (bars) tl.from(bars, { scaleX: 0, transformOrigin: '0% 50%', duration: .9, ease: 'power3.out' }, at);
        if (ranges.length) tl.from(ranges, { scaleX: 0, transformOrigin: '50% 50%', duration: .7, ease: 'power2.out', stagger: .1 }, at);
        if (values.length) tl.from(values, { opacity: 0, duration: .4 }, at + .5);
      });
    },
  };

  // Where scrolling drives a drawing, wheel steps are eased so the drawing doesn't jump.
  // The page still scrolls natively, so sticky elements, keys, touch and the scrollbar are untouched.
  function glide() {
    let at = scrollY, to = scrollY, moving = false;
    const rest = () => { moving = false; };
    const wheel = (e) => {
      // Once the browser owns a scroll it can't be cancelled, and easing on top would add to it.
      if (!e.cancelable) { rest(); return; }
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      if (!moving) at = to = scrollY;
      const step = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      to = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, to + e.deltaY * step));
      moving = true;
    };
    const tick = (time, delta) => {
      if (!moving) return;
      at += (to - at) * (1 - Math.exp(-delta / 95));
      if (Math.abs(to - at) < .5) { at = to; moving = false; }
      scrollTo({ top: at, behavior: 'instant' });
    };
    const others = ['keydown', 'pointerdown', 'touchstart'];
    addEventListener('wheel', wheel, { passive: false });
    others.forEach((name) => addEventListener(name, rest, { passive: true }));
    gsap.ticker.add(tick);
    return () => {
      removeEventListener('wheel', wheel);
      others.forEach((name) => removeEventListener(name, rest));
      gsap.ticker.remove(tick);
    };
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const waiting = [];
    for (const [selector, draw] of Object.entries(DRAW)) {
      $$(selector).filter((el) => el.getClientRects().length && below(el)).forEach((el) => {
        el.classList.add('is-waiting');
        waiting.push(el);
        ScrollTrigger.create({
          trigger: el, start: 'top 72%', once: true,
          onEnter() {
            el.classList.remove('is-waiting');
            draw(el, gsap.timeline());
          },
        });
      });
    }

    // Lists: the rule is ruled across the page, then the entry settles under it.
    $$('.lab-entry, .project-entry, .lab-notes, .about-method dl > div, .about-label').filter(below).forEach((entry) => {
      gsap.timeline({ scrollTrigger: { trigger: entry, start: 'top 90%', once: true } })
        .fromTo(entry, { '--draw': '0%' }, { '--draw': '100%', duration: 1, ease: 'power3.inOut' })
        .from(entry.children, { opacity: 0, y: 14, duration: .7, ease: 'power2.out', stagger: .08, clearProps: 'opacity,transform' }, .2);
    });

    // The coast: walk a little closer to the shore while the birds climb.
    const coast = document.querySelector('.coast');
    if (coast) {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: coast, start: 'clamp(top bottom)', end: 'bottom top', scrub: true } })
        .to(coast.querySelector('img'), { scale: 1.09, transformOrigin: '30% 100%' }, 0)
        .to(coast.querySelector('canvas'), { yPercent: -9 }, 0);
    }
    // Research and Essays: the plate leaves a little slower than the page.
    const art = document.querySelector('.plate-art');
    if (art) gsap.to(art.firstElementChild, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: art, start: 'top top', end: 'bottom top', scrub: true } });
    // The light around a cover fades as the reader leaves it.
    const ambient = document.querySelector('.ambient');
    if (ambient) {
      gsap.to(ambient, { '--light': .25, ease: 'none', scrollTrigger: { trigger: ambient, start: 'center 45%', end: 'bottom top', scrub: true } });
    }
    const opening = document.querySelector('.paper-open > img');
    if (opening) {
      gsap.fromTo(opening, { objectPosition: '60% 50%' }, {
        objectPosition: '60% 22%', ease: 'none',
        scrollTrigger: { trigger: opening, start: 'clamp(top bottom)', end: 'bottom top', scrub: true },
      });
    }
    const stop = document.querySelector('.plate, .about-story, .coast') ? glide() : () => {};
    return () => { stop(); waiting.forEach((el) => el.classList.remove('is-waiting')); };
  });

  // Printing before reaching the end must not leave blank entries.
  addEventListener('beforeprint', () => ScrollTrigger.getAll()
    .filter((t) => t.vars.once).forEach((t) => t.animation?.progress(1)));

  // Charts, images and open <details> change the page height after load.
  let height = document.body.offsetHeight, timer;
  new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 200);
  }).observe(document.body);
})();
