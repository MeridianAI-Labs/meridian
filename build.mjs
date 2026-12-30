import firstQuestion, { questionBody } from './first-question.mjs';
import { essayBody, translateEssay } from './alike.mjs';
import { formats, profileBody, profilePath, withQuestions } from './editorial.mjs';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { AUTHOR, publicationsFor, lastroCharts } from './publications.mjs';
import { esc } from './components.mjs';
import listens, { listensFiles, listensFolder } from './listens.mjs';
import { aboutBody } from './about.mjs';
import { curiosityBody } from './curiosity.mjs';
import { plate } from './plates.mjs';
import { projects } from './projects.mjs';
import { benchmarkFile, baseline, goals, passes, pending } from './skyfall.mjs';

const output = new URL('./dist/', import.meta.url);
const siteUrl = publicSiteUrl(process.env.MERIDIAN_SITE_URL || 'https://meridianpapers.com/');
const languages = ['en'];
const analytics = `<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "6bc48b18f019499e8a721797caf76fe1"}'></script><!-- End Cloudflare Web Analytics -->`;
const defaultShareImage = new URL('assets/covers/astra-speech.webp', siteUrl);
const transitions = await readFile(new URL('./assets/transitions.js', import.meta.url), 'utf8');
// GSAP só entra nas páginas com movimento ligado à rolagem.
const motion = (root) => ['vendor/gsap.min.js', 'vendor/ScrollTrigger.min.js', 'motion.js?v=1']
  .map((file) => `<script src="${root}assets/${file}" defer></script>`).join('\n  ');
const animated = /class="(plot|cost-bars|doors|growth|outlook)[ "]/;
const copy = (lang, en, pt) => lang === 'en' ? en : pt;
const articles = Object.fromEntries(languages.map((lang) => [lang, publicationsFor(lang).map(withQuestions).sort((a, b) => b.date.localeCompare(a.date))]));

const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto',
  'setembro', 'outubro', 'novembro', 'dezembro'];
const parse = (iso) => iso.split('-').map(Number);
const longDate = (iso) => { const [y, m, d] = parse(iso); return `${d} de ${months[m - 1]} de ${y}`; };
const shortDate = (iso) => { const [y, m, d] = parse(iso); return `${d} ${months[m - 1].slice(0, 3)} ${y}`; };
const englishDate = (iso, month = 'short') => new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month, day: 'numeric', timeZone: 'UTC',
}).format(new Date(iso));
const englishDateTime = (iso) => new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'long', day: 'numeric',
  hour: 'numeric', minute: '2-digit', timeZone: 'America/Sao_Paulo', timeZoneName: 'short',
}).format(new Date(iso));
const editedHtml = (p, en) => p.updated
  ? `<span class="edited">${en ? 'Last edited' : 'Última edição'} <time datetime="${esc(p.updated)}">${englishDateTime(p.updated)}</time></span>`
  : '';

const names = (p) => p.authors.map((a) => a.name).join(', ');
const pad = (i) => String(i + 1).padStart(2, '0');
const day = (iso) => iso.slice(0, 10);
const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

