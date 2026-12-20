// The English permalink is the shared entry point. A direct Portuguese link always wins.
(() => {
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  let preferred;
  try {
    if (['en', 'pt-BR'].includes(explicit)) localStorage.setItem('meridian.alike.language', explicit);
    preferred = localStorage.getItem('meridian.alike.language');
  } catch { /* Storage is optional, including on file previews. */ }
  const language = explicit || preferred || navigator.languages?.[0] || navigator.language;
  if (document.documentElement.lang === 'en' && /^pt(-|$)/i.test(language)) {
    url.pathname = url.pathname.replace('/essays/', '/ensaios/');
    location.replace(url);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const link = document.querySelector('.essay-language');
    if (!link) return;
    if (url.protocol !== 'file:') link.href = link.href.replace('/index.html?', '/?');
    link.hash = url.hash;
    addEventListener('hashchange', () => { link.hash = location.hash; });
  });
})();

document.addEventListener('DOMContentLoaded', () => {
  const loss = document.querySelector('#loss');
  if (!loss) return;
  const pt = document.documentElement.lang === 'pt-BR';
  const usd = new Intl.NumberFormat(pt ? 'pt-BR' : 'en-US', {style:'currency',currency:'USD'});
  const markers = document.querySelector('.markers');
  const update = () => {
    const penalty = loss.valueAsNumber;
    const price = usd.format(penalty / 100);
    document.querySelector('#price').value = price;
    loss.setAttribute('aria-valuetext', price);
    const scores = Array.from(document.querySelectorAll('.balance b'), el => {
      const cents = 500 * el.dataset.right - penalty * el.dataset.wrong;
      el.textContent = usd.format(cents / 100);
      return cents;
    });
    markers.setAttribute('visibility', 'visible');
    scores.forEach((score,i) => {
      markers.children[i].setAttribute('cx', 45 + penalty * 4);
      markers.children[i].setAttribute('cy', 20 + (120 - score / 100) * 2);
    });
    const gap = scores[0] - scores[1];
    const winner = gap > 0 ? 'gpt-5-thinking-mini' : 'o4-mini';
    document.querySelector('#winner').value = winner + (pt ? ' ganha por ' : ' wins by ') + usd.format(Math.abs(gap)/100);
  };
  loss.closest('.stakes').hidden = false;
  loss.addEventListener('input', update);
  update();
});
