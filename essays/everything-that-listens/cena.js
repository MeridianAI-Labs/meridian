// A última porta abre com um clique. A frase sobre o templo aparece aos poucos.
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ver = (el, limiar, fn) => {
    const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: limiar });
    o.observe(el);
  };
  // Quem chega pelo cartão encontra a gravura cobrindo a tela. Ela recua até o lugar e o texto aparece.
  const raiz = document.documentElement;
  if (raiz.classList.contains('is-arriving')) {
    try { sessionStorage.removeItem('meridian.opening'); } catch { /* opcional */ }
    const arte = document.querySelector('.listen-art');
    const pousar = () => {
      if (!raiz.classList.contains('is-arriving')) return;
      raiz.classList.remove('is-arriving');
      if (!window.gsap) return;
      raiz.classList.add('pousando');
      const r = arte.getBoundingClientRect();
      const escala = Math.max(innerWidth / r.width, innerHeight / r.height);
      const textos = document.querySelectorAll('.listen-open h1, .listen-open .sub, .listen-open .listen-lang');
      const lados = document.querySelectorAll('.listen-side');
      const topo = document.querySelectorAll('.site-header > *');
      gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          raiz.classList.remove('pousando');
          gsap.set([arte, ...topo, ...textos, ...lados], { clearProps: 'all' });
        },
      })
        .fromTo(arte, { x: innerWidth / 2 - r.left - r.width / 2, y: innerHeight / 2 - r.top - r.height / 2, scale: escala, '--veu': '0%' },
          { x: 0, y: 0, scale: 1, '--veu': '5%', duration: 1.25, ease: 'power3.inOut' }, .12)
        .from(textos, { autoAlpha: 0, y: 34, duration: .8, stagger: .12 }, .85)
        .from([...topo, ...lados], { autoAlpha: 0, duration: .6 }, 1.1);
    };
    arte.decode().then(pousar, pousar);
  }

  // O Firefox ignora textLength em textPath: a frase é esticada até o fim do arco pelo espaço entre letras.
  const frase = document.querySelector('.mundo textPath');
  if (frase) document.fonts.load('150px "Pinyon Script"').then(() => {
    const falta = 2820 - frase.getComputedTextLength();
    if (falta > 20) frase.style.letterSpacing = `${falta / frase.textContent.trim().length}px`;
  });

  // Templo: a gravura fica ao lado do texto, e cada parágrafo move a câmera e a linha.
  const lado = document.querySelector('.lado');
  if (lado && window.gsap && !calmo) {
    const quadro = lado.querySelector('.quadro');
    const mundo = lado.querySelector('.mundo');
    const linha = lado.querySelector('.linha');
    const cortina = lado.querySelector('.cortina');
    const vozes = lado.querySelectorAll('tspan');
    const passos = [...lado.querySelectorAll('.passos p')];
    lado.classList.add('viva');

    // câmera: ponto da gravura no centro do quadro e aproximação
    const camera = (x, y, s) => {
      const preso = (c) => Math.min(0, Math.max(1 - s, .5 - c * s)) * 100;
      return { xPercent: preso(x), yPercent: preso(y), scale: s };
    };
    const planos = [camera(.15, .66, 2.7), camera(.21, .66, 2.3), camera(.3, .65, 2.2), camera(.34, .66, 2.5), camera(.5, .5, 1)];
    const falta = [97, 80, 71, 62, 0];     // quanto da linha ainda não foi percorrido, em %
    gsap.set(mundo, planos[0]);
    gsap.set(linha, { '--falta': 100 });
    gsap.set(vozes, { opacity: 0 });
    const filme = gsap.timeline({ paused: true, defaults: { duration: 1, ease: 'none' } });
    for (let n = 1; n < planos.length; n += 1) filme.to(mundo, planos[n], n - 1).to(linha, { '--falta': falta[n] }, n - 1);
    filme.fromTo(linha, { '--falta': 100 }, { '--falta': falta[1], immediateRender: false }, 0);
    filme.to(vozes, { opacity: 1, duration: .22, stagger: .16 }, 3.3);

    const onde = () => {
      const altura = innerWidth < 1000 ? .72 : .56;
      const y = innerHeight * altura;
      const c = passos.map((p) => { const r = p.getBoundingClientRect(); return r.top + r.height / 2; });
      if (y <= c[0]) return 0;
      for (let n = 1; n < c.length; n += 1) {
        if (y < c[n]) { const t = (y - c[n - 1]) / (c[n] - c[n - 1]); return n - 1 + t * t * (3 - 2 * t); }
      }
      return c.length - 1;
    };
    let alvo = -1;
    const seguir = () => {
      const t = onde();
      if (Math.abs(t - alvo) < .001) return;
      alvo = t;
      gsap.to(filme, { time: t, duration: .7, ease: 'power2.out', overwrite: true });
    };
    addEventListener('scroll', seguir, { passive: true });
    addEventListener('resize', seguir);
    seguir();

    // entrada: a fresta vermelha da capa
    quadro.classList.add('entrando');
    gsap.set(quadro, { '--lado': 49.6, '--alto': 50 });
    gsap.set(cortina, { opacity: 1 });
    const entrada = gsap.timeline({ paused: true, onComplete: () => quadro.classList.remove('entrando') })
      .to(quadro, { '--alto': 0, duration: .6, ease: 'power3.inOut' })
      .to(quadro, { '--lado': 0, duration: 1.2, ease: 'power4.inOut' })
      .to(cortina, { opacity: 0, duration: .9, ease: 'power2.out' }, '<.45');
    ver(quadro.parentElement, .3, () => entrada.play());
    addEventListener('beforeprint', () => { entrada.progress(1); filme.progress(1); });
  }

  const cena = document.querySelector('.cena');
  if (!cena) return;
  const botao = cena.querySelector('.macaneta');
  const folha = cena.querySelector('.folha');
  let mexeu = false;
  const fresta = (sim) => {
    if (cena.classList.contains('aberta') || sim === cena.classList.contains('fresta')) return;
    if (!sim) cena.classList.add('fechando');
    cena.classList.toggle('fresta', sim);
  };
  folha.addEventListener('transitionend', (e) => { if (e.target === folha) cena.classList.remove('fechando'); });
  botao.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') fresta(true); });
  botao.addEventListener('pointerleave', () => fresta(false));
  botao.addEventListener('click', () => {
    mexeu = true;
    const abrir = !cena.classList.contains('aberta');
    cena.classList.remove('fresta');
    cena.classList.toggle('fechando', !abrir && !calmo);
    cena.classList.toggle('aberta', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    botao.setAttribute('aria-label', abrir ? cena.dataset.fechar : cena.dataset.abrir);
  });
  if (calmo) return;
  // um convite: a porta se entreabre uma vez e volta
  ver(cena, .6, () => setTimeout(() => { if (!mexeu) { fresta(true); setTimeout(() => { if (!botao.matches(':hover')) fresta(false); }, 1300); } }, 700));
  cena.addEventListener('pointermove', (e) => {
    const r = cena.getBoundingClientRect();
    cena.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
    cena.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  });
})();