function publicSiteUrl(raw) {
  const url = new URL(raw);
  url.protocol = 'https:';
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

// Ícones
const mark = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="16" cy="16" r="13.5"/><path d="M16 2.5a6 13.5 0 0 1 0 27"/><path d="M2.5 16h27"/></g></svg>`;
const arrow = '<svg class="i go" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const external = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const chevron = '<svg class="i chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

const navLinks = (root, en, path) => [
  ['research/', en ? 'Research' : 'Pesquisas', /^research\//],
  ['essays/', en ? 'Essays' : 'Ensaios', /^(essays|ensaios)\//],
  ['projects/', en ? 'Projects' : 'Projetos', /^projects\//],
].map(([href, label, here]) => `<a class="pill" href="${root}${href}"${here.test(path) ? ' aria-current="true"' : ''}>${label}</a>`).join('');
const aboutLink = (root, en, path) => `<a class="pill pill-about" href="${root}about/"${/^(about|people)\//.test(path) ? ' aria-current="true"' : ''}>${en ? 'About' : 'Sobre'}</a>`;
const searchLink = (root, en) => `<a class="pill search-open" href="${root}research/#archive" data-root="${root}" aria-keyshortcuts="/"><svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M7 2.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM10.3 10.3l3.4 3.4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span>${en ? 'Search' : 'Buscar'}</span></a>`;

function layout({ author = 'Meridian', title, description, root, body, theme = 'light', header = theme, pageClass = '', scripts = '', lang, path = '', share, robots = 'index,follow', structuredData }) {
  const en = lang === 'en';
  const assetRoot = root;
  const canonical = new URL(path, siteUrl);
  const image = share?.image ?? defaultShareImage;
  const ogType = share?.type ?? 'website';
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${esc(author)}">
  <meta name="robots" content="${esc(robots)}">
  <meta name="theme-color" content="${header === 'dark' ? '#0f0f0e' : '#faf9f5'}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="sitemap" type="application/xml" href="${esc(new URL('sitemap.xml', siteUrl))}">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:site_name" content="Meridian">
  <meta property="og:locale" content="${en ? 'en_US' : 'pt_BR'}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(image)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  ${structuredData ? `<script type="application/ld+json">${jsonLd(structuredData)}</script>` : ''}
  <link rel="icon" href="${assetRoot}assets/mark.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400&family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${assetRoot}assets/site.css">
  <script>${transitions}</script>
  <script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
  <script src="${assetRoot}assets/site.js?v=7" defer></script>
  <script src="${assetRoot}assets/search.js?v=1" defer></script>
  ${scripts}
</head>
<body class="theme-${theme} ${pageClass}" data-header="${header}">
  <a class="skip" href="#content">${en ? 'Skip to content' : 'Pular para o conteúdo'}</a>
  <header class="site-header">
    <nav class="pills" aria-label="${en ? 'Sections' : 'Seções'}">${navLinks(root, en, path)}</nav>
    <a class="wordmark" href="${root}" aria-label="${en ? 'Meridian home' : 'Meridian, página inicial'}">${mark}<span>MERIDIAN</span></a>
    <nav class="pills pills-end" aria-label="${en ? 'More' : 'Mais'}"><span class="pills-mobile">${navLinks(root, en, path)}</span>${aboutLink(root, en, path)}${searchLink(root, en)}</nav>
  </header>
  ${body}
  ${footer(root, lang, /page-home|has-plate/.test(pageClass))}
  ${analytics}
</body>
</html>`;
}

function footer(root, lang, moving) {
  const pt = lang === 'pt-BR';
  const group = (label, links) => `<section class="foot-group"><h2>${label}</h2><ul>${links.map(([href, text]) => `<li><a href="${esc(href)}">${esc(text)}</a></li>`).join('')}</ul></section>`;
  return `<footer class="site-footer">
    <div class="foot-grid">
      <div>
        <a class="wordmark" href="${root}">${mark}<span>MERIDIAN</span></a>
        <p class="foot-purpose">${pt ? 'Pesquisa independente sobre como a IA muda nossa maneira de trabalhar e tomar decisões.' : 'Independent research on how AI changes the way we work and make decisions.'}</p>
      </div>
      ${group(pt ? 'Laboratório' : 'Laboratory', [[`${root}about/`, pt ? 'Sobre o Meridian' : 'About Meridian'], [`${root}${profilePath}`, pt ? 'Fundador' : 'Founder'], [`${root}research/`, pt ? 'Arquivo de pesquisas' : 'Research archive'], [`${root}essays/`, pt ? 'Ensaios' : 'Essays'], [`${root}projects/`, pt ? 'Projetos' : 'Projects'], ['https://github.com/MeridianAI-Labs/meridian', 'GitHub ↗']])}
      ${group(pt ? 'Publicações recentes' : 'Latest publications', articles.en.slice(0, 3).map(p =>
        pt && p.layout === 'essay' ? [`${root}${publicationPath(p, true)}`, translated(p).title] : [`${root}${publicationPath(p)}`, p.title]))}
      ${group(pt ? 'Projetos' : 'Projects', projects.map(p => [`${root}projects/${p.slug === 'skyfall' ? 'skyfall/' : '#' + p.slug}`, p.name]))}
    </div>
    <div class="foot-bottom">
      <span>© ${new Date().getUTCFullYear()} Meridian</span>
      <span>${pt ? 'Texto' : 'Text'} <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · ${pt ? 'Código' : 'Code'} MIT</span>
      ${moving ? '<button type="button" id="motion-toggle" hidden>Pause animations</button>' : ''}
      <a href="#content">${pt ? 'Voltar ao topo' : 'Back to top'} ↑</a>
    </div>
  </footer>`;
}

const metaLine = (p) => `<span lang="${p.lang ?? 'pt-BR'}">${esc(p.kind)}</span><time datetime="${p.date}">${p.lang === 'en' ? englishDate(p.date) : shortDate(p.date)}</time>${p.updated && day(p.updated) !== p.date ? `<span class="edited">${p.lang === 'en' ? 'Last edited' : 'Última edição'} <time datetime="${esc(p.updated)}">${englishDate(p.updated.slice(0, 10))}</time></span>` : ''}`;
const statRow = (p) => `<dl class="stats">${p.stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}</dl>`;
const evidence = (p) => p.brief ? `<p class="evidence${p.brief.open ? ' is-open' : ''}"><b>${esc(p.brief.stage)}</b> <span>${esc(p.brief.sample)}</span></p>` : '';
const glance = (p) => p.brief ? `<section class="glance" aria-labelledby="glance-title">
              <div class="glance-head"><h2 id="glance-title">In brief</h2>${evidence(p)}</div>
              <dl>${[['Finding', p.brief.finding], ['Evidence', p.brief.evidence], ['Limit', p.brief.limit]].map(([term, text]) => `<div><dt>${term}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl>
            </section>` : '';
const moreResearch = (p) => `<section class="more-research" aria-labelledby="more-title">
        <div class="section-head"><h2 id="more-title">More research</h2><a class="btn btn-ghost" href="../">View all ${arrow}</a></div>
        <div class="more-grid">${articles.en.filter((o) => o.layout !== 'essay' && o.slug !== p.slug).slice(0, 3).map((o) => `
          <a class="card" href="../${o.slug}/">
            <span class="card-cover"><img src="../../assets/covers/${esc(o.cover)}" alt="" loading="lazy" width="1264" height="712"></span>
            <p class="meta">${metaLine(o)}</p>
            <h3 class="card-title">${esc(o.title)}</h3>
            ${evidence(o)}
          </a>`).join('')}
        </div>
      </section>`;
const byline = (p) => `<p class="byline">${p.lang === 'en' ? 'By' : 'Por'} ${p.authors.map((a) => `<a href="${a.name === AUTHOR.name ? `../../${profilePath}` : '#author'}">${esc(a.name)}</a>`).join(', ')}</p>`;

// Página inicial: laboratório, pesquisa em destaque, projetos e sobre
// Marca os cartões cuja gravura cobre a tela ao abrir (opening.js).
const opening = (p, root) => p.wide ? `data-opening="${root}${p.wide}" data-slug="${p.slug}"` : '';

function homepage(lang) {
  const root = './';
  const sorted = articles[lang].filter(p => p.layout !== 'essay');
  const essays = articles[lang].filter(p => p.layout === 'essay');
  const featured = sorted[0];
  // O ensaio com gravura larga abre a seção; se for o mais novo do site, a seção vem antes das pesquisas.
  const [lead, ...others] = essays;
  const essayFirst = Boolean(lead.wide) && lead.date >= featured.date;
  const essaySection = `<section class="home-research" aria-labelledby="essays-title">
        <div class="section-head"><h2 id="essays-title">${lead.wide ? 'Latest essay' : 'Essays'}</h2><a class="btn btn-ghost" href="essays/">View all ${arrow}</a></div>
        ${lead.wide ? `<article class="essay-feature" ${opening(lead, root)}>
          <a href="${publicationPath(lead)}" tabindex="-1" aria-hidden="true"><img src="${lead.wide}" width="3200" height="1350" alt=""></a>
          <div class="essay-feature-copy">
            <p class="meta">${metaLine(lead)}</p>
            <h3><a href="${publicationPath(lead)}">${esc(lead.title)}</a></h3>
            <div><p>${esc(lead.summary)}</p><a class="btn btn-dark" href="${publicationPath(lead)}">Read the essay ${arrow}</a></div>
          </div>
        </article>` : ''}
        ${(lead.wide ? others.slice(0, 1) : essays.slice(0, 2)).map(p => `
          <article class="lab-entry">
            <p class="meta">${metaLine(p)}</p>
            <div>
              <h3><a href="${publicationPath(p)}">${esc(p.title)} ${arrow}</a></h3>
              <p class="entry-finding">${esc(p.summary)}</p>
            </div>
          </article>`).join('')}
      </section>`;
  const t = (english, portuguese) => copy(lang, english, portuguese);
  const description = t('Meridian is an independent research laboratory. We study artificial intelligence, the technologies taking shape around it, and what they reveal about us.',
      'Meridian é um laboratório independente de pesquisa em IA. Métodos, dados e resultados abertos, a começar por O que o ritmo revela.');
  return layout({
    title: t('Meridian — Independent research laboratory', 'Meridian — Pesquisa independente em IA'),
    lang,
    description,
    root,
    pageClass: 'page-home',
    scripts: `${motion(root)}
  <script src="assets/coast.js?v=5" defer></script>
  <script src="assets/opening.js?v=1" defer></script>`,
    share: { image: new URL('assets/meridian-coast.webp', siteUrl), type: 'website' },
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ResearchOrganization',
          name: 'Meridian',
          url: String(siteUrl),
          description,
          founder: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.github },
        },
        {
          '@type': 'WebSite',
          name: 'Meridian',
          url: String(siteUrl),
          description,
          inLanguage: 'en',
          publisher: { '@type': 'ResearchOrganization', name: 'Meridian' },
        },
      ],
    },
    body: `<main id="content" class="home">
      <header class="home-intro">
        <h1 class="home-lead"><b>Meridian is an independent research laboratory.</b> We study artificial intelligence, the technologies taking shape around it, and what they reveal about us.</h1>
      </header>
      <div class="coast">
        <img src="assets/meridian-coast.webp" width="1942" height="809" alt="" fetchpriority="high">
        <canvas aria-hidden="true"></canvas>
      </div>
      ${essayFirst ? essaySection : ''}
      <section class="home-research" aria-labelledby="research-title">
        <div class="section-head"><h2 id="research-title">Latest research</h2><a class="btn btn-ghost" href="research/">View all ${arrow}</a></div>
        <article class="research-row">
          <a href="research/${featured.slug}/" tabindex="-1" aria-hidden="true"><img src="assets/covers/${esc(featured.cover)}" width="1672" height="941" loading="lazy" alt=""></a>
          <div class="research-copy">
            <p class="meta">${metaLine(featured)}</p>
            <h3><a href="research/${featured.slug}/">${esc(featured.title)}</a></h3>
            <p>${esc(featured.brief.finding)}</p>
            ${evidence(featured)}
            <div><a class="btn btn-dark" href="research/${featured.slug}/">Read the study ${arrow}</a></div>
          </div>
        </article>
        ${sorted.slice(1, 5).map((p) => `
          <article class="lab-entry">
            <p class="meta">${metaLine(p)}</p>
            <div>
              <h3><a href="research/${p.slug}/">${esc(p.title)} ${arrow}</a></h3>
              <p class="entry-finding">${esc(p.brief.finding)}</p>
              ${evidence(p)}
            </div>
          </article>`).join('')}
      </section>
      ${essayFirst ? '' : essaySection}
      <section class="lab-evidence" aria-labelledby="evidence-title">
        <div>
          <h2 id="evidence-title">How we work</h2>
          <p>At Meridian, we start with a claim about what AI can do. Then we build a test that could prove us wrong.</p>
          <p>We compare the results with a simpler approach, say what the test leaves open and share enough of the experiment for someone else to run it again.</p>
          <a href="research/">Explore our research ${arrow}</a>
        </div>
        <div class="survey">
          <canvas width="720" height="510" role="img" aria-label="One island surveyed at different scales. Finer measurements trace inlets missed by the first outline."></canvas>
          <p class="survey-readout" aria-hidden="true"></p>
        </div>
      </section>
      <section class="lab-notes" id="about" aria-labelledby="about-title">
        <h2 id="about-title">About Meridian</h2>
        <div>
          <p><a href="${profilePath}">${esc(AUTHOR.name)}</a> founded Meridian to investigate a question that comes up every time a new AI capability reaches our desks. How do we decide when to rely on it?</p>
          <p class="lab-credit"><a href="about/">Why we are called Meridian, and how we work ${arrow}</a></p>
        </div>
      </section>
    </main>`,
  });
}

// Índice de pesquisas
function projectsIndex() {
  const description = 'Open-source software and benchmarks from Meridian.';
  return layout({
    title: 'Projects — Meridian', lang: 'en', root: '../', path: 'projects/', description, scripts: motion('../'),
    share: { image: new URL('assets/skyfall-desktop.webp', siteUrl) },
    body: `<main id="content">
      <section class="home-intro">
        <h1 class="home-lead"><b>Open-source projects.</b> We build software to test ideas, from checking a citation to guiding a computer by voice.</h1>
      </section>
      <div class="project-list">${projects.map((p) => `
        <article class="project-entry" id="${p.slug}">
          <div class="image-card-art art-${p.slug}" aria-hidden="true"></div>
          <div class="project-copy">
            <p class="meta">${esc(p.language)} · ${esc(p.category)}</p>
            <h2>${esc(p.name)}</h2>
            <p>${esc(p.description)}</p>
            <div class="btn-row">
              ${p.slug === 'skyfall' ? `<a class="btn btn-dark" href="skyfall/">Explore Skyfall ${arrow}</a>` : ''}
              ${p.research ? `<a class="btn btn-ghost" href="../research/${p.research}/">Read study ${arrow}</a>` : ''}
              <a class="btn btn-ghost" href="${esc(p.repository)}">Source code ${external}</a>
            </div>
          </div>
        </article>`).join('')}
      </div>
    </main>`,
  });
}

function skyfallPage(project) {
  const paper = articles.en.find((p) => p.slug === project.research);
  return layout({
    title: 'Skyfall — Meridian Projects', lang: 'en', root: '../../', path: 'projects/skyfall/',
    description: project.description, share: { image: new URL('assets/skyfall-desktop.webp', siteUrl) },
    body: `<main id="content">
      <header class="sky-intro">
        <p class="meta"><a href="../">Projects</a> / macOS · Rust &amp; TypeScript</p>
        <h1>Skyfall</h1>
        <p>${esc(project.description)}</p>
        <div class="btn-row">
          <a class="btn btn-dark" href="${esc(project.repository)}">Source and setup ${external}</a>
          <a class="btn btn-ghost" href="#benchmark">View benchmark ↓</a>
        </div>
      </header>
      <figure class="sky-demo">
        <a href="../../assets/skyfall-desktop.webp" aria-label="Open the full-resolution Skyfall illustration"><img src="../../assets/skyfall-desktop.webp" width="1672" height="941" alt="Skyfall’s voice bar above Finder, with benchmark.json highlighted in response to a spoken request."></a>
        <figcaption>Illustration of Skyfall pointing out a file in Finder after a voice command.</figcaption>
      </figure>
      <section class="home-about">
        <h2>Working by voice</h2>
        <div class="about-body">
          <p>Open an app, ask Skyfall to point out a control, then change your instructions while you work. A voice assistant needs to keep track of what moved on screen and when to stop.</p>
          <p>Skyfall can follow a highlight as the page scrolls and recognize direct corrections in English and Portuguese. Polite interruptions and recovering a target after a window resize are still open problems in the first benchmark.</p>
        </div>
      </section>
      <section class="sky-benchmark" id="benchmark">
        <h2>Offline benchmark · v${baseline.version}</h2>
        <p>Local tests check the software without calling an AI provider. The score measures engineering coverage. It cannot tell us how often a model completes a live task.</p>
        <dl class="sky-stats">${[[baseline.score + '/100', 'Score'], [passes, 'Passed'], [goals.length - passes - pending, 'Missed'], [pending, 'Pending']].map(([value,label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        ${Object.entries(baseline.rubric).map(([area, checks]) => `
          <details>
            <summary>${esc(area)} <span>${Object.values(checks).filter(Boolean).length} / ${Object.keys(checks).length} passed</span></summary>
            <ul>${Object.entries(checks).map(([name,result]) => `<li>${esc(name)} <strong>${result === null ? 'Pending' : result ? 'Passed' : 'Missed'}</strong></li>`).join('')}</ul>
          </details>`).join('')}
      </section>
      <section class="home-about">
        <h2>Reproduce the results</h2>
        <div class="about-body">
          <p>Run <code>pnpm benchmark</code> from the Skyfall checkout containing benchmark v1 on macOS with dependencies installed and the Cargo cache populated.</p>
          <p><a href="../../assets/${benchmarkFile}" download>Download the baseline (JSON)</a> · <a href="${esc(project.repository)}/issues">Report an issue ${external}</a></p>
          <p>Related research · <a href="../../research/${paper.slug}/">${esc(paper.title)}</a></p>
        </div>
      </section>
    </main>`,
  });
}

function publicationPath(p, pt = false) {
  if (p.layout !== 'essay') return `research/${p.slug}/`;
  return `${pt ? 'ensaios' : 'essays'}/${p.slug}/`;
}

function researchIndex(lang, essays = false) {
  const options = (values, descending = false) => {
    const unique = [...new Set(values)].sort((a, b) => a.localeCompare(b, 'en'));
    if (descending) unique.reverse();
    return unique.map(value => `<option>${esc(value)}</option>`).join('');
  };
  const root = '../';
  const path = essays ? 'essays/' : 'research/';
  const sorted = articles[lang].filter(p => (p.layout === 'essay') === essays);
  const illustration = essays ? 'assets/quaestiones.webp' : 'assets/studies.webp';
  const title = essays ? 'Essays — Meridian' : 'Research — Meridian';
  const description = essays
    ? 'Meridian’s collection of essays on artificial intelligence and its place in human life.'
    : 'Search Meridian’s experiments, benchmarks and research notes by topic, author or year.';
  return layout({
    title,
    lang, path,
    description,
    root,
    pageClass: `page-index has-plate over-plate${essays ? ' page-essays' : ''}`,
    header: essays ? 'light' : 'dark',
    scripts: `${motion(root)}
  <script src="${root}assets/plate.js?v=1" defer></script>
  <script src="${root}assets/archive.js?v=3" defer></script>${essays ? `
  <script src="${root}assets/opening.js?v=1" defer></script>` : ''}`,
    share: { image: new URL(illustration, siteUrl), type: 'website' },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      url: String(new URL(path, siteUrl)),
      description,
      isPartOf: { '@type': 'WebSite', name: 'Meridian', url: String(siteUrl) },
    },
    body: `<main id="content">
      ${plate({ essays, slugs: sorted.map((p) => p.slug) })}
      <section class="archive" id="archive" aria-labelledby="archive-title">
        <h2 class="archive-title" id="archive-title">${essays ? 'All essays' : 'All studies'}</h2>
        <div class="archive-toolbar" hidden>
          <label class="archive-search" hidden>
            <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input type="search" name="q" aria-label="Search ${essays?'essays':'research'}" placeholder="Search by title, topic or author" autocomplete="off">
          </label>
          <select name="topic" aria-label="Topic"><option value="">All topics</option>${options(sorted.flatMap(p => p.topics))}</select>
          ${essays ? '' : `<select name="kind" aria-label="Publication type"><option value="">All types</option>${formats.filter(kind => kind !== 'Essay').map(kind => `<option value="${kind}">${kind}s</option>`).join('')}</select>`}
          <select name="year" aria-label="Year"><option value="">All years</option>${options(sorted.map(p => p.date.slice(0, 4)), true)}</select>
          <select name="sort" aria-label="Sort publications"><option value="">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option></select>
          <div class="segmented" role="group" aria-label="Display">
            <button type="button" data-view="grid" aria-pressed="true">Grid</button>
            <button type="button" data-view="list" aria-pressed="false">List</button>
          </div>
        </div>
        <div class="archive-status">
          <p id="result-count" tabindex="-1" aria-live="polite">${sorted.length} publications</p>
          <button type="button" id="clear-search" hidden>Clear filters</button>
        </div>
        <div class="empty" hidden><h2>An open question.</h2>
          <p>We haven't published anything on this subject yet.</p>
          <button type="button">Clear filters</button>
        </div>
        <div class="index-publications">
          ${sorted.map((p) => `<article class="index-publication" lang="${p.lang ?? 'en'}" data-topics="${esc(JSON.stringify(p.topics))}" data-kind="${esc(p.kind)}" data-date="${esc(p.date)}" data-title="${esc(p.title)}" ${opening(p, root)}>
            <a class="card" href="${root}${publicationPath(p)}" aria-labelledby="publication-${p.slug}">
              <p class="meta"><span>${esc(p.kind)}</span><time datetime="${p.date}">${englishDate(p.date)}</time></p>
              <span class="card-cover"><img src="${root}assets/covers/${esc(p.cover)}" alt="" loading="lazy" width="1264" height="712"></span>
              <div class="index-copy">
                <h3 class="card-title" id="publication-${p.slug}">${esc(p.title)}</h3>
                <p class="card-summary">${esc(p.brief?.finding ?? p.summary)}</p>
                ${evidence(p)}
                <p class="index-byline">By ${esc(names(p))}</p>
              </div>
            </a>
          </article>`).join('')}
        </div>
        <nav class="archive-pages" aria-label="Result pages" hidden>
          <button class="btn btn-ghost" type="button" data-step="-1">← Previous</button>
          <span></span>
          <button class="btn btn-ghost" type="button" data-step="1">Next →</button>
        </nav>
      </section>
    </main>`,
  });
}

