// Inlined in <head> by build.mjs: the listeners have to exist before the first render.
// The cover a reader follows becomes the opening of the article, and returns to its place on the way back.
(() => {
  // Ask for the fonts before the page is laid out, so text doesn't change shape as it arrives.
  for (const font of ['400 1em "Hanken Grotesk"', '700 1em "Hanken Grotesk"', '400 1em Literata']) document.fonts?.load(font).catch(() => {});
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const path = (url) => new URL(url).pathname.replace(/index\.html$/, '');
  const inView = (el) => {
    const { top, bottom, height } = el.getBoundingClientRect();
    return height > 0 && bottom > 0 && top < innerHeight;
  };
  const name = (transition, el, value) => {
    el.style.viewTransitionName = value;
    transition.finished.catch(() => {}).then(() => { el.style.viewTransitionName = ''; });
  };
  // Quando a gravura já cobre a tela (opening.js), a troca de página precisa ser seca.
  const covered = (transition) => {
    if (!document.documentElement.matches('.is-opening, .is-arriving')) return false;
    transition?.ready.catch(() => {});
    transition?.finished.catch(() => {});
    transition?.skipTransition();
    return true;
  };
  const follow = (transition, url) => {
    if (!transition || !url || still.matches) return;
    const target = path(url);
    // Research and Essays share a stage. One plate dissolves into the other, and the names take turns above it.
    const plate = document.querySelector('.plate-art');
    const stage = plate && target !== path(location.href) && /^\/.*(research|essays)\/$/.test(target) && inView(plate);
    if (stage) name(transition, document.querySelector('.plate-title'), 'plate-title');
    // Large pictures that morph are for large screens. A phone gets one short fade (site.css).
    if (innerWidth <= 900) return;
    if (stage) name(transition, plate, 'plate');
    const covers = target === path(location.href) ? [] : [...document.querySelectorAll('main a[href]')]
      .filter((a) => path(a.href) === target)
      .map((a) => a.querySelector('.card-cover, img'));
    const opening = document.querySelector('.column-cover, .paper-open > img, .note-header, .first .r-head > img');
    const cover = [...covers, opening].find((el) => el && inView(el));
    if (cover) name(transition, cover, 'cover');
  };
  addEventListener('pageswap', (e) => covered(e.viewTransition) || follow(e.viewTransition, e.activation?.entry?.url));
  addEventListener('pagereveal', (e) => {
    window.pageChange = e.viewTransition?.finished.catch(() => {});
    if (covered(e.viewTransition)) return;
    follow(e.viewTransition, window.navigation?.activation?.from?.url);
  });
})();
