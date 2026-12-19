// Meridian: comportamento das páginas. Sem dependências (os gráficos ficam em charts.js).
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const body = document.body;
const language = $('[data-language]');
if (language) {
  try {
    const preference = 'meridian-language';
    language.addEventListener('click', () => {
      try { localStorage.setItem(preference, language.dataset.language); } catch {}
    });
    if (body.classList.contains('page-home') && document.documentElement.lang === 'en') {
      const preferred = localStorage.getItem(preference) || navigator.language;
      if (preferred.toLowerCase() === 'pt-br') {
        const destination = new URL(language.href);
        destination.search = location.search;
        destination.hash = location.hash;
        location.replace(destination);
      }
    }
  } catch {}
}

// Cabeçalho: borda e marca compacta ao rolar; na página de lançamento, escuro sobre o hero
const hero = $('.hero');
const onScroll = () => {
  body.classList.toggle('is-scrolled', scrollY > 8);
  if (hero) body.dataset.header = hero.getBoundingClientRect().bottom > 60 ? 'dark' : 'light';
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Seção atual: sumário lateral e barra fixa com a seção em leitura
const sections = $$('.post-section');
if (sections.length) {
  const rail = $('.rail');
  const head = $('.paper-stats') ?? $('.r-head');
  const secbar = $('.secbar');
  const links = $$('.rail a, .r-toc a');
  const update = () => {
    const line = innerHeight * 0.3;
    let current = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) current = i; });
    const id = sections[current].id;
    links.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${id}`)));
    if (rail && hero) rail.classList.toggle('is-visible', hero.getBoundingClientRect().bottom < innerHeight * 0.4);
    if (secbar && head) {
      secbar.classList.toggle('is-visible', head.getBoundingClientRect().bottom < 0);
      $('.secbar-num', secbar).textContent = String(current + 1).padStart(2, '0');
      $('.secbar-title', secbar).textContent = sections[current].dataset.title;
    }
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
  $$('.secbar ol a').forEach((a) => a.addEventListener('click', () => { $('.secbar details').open = false; }));
}

// Explorador de perguntas: filtro por estrato e idioma do texto
const explorer = $('[data-explorer]');
if (explorer) {
  const chips = $$('[data-stratum]', explorer).filter((el) => el.matches('button'));
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    $$('.q-list li', explorer).forEach((li) => { li.hidden = Boolean(c.dataset.stratum) && li.dataset.stratum !== c.dataset.stratum; });
  }));
  const langs = $$('.segmented button', explorer);
  langs.forEach((b) => b.addEventListener('click', () => {
    langs.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('.q-text [data-lang]', explorer).forEach((span) => { span.hidden = span.dataset.lang !== b.dataset.lang; });
  }));
}

// Citação: copiar o BibTeX
$$('[data-cite]').forEach((box) => {
  const button = $('[data-copy]', box);
  const en = document.documentElement.lang === 'en';
  button?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('pre', box).textContent);
      button.textContent = en ? 'Copied' : 'Copiado';
    } catch {
      getSelection().selectAllChildren($('pre', box));
      button.textContent = en ? 'Selected. Press Ctrl+C.' : 'Selecionado: use Ctrl+C';
    }
    setTimeout(() => { button.textContent = en ? 'Copy BibTeX' : 'Copiar BibTeX'; }, 2400);
  });
});