const sectionsHtml = (p) => p.sections.map(({ id, title, html }) => `
  <section class="post-section" id="${id}" data-title="${esc(title)}">
    <h2>${esc(title)}</h2>
    ${html.trim()}
  </section>`).join('');

// Os artigos usam a mesma grade de leitura, com abertura de lançamento ou de nota.
function translated(p) {
  if (p.slug === 'everything-that-listens') return listens(AUTHOR, true);
  return p.slug === 'prima-quaestio' ? firstQuestion(true) : translateEssay(p);
}

function companion(p) {
  const pt = p.lang === 'pt-BR';
  const other = articles.en.find(item => item.slug === (p.slug === 'prima-quaestio' ? 'una-voce' : 'prima-quaestio'));
  const title = pt ? translated(other).title : other.title;
  return `<div class="companion">
    <h2>${pt?'Ensaio relacionado':'Related essay'}</h2>
    <a href="../${other.slug}/">
      <img src="../../assets/covers/${other.cover}" alt="" loading="lazy">
      <span>${esc(title)} <span aria-hidden="true">↗</span></span>
    </a></div>`;
}

function listensPage(p) {
  const files = '../../assets/everything-that-listens/';
  return layout({
    title: `${p.title} — Meridian`, author: names(p), description: p.summary, root: '../../',
    lang: p.lang, path: publicationPath(p, p.lang !== 'en'), pageClass: 'page-listen',
    scripts: `<link href="https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${files}estilo.css?v=${p.version}">
    <link rel="alternate" hreflang="en" href="${new URL(publicationPath(p), siteUrl)}">
    <link rel="alternate" hreflang="pt-BR" href="${new URL(publicationPath(p, true), siteUrl)}">
    <link rel="preload" as="image" href="${files}abertura.webp" fetchpriority="high">
    <script src="../../assets/alike.js"></script>
    <script>(() => { try {
      const o = JSON.parse(sessionStorage.getItem('meridian.opening'));
      if (o?.slug !== '${p.slug}' || Date.now() - o.em > 15000 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const c = document.documentElement.classList;
      c.add('is-arriving');
      setTimeout(() => c.remove('is-arriving'), 5000);
    } catch { /* sem animação, a página abre normalmente */ } })();</script>
    <script src="../../assets/toc.js?v=1" defer></script>
    <script src="../../assets/vendor/gsap.min.js" defer></script>
    <script src="${files}cena.js?v=${p.version}" defer></script>`,
    share: { image: new URL(`assets/covers/${p.cover}`, siteUrl), type: 'article' },
    body: p.body,
  });
}

