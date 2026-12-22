// Search from any page. The link in the header leads to the archive when this script is absent.
(() => {
  const open = document.querySelector('.search-open');
  if (!open || !window.HTMLDialogElement) return;
  const pt = document.documentElement.lang.startsWith('pt');
  const t = (en, br) => (pt ? br : en);
  const root = new URL(open.dataset.root, location.href);
  const fold = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  let dialog, input, list, status, entries, active = 0;

  const load = () => entries ??= fetch(new URL('assets/search.json', root)).then((r) => {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then((all) => all.map((e) => ({ ...e, index: fold(`${e.title} ${e.kind} ${e.text} ${e.topics ?? ''}`) })));

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'search';
    dialog.setAttribute('aria-label', t('Search Meridian', 'Buscar no Meridian'));
    dialog.innerHTML = `<div class="search-field">
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="search-results" aria-label="${t('Search', 'Buscar')}" placeholder="${t('Search studies, essays and projects', 'Busque estudos, ensaios e projetos')}">
        <button type="button">${t('Close', 'Fechar')}</button>
      </div>
      <p class="search-status" role="status"></p>
      <div id="search-results" role="listbox" aria-label="${t('Results', 'Resultados')}"></div>`;
    document.body.append(dialog);
    input = dialog.querySelector('input');
    list = dialog.querySelector('#search-results');
    status = dialog.querySelector('.search-status');
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); mark(active + step); }
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); list.children[active]?.click(); }
    });
  }
  function mark(i) {
    const items = [...list.children];
    if (!items.length) { input.removeAttribute('aria-activedescendant'); return; }
    active = (i + items.length) % items.length;
    items.forEach((el, n) => el.setAttribute('aria-selected', String(n === active)));
    input.setAttribute('aria-activedescendant', items[active].id);
    items[active].scrollIntoView({ block: 'nearest' });
  }
  async function render() {
    let all;
    try { all = await load(); } catch {
      entries = undefined;
      status.textContent = t('Search could not load. Please try again.', 'A busca não carregou. Tente de novo.');
      return;
    }
    const words = fold(input.value.trim()).split(/\s+/).filter(Boolean);
    const found = words.length
      ? all.filter((e) => words.every((w) => e.index.includes(w)))
        .sort((a, b) => words.every((w) => fold(b.title).includes(w)) - words.every((w) => fold(a.title).includes(w)))
      : all.filter((e) => e.start);
    status.textContent = !words.length ? t('Start here', 'Comece por aqui')
      : found.length ? `${found.length} ${found.length === 1 ? t('result', 'resultado') : t('results', 'resultados')}`
        : t('Nothing on this subject yet.', 'Ainda não há nada sobre esse assunto.');
    list.replaceChildren(...found.map((e, i) => {
      const a = document.createElement('a');
      a.href = new URL(e.url, root);
      a.id = `search-${i}`;
      a.tabIndex = -1;
      a.setAttribute('role', 'option');
      for (const [tag, text] of [['small', e.kind], ['b', e.title], ['span', e.text]]) {
        const node = document.createElement(tag);
        node.textContent = text;
        a.append(node);
      }
      a.addEventListener('pointermove', () => { if (active !== i) mark(i); });
      a.addEventListener('click', () => dialog.close());
      return a;
    }));
    mark(0);
  }
  function show() {
    if (!dialog) build();
    if (dialog.open) return;
    input.value = '';
    dialog.showModal();
    render();
  }
  open.addEventListener('pointerenter', () => { load().catch(() => { entries = undefined; }); }, { once: true });
  open.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show();
  });
  addEventListener('keydown', (e) => {
    const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
    if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) {
      e.preventDefault();
      show();
    }
  });
})();
