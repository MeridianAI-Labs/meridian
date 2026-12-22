// All articles are present in the static HTML. Enhance the archive only when JS runs.
(() => {
  const root = document.querySelector('.page-index main');
  const essays = document.body.classList.contains('page-essays');
  const params = new URLSearchParams(location.search);
  if (!essays && params.get('kind') === 'Essay') {
    params.delete('kind');
    const target = new URL('../essays/', location.href);
    target.search = params;
    location.replace(target);
    return;
  }
  const list = root.querySelector('.index-publications');
  const count = root.querySelector('#result-count');
  const clear = root.querySelector('#clear-search');
  const pages = root.querySelector('.archive-pages');
  const fields = [...root.querySelectorAll('input, select')];
  const views = root.querySelectorAll('[data-view]');
  const pageSize = 12;
  const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const articles = [...list.children].map(node => {
    const { title, topics, kind, date } = node.dataset;
    const tags = JSON.parse(topics);
    const text = normalize([node.textContent, ...tags, date, node.querySelector('a').pathname].join(' '));
    return { node, title, tags, kind, date, text };
  });
  let page = 1;
  let view = 'grid';

  function render(historyAction) {
    const { q, topic, kind, year, sort } = Object.fromEntries(fields.map(f => [f.name, f.value]));
    const words = normalize(q.trim()).split(/\s+/);
    const results = articles.filter(p => (!topic || p.tags.includes(topic)) &&
      (!kind || p.kind === kind) && p.date.startsWith(year) && words.every(word => p.text.includes(word)));
    if (sort === 'oldest') results.sort((a, b) => a.date.localeCompare(b.date));
    if (sort === 'title') results.sort((a, b) => a.title.localeCompare(b.title, 'en'));

    const total = results.length;
    const last = Math.max(1, Math.ceil(total / pageSize));
    page = Math.max(1, Math.min(page, last));
    const start = (page - 1) * pageSize;
    list.classList.toggle('is-list', view === 'list');
    list.replaceChildren(...results.slice(start, start + pageSize).map(p => p.node));
    views.forEach(b => b.setAttribute('aria-pressed', String(view === b.dataset.view)));
    count.textContent = total + (essays ? ' essay' : ' publication') + (total === 1 ? '' : 's');
    clear.hidden = !(q || topic || year || kind || sort);
    root.querySelector('.empty').hidden = total > 0;
    pages.hidden = last === 1;
    pages.querySelector('span').textContent = 'Page ' + page + ' of ' + last;
    pages.querySelector('[data-step="-1"]').disabled = page === 1;
    pages.querySelector('[data-step="1"]').disabled = page === last;

    if (historyAction) {
      const url = new URL(location.href);
      for (const [name, value] of [...fields.map(f => [f.name, f.value]),
        ['view', view === 'list' ? view : ''], ['page', page > 1 ? page : '']]) {
        if (value) url.searchParams.set(name, value);
        else url.searchParams.delete(name);
      }
      history[historyAction](null, '', url);
    }
  }

  // Move the cards to their new places. Typing in the search box stays immediate.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let moving;
  function rearrange() {
    if (!document.startViewTransition || still.matches) return render('replaceState');
    articles.forEach(({ node }, i) => { node.style.viewTransitionName = 'publication-' + i; });
    document.documentElement.classList.add('is-sorting');
    const transition = moving = document.startViewTransition(() => render('replaceState'));
    transition.ready.catch(() => {});
    transition.finished.finally(() => {
      if (moving !== transition) return;
      articles.forEach(({ node }) => { node.style.viewTransitionName = ''; });
      document.documentElement.classList.remove('is-sorting');
    });
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    for (const field of fields) {
      const value = params.get(field.name);
      field.value = field.name === 'kind' && value === 'Benchmark and paper' ? 'Paper' : value || '';
      if (field.selectedIndex === -1) field.selectedIndex = 0;
    }
    view = params.get('view') === 'list' ? 'list' : 'grid';
    page = Number.parseInt(params.get('page'), 10) || 1;
    render();
  }

  for (const field of fields) field.addEventListener('input', () => {
    page = 1;
    if (field.matches('select')) rearrange();
    else render('replaceState');
  });
  views.forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    rearrange();
  }));
  root.querySelector('.empty button').addEventListener('click', () => clear.click());
  clear.addEventListener('click', () => {
    fields.forEach(f => { f.value = ''; });
    page = 1;
    rearrange();
    root.querySelector('input').focus();
  });
  pages.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    page += Number(b.dataset.step);
    render('pushState');
    count.focus({ preventScroll: true });
    count.scrollIntoView({ block: 'start' });
  }));
  window.addEventListener('popstate', restore);
  restore();
  root.querySelector('.archive-search').hidden = false;
  root.querySelector('.archive-toolbar').hidden = false;
  // A shared search goes straight to its results.
  if (location.search && !location.hash && scrollY < 10) root.querySelector('.archive').scrollIntoView({ behavior: 'instant' });
})();