function paperPage(p) {
  if (p.page === 'call') return layout({
    title: p.title + ' — Meridian', author: names(p), description: p.summary, root: '../../',
    lang: p.lang, path: publicationPath(p), theme: 'dark', pageClass: 'page-call',
    share: { image: new URL(`assets/covers/${p.cover}`, siteUrl), type: 'article' },
    scripts: '<link rel="stylesheet" href="call.css"><script src="../../assets/toc.js?v=1" defer></script>',
    body: p.body,
  });
  const root = '../../';
  if (p.slug === 'everything-that-listens') return listensPage(p);
  if (p.layout === 'essay') return layout({
    title: p.title + ' — Meridian', author: names(p), description: p.summary, root,
    lang: p.lang, path: publicationPath(p, p.lang !== 'en'), pageClass: p.slug === 'prima-quaestio' ? 'page-first' : 'page-essay',
    scripts: `<link rel="stylesheet" href="../../assets/essays.css">
    <link rel="stylesheet" href="../../assets/${p.slug === 'prima-quaestio' ? 'first-question' : 'alike'}.css">
    <link rel="alternate" hreflang="en" href="${new URL(publicationPath(p), siteUrl)}">
    <link rel="alternate" hreflang="pt-BR" href="${new URL(publicationPath(p, true), siteUrl)}">
    <script src="../../assets/alike.js"></script>
    <script src="../../assets/toc.js?v=1" defer></script>`,
    share: { image: new URL(`assets/covers/${p.cover}`, siteUrl), type: 'article' },
    body: p.slug === 'prima-quaestio'
      ? questionBody(p, companion(p), sectionsHtml(p), chevron)
      : essayBody(p, companion(p)),
  });
  const en = p.lang === 'en';
  const assetRoot = en ? root : `${root}../`;
  const note = p.layout === 'note';
  const titleLines = (p.heroLines ?? [p.title]).map((l) => `<span class="line">${esc(l)}</span>`).join(' ');
  const stats = `<section class="paper-stats" aria-label="${en ? 'Key figures' : 'Números do estudo'}">${statRow(p)}</section>`;
  const charts = p.slug === 'lastro';
  const json = charts ? JSON.stringify(lastroCharts(p.lang)).replace(/</g, '\\u003c') : '';
  return layout({
    title: `${p.title} — Meridian`,
    author: names(p),
    description: p.summary,
    root,
    theme: note ? 'dark' : 'light',
    header: note ? 'dark' : 'light',
    lang: p.lang,
    path: `research/${p.slug}/`,
    pageClass: note ? 'page-paper page-note' : 'page-paper',
    share: {
      image: new URL(`assets/covers/${p.cover}`, siteUrl),
      type: 'article',
    },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'ScholarlyArticle',
      headline: p.title,
      description: p.summary,
      datePublished: p.date,
      dateModified: day(p.updated ?? p.date),
      inLanguage: p.lang ?? 'en',
      image: String(new URL(`assets/covers/${p.cover}`, siteUrl)),
      url: String(new URL(publicationPath(p), siteUrl)),
      mainEntityOfPage: String(new URL(publicationPath(p), siteUrl)),
      author: p.authors.map((a) => ({ '@type': a.type ?? 'Person', name: a.name, url: a.url ?? a.github })),
      publisher: { '@type': 'ResearchOrganization', name: 'Meridian', url: String(siteUrl) },
      keywords: p.topics.join(', '),
    },
    scripts: (p.articleStyle ? `<style>${p.articleStyle}</style>` : '') +
      `<script src="${assetRoot}assets/toc.js?v=1" defer></script>` +
      (p.articleScript ? `<script src="${assetRoot}assets/${esc(p.articleScript)}" defer></script>` : '') +
      (charts ? `<script src="${assetRoot}assets/vendor/d3.min.js" defer></script>
  <script src="${assetRoot}assets/vendor/plot.umd.min.js" defer></script>
  <script src="${assetRoot}assets/charts.js" defer></script>` : '') +
      (p.sections.some(({ html }) => animated.test(html)) ? motion(assetRoot) : ''),
    body: `<main id="content">
      <article>
        ${p.columnCover ? `<header class="column-header"><h1 class="note-title" id="article-title">${titleLines}</h1></header>` : note ? `<header class="note-header note-${esc(p.slug)}">
          <img class="note-cover" src="${assetRoot}assets/covers/${esc(p.cover)}" alt="" fetchpriority="high">
          <p class="eyebrow">${esc(p.kind)} · <time datetime="${p.date}">${en ? englishDate(p.date, 'long') : longDate(p.date)}</time>${p.updated && day(p.updated) !== p.date ? ` · ${editedHtml(p, en)}` : ''}</p>
          <h1 class="note-title" id="article-title">${titleLines}</h1>
          ${p.brief ? `<p class="note-result">${esc(p.brief.question)}</p>` : ''}
          ${byline(p)}
          ${p.links[0] ? `<a class="btn btn-soft" href="${esc(p.links[0].href)}">${esc(p.links[0].label)} ${external}</a>` : ''}
        </header>` : `<header class="paper-open">
          <div class="paper-title">
            <p class="eyebrow">${esc(p.kind)} · <time datetime="${p.date}">${englishDate(p.date, 'long')}</time>${p.updated && day(p.updated) !== p.date ? ` · ${editedHtml(p, en)}` : ''}</p>
            <h1 id="article-title">${esc(p.title)}</h1>
          </div>
          <div class="paper-deck">
            <p>${esc(p.brief.question)}</p>
            ${byline(p)}
            <p class="paper-status">${esc(p.status)}</p>
          </div>
          <img src="${assetRoot}assets/${esc(p.opening)}" width="2400" height="1300" alt="" fetchpriority="high">
          ${p.paperTitle ? `<p class="paper-full">Full paper: <cite>${esc(p.paperTitle)}</cite></p>` : ''}
        </header>
        ${stats}`}
        <nav class="secbar" aria-label="${en ? 'Current section' : 'Seção atual'}">
          <details class="secbar-inner">
            <summary><span class="secbar-num">01</span><span class="secbar-title">${esc(p.sections[0].title)}</span>${chevron}</summary>
            <ol>${p.sections.map(({ id, title }, i) => `<li><a href="#${id}"><span>${pad(i)}</span>${esc(title)}</a></li>`).join('')}</ol>
          </details>
        </nav>
        <div class="r-grid">
          <nav class="r-toc" aria-label="${en ? 'On this page' : 'Nesta publicação'}">
            <ol>${p.sections.map(({ id, title }, i) => `<li><a href="#${id}"><span class="n">${pad(i)}</span><span>${esc(title)}</span></a></li>`).join('')}</ol>
          </nav>
          <div class="r-main post">
            ${p.columnCover ? `<div class="ambient wide"><img class="ambient-light" src="${assetRoot}assets/covers/${esc(p.cover)}" alt="" aria-hidden="true"><img class="column-cover" src="${assetRoot}assets/covers/${esc(p.cover)}" width="1920" height="1080" alt="${esc(p.coverAlt ?? '')}" fetchpriority="high"></div>${p.coverCaption ? `<p class="column-cover-note">${esc(p.coverCaption)}</p>` : ''}` : `${glance(p)}
            ${note ? stats : ''}`}
            <p class="lede">${esc(p.lede)}</p>
            ${p.columnCover ? glance(p) : ''}
            ${sectionsHtml(p)}
          </div>
          <aside class="r-aside">
            <dl class="r-meta">
              <div><dt>${en ? 'Author' : 'Autoria'}</dt><dd>${p.authors.map((a) => `<a href="${a.name === AUTHOR.name ? `../../${profilePath}` : '#author'}">${esc(a.name)}</a>`).join('<br>')}</dd></div>
              <div><dt>Date</dt><dd><time datetime="${p.date}">${en ? englishDate(p.date) : shortDate(p.date)}</time></dd></div>
              ${p.updated ? `<div><dt>${en ? 'Last edited' : 'Última edição'}</dt><dd><time datetime="${esc(p.updated)}">${englishDateTime(p.updated)}</time></dd></div>` : ''}
              <div><dt>${en ? 'Status' : 'Estado'}</dt><dd lang="${p.lang ?? 'pt-BR'}">${esc(p.status)}</dd></div>
              <div><dt>${en ? 'Type' : 'Tipo'}</dt><dd>${esc(p.kind)}</dd></div>
              <div><dt>${en ? 'Topics' : 'Temas'}</dt><dd><ul>${p.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></dd></div>
            </dl>
            <div class="r-links">${(note ? p.links.slice(1) : p.links).map((l, i) => `<a class="btn ${note || i ? 'btn-ghost' : 'btn-dark'} btn-sm" href="${esc(l.href)}">${esc(l.label)} ${external}</a>`).join('')}</div>
            <div class="r-related">
              <p class="r-related-title">${en ? 'How to cite' : 'Como citar'}</p>
              <p class="r-related-text">${esc(names(p))} (${parse(p.date)[0]}). ${en ? 'See the author section for the full citation.' : 'A referência completa e o BibTeX estão na seção de autoria.'}</p>
              <a class="btn btn-soft btn-sm" href="#author">${en ? 'Cite this article' : 'Citar esta pesquisa'} ${arrow}</a>
            </div>
          </aside>
        </div>
      </article>
      ${moreResearch(p)}
      ${charts ? `<script type="application/json" id="chart-data">${json}</script>` : ''}
    </main>`,
  });
}

