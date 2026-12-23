// A gravura do cartão cresce até cobrir a tela. A página do ensaio começa com ela nesse tamanho e a leva ao lugar (cena.js).
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const raiz = document.documentElement;
  const vindas = new Map();
  let folha;

  // Traz a gravura grande antes do clique, para ela não piscar no meio do caminho.
  const buscar = (src) => {
    if (!vindas.has(src)) {
      const img = new Image();
      img.src = src;
      vindas.set(src, { img, pronta: img.decode().then(() => true, () => false) });
    }
    return vindas.get(src);
  };
  const perto = (e) => {
    const alvo = e.target.closest?.('[data-opening]');
    if (alvo) buscar(alvo.dataset.opening);
  };
  addEventListener('pointerover', perto, { passive: true });
  addEventListener('focusin', perto);
  addEventListener('pointerdown', perto, { passive: true });

  addEventListener('click', (e) => {
    const link = e.target.closest?.('[data-opening] a[href]');
    if (!link || !window.gsap || calmo.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (folha) { e.preventDefault(); return; }
    const alvo = link.closest('[data-opening]');
    const cartao = alvo.querySelector('img');
    const r = cartao.getBoundingClientRect();
    if (!r.width || r.bottom < 80 || r.top > innerHeight - 40) return;
    e.preventDefault();

    folha = document.createElement('div');
    folha.className = 'opening-sheet';
    const base = cartao.cloneNode();
    base.removeAttribute('loading');
    folha.append(base);
    const { img, pronta } = buscar(alvo.dataset.opening);
    img.alt = '';
    pronta.then((ok) => { if (ok && folha) folha.append(img); });
    gsap.set(folha, { left: r.left, top: r.top, width: r.width, height: r.height });
    document.body.append(folha);
    raiz.classList.add('is-opening');

    const cobrir = new Promise((feito) => {
      gsap.to(folha, { left: 0, top: 0, width: innerWidth, height: innerHeight, duration: .8, ease: 'power3.inOut', onComplete: feito });
    });
    // Numa conexão lenta, segue com a imagem do cartão.
    Promise.all([cobrir, Promise.race([pronta, new Promise((f) => setTimeout(f, 1600))])]).then(() => {
      try { sessionStorage.setItem('meridian.opening', JSON.stringify({ slug: alvo.dataset.slug, em: Date.now() })); } catch { /* sem aviso, a página abre normalmente */ }
      location.href = link.href;
    });
  });

  // Ao voltar pelo histórico, a página não pode reaparecer coberta.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    folha?.remove();
    folha = undefined;
    raiz.classList.remove('is-opening');
  });
})();