// Validação
const slugs = new Set();
for (const p of Object.values(articles).flat()) {
  const key = `${p.lang}/${p.slug}`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) || slugs.has(key)) throw new Error(`slug inválido ou repetido: ${p.slug}`);
  slugs.add(key);
  const ids = p.sections.map((s) => s.id);
  if (new Set(ids).size !== ids.length) throw new Error(`IDs de seção repetidos em ${p.slug}`);
  if (!['paper', 'note', 'essay'].includes(p.layout)) throw new Error(`layout desconhecido em ${p.slug}: ${p.layout}`);
  if (p.layout !== 'essay' && !p.brief) throw new Error(`falta o resumo de ${p.slug} em editorial.mjs`);
  if (p.layout === 'paper' && !p.opening) throw new Error(`falta a imagem de abertura de ${p.slug}`);
  if (!p.authors?.length || p.authors.some((a) => !a.name?.trim())) throw new Error(`publicação sem autoria: ${p.slug}`);
}

for (const project of projects) {
  if (project.research && !articles.en.some((p) => p.slug === project.research)) {
    throw new Error(`Pesquisa inexistente em ${project.name}`);
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('./assets/', import.meta.url), new URL('./assets/', output), { recursive: true });
await cp(new URL(`./data/${benchmarkFile}`, import.meta.url), new URL(`assets/${benchmarkFile}`, output));
await cp(new URL('./tools/spoke-alike.py', import.meta.url), new URL('assets/spoke-alike.py', output));
for (const file of listensFiles) await cp(new URL(file, listensFolder), new URL(`assets/everything-that-listens/${file}`, output));
async function writePage(path, html) {
  const directory = new URL(path, output);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html);
}

// Keep shared links working under both a domain root and a GitHub Pages subpath.
async function redirect(from, to) {
  const target = '../'.repeat(from.split('/').length - 1) + to;
  await writePage(from, `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <title>Page moved · Meridian</title>
  <meta name="robots" content="noindex,follow">
  <link rel="canonical" href="${esc(new URL(to === 'index.html' ? '' : to, siteUrl))}">
  <script>location.replace(${JSON.stringify(target)} + location.search + location.hash)</script>
  <meta http-equiv="refresh" content="0;url=${esc(target)}">
</head><body><a href="${esc(target)}">Continue to Meridian</a></body></html>`);
}

function sitemapXml() {
  const latest = articles.en.reduce((max, p) => {
    const stamp = day(p.updated ?? p.date);
    return stamp > max ? stamp : max;
  }, articles.en[0]?.date ?? '2026-12-19');
  const urls = [
    { loc: String(siteUrl), lastmod: latest },
    { loc: String(new URL('research/', siteUrl)), lastmod: latest },
    { loc: String(new URL('essays/', siteUrl)), lastmod: latest },
    ...['about/', profilePath, 'projects/', 'projects/skyfall/'].map((path) => ({ loc: String(new URL(path, siteUrl)) })),
    ...articles.en.filter(p => p.layout === 'essay').map(p => ({
      loc: String(new URL(publicationPath(p, true), siteUrl)), lastmod: day(p.updated ?? p.date),
    })),
    ...articles.en.map((p) => ({
      loc: String(new URL(publicationPath(p), siteUrl)),
      lastmod: day(p.updated ?? p.date),
    })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${esc(u.loc)}</loc>${u.lastmod ? `
    <lastmod>${esc(u.lastmod)}</lastmod>` : ''}
  </url>`).join('\n')}
</urlset>
`;
}

function notFoundPage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page not found · Meridian</title>
  <meta name="robots" content="noindex,follow">
  <link rel="canonical" href="${esc(siteUrl)}">
  <link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/site.css">
</head>
<body class="theme-light" data-header="light">
  <main id="content" class="uncharted">
    <section>
      <p class="folio">Meridian / 404</p>
      <h1>Uncharted territory.</h1>
      <p>We haven't mapped this page yet.</p>
      <nav><a href="/">Back to Meridian</a><a href="/research/">Explore research ↗</a></nav>
    </section>
    <img src="/assets/uncharted.webp" alt="A red sailboat ventures past the edge of a charted coastline.">
  </main>
  ${analytics}
</body>
</html>`;
}

await writePage(profilePath, layout({
  title: `${AUTHOR.name} — Meridian`, root: '../../', lang: 'en', path: profilePath,
  description: 'Matheus Santos Rodrigues, founder and lead researcher at Meridian. Research, contributions and open-source projects.',
  body: profileBody(AUTHOR, articles.en, projects),
}));
await writePage('about/', layout({
  title: 'About — Meridian', root: '../', lang: 'en', path: 'about/', pageClass: 'page-about',
  description: 'Why Meridian has its name, how we test claims about AI, and how to read the evidence in our studies.',
  scripts: `${motion('../')}\n  <script src="../assets/globe.js?v=1" defer></script>\n  <script src="../assets/cube.js?v=1" defer></script>`,
  body: aboutBody({ author: AUTHOR, articles: articles.en, arrow, external, root: '../' }),
}));
await writePage('curiosity/', layout({
  title: 'A curiosity — Meridian', root: '../', lang: 'en', path: 'curiosity/', theme: 'dark', pageClass: 'page-curiosity',
  description: 'It all starts with a curiosity.', robots: 'noindex,follow',
  scripts: '<script src="../assets/cube.js?v=1" defer></script>',
  body: curiosityBody,
}));
// Índice da busca do cabeçalho (assets/search.js). `start` marca o que aparece antes de digitar.
await writeFile(new URL('assets/search.json', output), JSON.stringify([
  ...articles.en.map((p, i) => ({ title: p.title, kind: p.kind, text: p.brief?.question ?? p.summary, topics: p.topics.join(' '), url: publicationPath(p), start: i < 3 })),
  ...projects.map((p) => ({ title: p.name, kind: 'Project', text: p.description, url: p.slug === 'skyfall' ? 'projects/skyfall/' : `projects/#${p.slug}` })),
  { title: 'About Meridian', kind: 'Page', text: 'Why we chose the name and how we work.', url: 'about/', start: true },
  { title: 'How to read a study', kind: 'Page', text: 'What the evidence labels mean.', url: 'about/#labels-title', start: true },
  { title: AUTHOR.name, kind: 'Person', text: 'Founder and lead researcher.', url: profilePath },
]));
await writePage('projects/', projectsIndex());
await writePage('projects/skyfall/', skyfallPage(projects.find((p) => p.slug === 'skyfall')));
await writePage('', homepage('en'));
await redirect('pt-br/', 'index.html');
await writePage('research/', researchIndex('en'));
await writePage('essays/', researchIndex('en', true));
await redirect('research/quaestiones/', 'essays/');
const oldEssaySlugs = { 'una-voce': 'and-then-we-spoke-alike', 'prima-quaestio': 'the-first-question' };
for (const p of articles.en) {
  await writePage(publicationPath(p), paperPage(p));
  if (p.page === 'call') {
    const source = new URL('./drafts/agi/', import.meta.url);
    await cp(new URL('cover-v1.png', source), new URL(`assets/covers/${p.cover}`, output));
    for (const file of ['call.css', 'METHOD.md', 'README.md', 'forecast.py', 'rli.csv', 'metaculus-5121-2026-12-29.png',
      'pilot/PROTOCOL.md', 'pilot/RESULTS.md', 'pilot/README.md', 'pilot/sessions.csv', 'pilot/preregistration.sha256']) {
      await cp(new URL(file, source), new URL(publicationPath(p) + file, output));
    }
  }
  if (p.layout === 'essay') {
    await writePage(publicationPath(p, true), paperPage(translated(p)));
    if (oldEssaySlugs[p.slug]) await redirect(`research/${oldEssaySlugs[p.slug]}/`, publicationPath(p));
  }
}
for (const oldRoot of ['pesquisas/', 'pt-br/pesquisas/']) {
  await redirect(oldRoot, 'research/');
  for (const p of articles.en) {
    await redirect(`${oldRoot}${oldEssaySlugs[p.slug] ?? p.slug}/`, publicationPath(p, true));
  }
}
// O ensaio circulou antes em /draft/.
await redirect('draft/', 'ensaios/everything-that-listens/');
await writeFile(new URL('robots.txt', output), `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', siteUrl)}\n`);
await writeFile(new URL('sitemap.xml', output), sitemapXml());
const verificationFile = 'googleb3d91d093a2aeb39.html';
await cp(new URL(verificationFile, import.meta.url), new URL(verificationFile, output));
await writeFile(new URL('CNAME', output), 'meridianpapers.com\n');
await writeFile(new URL('404.html', output), notFoundPage());
console.log(`Meridian: ${articles.en.length} publications in English, ${projects.length} projects in dist/`);
