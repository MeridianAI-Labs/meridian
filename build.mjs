import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { AUTHOR, publicationsFor, lastroCharts } from './publications.mjs';
import { esc } from './components.mjs';
import { SKYFALL_REPO, benchmarkFile } from './skyfall.mjs';

const output = new URL('./dist/', import.meta.url);
const siteUrl = publicSiteUrl(process.env.MERIDIAN_SITE_URL || 'https://meridianpapers.com/');
const languages = ['en'];
const analytics = `<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "6bc48b18f019499e8a721797caf76fe1"}'></script><!-- End Cloudflare Web Analytics -->`;
const defaultShareImage = new URL('assets/covers/astra-speech.webp', siteUrl);
const copy = (lang, en, pt) => lang === 'en' ? en : pt;
const articles = Object.fromEntries(languages.map((lang) => [lang, publicationsFor(lang).sort((a, b) => b.date.localeCompare(a.date))]));
const GITHUB = AUTHOR.github;

// Projetos abertos mostrados no portfólio da página inicial
const projects = [
  { name: 'Lastro', lang: 'Python', art: 'lastro', href: `${GITHUB}/Lastro`, en: 'An open benchmark for citation faithfulness in AI search across English, Spanish, and Portuguese.', text: 'Benchmark aberto de fidelidade de citações em buscadores com IA, em inglês, espanhol e português.', research: 'lastro' },
  { name: 'Skyfall', lang: 'Rust', art: 'skyfall', href: SKYFALL_REPO, en: 'An open-source Mac voice bar with a choice of AI providers.', text: 'Barra de voz de código aberto para controlar o Mac e escolher o provedor de IA.', research: 'skyfall' },
  { name: 'Conduit', lang: 'Go', art: 'conduit', href: `${GITHUB}/Conduit`, en: 'A resilient LLM gateway with a RAG pipeline and a multi-model terminal.', text: 'Gateway resiliente para LLMs, com pipeline de RAG e um terminal para vários modelos.' },
  { name: 'Proxima', lang: 'Rust', art: 'proxima', href: `${GITHUB}/Proxima`, en: 'A vector database with approximate nearest-neighbor search and reproducible benchmarks.', text: 'Banco de dados vetorial com busca por vizinhos aproximados e benchmarks reproduzíveis.' },
  { name: 'Bedrock', lang: 'Rust', art: 'bedrock', href: `${GITHUB}/Bedrock`, en: 'A concurrent, crash-durable key-value storage engine.', text: 'Motor de armazenamento chave-valor durável a falhas e concorrente.' },
];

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
const arrow = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const external = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const chevron = '<svg class="i chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

function layout({ title, description, root, body, theme = 'light', header = theme, pageClass = '', scripts = '', lang, path = '', share, robots = 'index,follow', structuredData }) {
  const en = lang === 'en';
  const assetRoot = en ? root : `${root}../`;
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
  <meta name="author" content="${esc(AUTHOR.name)}">
  <meta name="robots" content="${esc(robots)}">
  <meta name="theme-color" content="${header === 'dark' ? '#0f0f0e' : '#faf9f5'}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="sitemap" type="application/xml" href="${esc(new URL('sitemap.xml', siteUrl))}">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:site_name" content="Meridian">
  <meta property="og:locale" content="en_US">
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
  <script src="${assetRoot}assets/site.js?v=2" defer></script>
  ${scripts}
</head>
<body class="theme-${theme} ${pageClass}" data-header="${header}">
  <a class="skip" href="#content">${en ? 'Skip to content' : 'Pular para o conteúdo'}</a>
  <header class="site-header">
    <nav class="pills" aria-label="${en ? 'Sections' : 'Seções'}">
      <a class="pill" href="${root}research/">${en ? 'Research' : 'Pesquisas'}</a>
      <a class="pill" href="${root}#projects">${en ? 'Projects' : 'Projetos'}</a>
      <a class="pill" href="${root}#about">${en ? 'About' : 'Sobre'}</a>
    </nav>
    <a class="wordmark" href="${root}" aria-label="${en ? 'Meridian home' : 'Meridian, página inicial'}">${mark}<span>MERIDIAN</span></a>
    <nav class="pills pills-end" aria-label="${en ? 'External links' : 'Idioma e links externos'}">
      <a class="pill pill-mobile" href="${root}research/">${en ? 'Research' : 'Pesquisas'}</a>
      <a class="pill" href="${GITHUB}">GitHub ${external}</a>
    </nav>
  </header>
  ${body}
  ${footer(root, lang, Boolean(path))}
  ${analytics}
</body>
</html>`;
}

function footer(root, lang, showAuthor) {
  const en = lang === 'en';
  const group = (label, links) => `<details class="foot-group"><summary>${label}${chevron}</summary><ul>${links.map(([href, text, lang]) => `<li><a href="${href}"${lang ? ` lang="${lang}"` : ''}>${esc(text)}</a></li>`).join('')}</ul></details>`;
  return `<footer class="site-footer">
    <div class="foot-grid">
      <a class="wordmark" href="${root}">${mark}<span>MERIDIAN</span></a>
      <div class="foot-groups">
        ${group(en ? 'Research' : 'Pesquisas', articles[lang].map((p) => [`${root}research/${p.slug}/`, p.title, p.lang ?? 'pt-BR']))}
        ${group(en ? 'Projects' : 'Projetos', projects.map((p) => [p.href, `${p.name} · ${p.lang}`]))}
        ${group('Meridian', [[`${root}#about`, en ? 'About Meridian' : 'Sobre o Meridian'], [GITHUB, 'GitHub']])}
      </div>
    </div>
    <div class="foot-grid foot-bottom">
      <p class="foot-copy">© 2026 Meridian${showAuthor ? ` · ${esc(AUTHOR.name)}` : ''}</p>
      <div class="foot-mission">
        <p class="foot-label">${en ? 'Purpose' : 'Propósito'}</p>
        <p>${en ? 'Independent, open research into how AI systems find information, cite sources, and make claims. Text is licensed under CC BY 4.0 and code under MIT.' : 'Pesquisa independente e aberta sobre como sistemas de IA buscam, citam e afirmam. Textos sob CC BY 4.0, código sob MIT.'}</p>
      </div>
      <div class="foot-links">
        <p class="foot-label">${en ? 'Contribute' : 'Contribuir'}</p>
        <p><a href="${SKYFALL_REPO}/issues">${en ? 'Skyfall issues' : 'Problemas do Skyfall'} ${external}</a></p>
      </div>
    </div>
  </footer>`;
}

const metaLine = (p) => `<span class="tag" aria-hidden="true">···</span><span lang="${p.lang ?? 'pt-BR'}">${esc(p.kind)}</span><time datetime="${p.date}">${p.lang === 'en' ? englishDate(p.date) : shortDate(p.date)}</time>${p.updated ? `<span class="edited">${p.lang === 'en' ? 'Last edited' : 'Última edição'} <time datetime="${esc(p.updated)}">${englishDate(p.updated.slice(0, 10))}</time></span>` : ''}`;
const statRow = (p) => `<dl class="stats">${p.stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}</dl>`;
const byline = (p) => `<p class="byline">${p.lang === 'en' ? 'By' : 'Por'} ${p.authors.map((a) => `<a href="#author">${esc(a.name)}</a>`).join(', ')}</p>`;

// Página inicial: laboratório, pesquisa em destaque, projetos e sobre
function homepage(lang) {
  const root = './';
  const en = lang === 'en';
  const assetRoot = en ? root : '../';
  const sorted = articles[lang];
  const featured = sorted.find((article) => article.slug === 'astra');
  const t = (english, portuguese) => copy(lang, english, portuguese);
  const description = t('Meridian is an independent AI research lab. Explore open methods, data, and results, including our study of speech timing in silent video.',
      'Meridian é um laboratório independente de pesquisa em IA. Métodos, dados e resultados abertos, a começar por O que o ritmo revela.');
  return layout({
    title: t('Meridian — Independent AI research', 'Meridian — Pesquisa independente em IA'),
    lang,
    description,
    root,
    pageClass: 'page-home',
    share: { image: defaultShareImage, type: 'website' },
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ResearchOrganization',
          name: 'Meridian',
          url: String(siteUrl),
          description,
          founder: { '@type': 'Person', name: AUTHOR.name, url: GITHUB },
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
      <section class="home-intro">
        <h1 class="home-lead"><b>${t("Meridian is an independent AI research lab.", "Meridian é um laboratório independente de pesquisa em IA.")}</b> ${t('We study what AI systems claim and where those claims come from. We publish our methods, data, and results, including small studies and results that challenge our hypotheses.', 'Estudamos o que sistemas de IA afirmam e de onde tiram isso, e publicamos métodos, dados e resultados, inclusive quando são pequenos ou contrariam a hipótese.')}</h1>
      </section>
      <section class="banner banner-astra" aria-labelledby="banner-title">
        <img src="${assetRoot}assets/covers/${featured.cover}" alt="" width="1672" height="941">
        <div class="banner-copy">
          <p class="banner-kicker">${t("Completed study", "Estudo concluído")}</p>
          <h2 id="banner-title" class="banner-title">${esc(featured.title)}</h2>
          <p class="banner-sub">${esc(featured.summary)}</p>
          <a class="btn btn-light" href="${root}research/${featured.slug}/">${t("Read the research", "Ler a pesquisa")} ${arrow}</a>
        </div>
      </section>
      <section class="home-numbers" aria-labelledby="numbers-title">
        <div class="numbers-head">
          <h2 id="numbers-title">${t("The study in numbers", "O estudo em números")}</h2>
          <p>${t("Results from December 19, 2026. Annotated word timing helped with individual GRID words. On 1,000 clips of one speaker, our motion-based word estimates performed worse than guessing by position alone.", "Resultados de 19 de dezembro de 2026. A duração anotada das palavras ajudou a acertar palavras isoladas do GRID. O vídeo mudo de um falante reservado não recuperou esses tempos, e quase todas as frases completas saíram erradas.")}</p>
        </div>
        ${statRow(featured)}
      </section>
      <section class="home-research" aria-labelledby="research-title">
        <div class="section-head"><h2 id="research-title">${t("Research", "Pesquisas")}</h2><a class="btn btn-ghost" href="${root}research/">${t("View all", "Ver todas")} ${arrow}</a></div>
        ${sorted.map((p) => `<article class="research-row">
          <a class="research-art" href="${root}research/${p.slug}/" tabindex="-1" aria-hidden="true"><img src="${assetRoot}assets/covers/${p.cover}" alt="" loading="lazy" width="1264" height="712"></a>
          <div class="research-copy">
            <p class="meta">${metaLine(p)}</p>
            <h3><a href="${root}research/${p.slug}/" lang="${p.lang ?? 'pt-BR'}">${esc(p.title)}</a></h3>
            <p class="research-summary" lang="${p.lang ?? 'pt-BR'}">${esc(p.summary)}</p>
            <dl class="announce-rows">
              <div><dt>${t("Status", "Estado")}</dt><dd lang="${p.lang ?? 'pt-BR'}">${esc(p.status)}</dd></div>
              <div><dt>${t("Topics", "Temas")}</dt><dd lang="${p.lang ?? 'pt-BR'}">${p.topics.slice(0, 3).map(esc).join(', ')}</dd></div>
            </dl>
            <div class="btn-row"><a class="btn btn-dark" href="${root}research/${p.slug}/">${t("Read the research", "Ler a pesquisa")} ${arrow}</a>${p.links[0] ? `<a class="btn btn-ghost" href="${p.links[0].href}">${esc(p.links[0].label)} ${external}</a>` : ''}</div>
          </div>
        </article>`).join('')}
      </section>
      <section class="home-projects" id="projects" aria-labelledby="projects-title">
        <div class="section-head"><h2 id="projects-title">${t("Open-source projects", "Projetos abertos")}</h2><a class="btn btn-ghost" href="${GITHUB}">GitHub ${external}</a></div>
        <div class="image-cards">${projects.map((p) => `
          <a class="image-card" href="${p.research ? `${root}research/${p.research}/` : p.href}">
            <span class="image-card-art art-${p.art}"><span class="art-name">${esc(p.name)}</span></span>
            <span class="image-card-meta"><span class="lang-chip">${esc(p.lang)}</span><span>${p.research ? t('Published research', 'Pesquisa publicada') : t('Open source', 'Código aberto')}</span></span>
            <span class="image-card-title">${esc(p.name)}</span>
            <span class="image-card-text">${esc(t(p.en, p.text))}</span>
          </a>`).join('')}
        </div>
      </section>
      <section class="home-about" id="about" aria-labelledby="about-title">
        <h2 id="about-title">${t("About Meridian", "Sobre o Meridian")}</h2>
        <div class="about-body">
          <p>${t("The name comes from the line used as a reference for measuring position. We use source evidence as a reference for checking what models say. Each project has an open repository with its code, data, and protocol. Here we publish what we did and what remains to be tested.", "O nome vem da linha que serve de referência para medir posição: a ideia é ter um ponto fixo para comparar o que os modelos dizem com o que as fontes sustentam. Cada projeto vive em um repositório aberto, com código, dados e protocolo. Aqui ficam os textos que explicam o que foi feito e o que ainda falta.")}</p>
        </div>
      </section>
    </main>`,
  });
}

// Índice de pesquisas
function researchIndex(lang) {
  const root = '../';
  const en = lang === 'en';
  const assetRoot = en ? root : '../../';
  const sorted = articles[lang];
  const t = (english, portuguese) => copy(lang, english, portuguese);
  const description = t('Meridian’s research on how AI systems find information, cite sources, and support their claims.',
      'Pesquisas do Meridian sobre como sistemas de IA buscam informação, citam fontes e sustentam o que afirmam.');
  return layout({
    title: t('Research — Meridian', 'Pesquisas — Meridian'),
    lang, path: 'research/',
    description,
    root,
    pageClass: 'page-index',
    share: { image: defaultShareImage, type: 'website' },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: t('Research — Meridian', 'Pesquisas — Meridian'),
      url: String(new URL('research/', siteUrl)),
      description,
      isPartOf: { '@type': 'WebSite', name: 'Meridian', url: String(siteUrl) },
    },
    body: `<main id="content">
      <section class="index-intro" aria-labelledby="index-title">
        <p class="index-label">${t('Research', 'Pesquisas')}</p>
        <div class="index-intro-copy">
          <h1 id="index-title">${t('How well do AI systems work in practice?', 'Como os sistemas de IA se saem na prática?')}</h1>
          <p class="index-note">${t(
            'Meridian is an independent AI research lab. We build open benchmarks to see how AI tools handle real tasks, from backing up search answers with sources to controlling a Mac by voice.',
            'Meridian é um laboratório independente de pesquisa em IA. Criamos benchmarks abertos para avaliar como ferramentas de IA lidam com tarefas reais, de sustentar respostas de busca com fontes a controlar um Mac por voz.',
          )}</p>
        </div>
      </section>
      <img class="index-art" src="${assetRoot}assets/research-terrain.webp" alt="" width="2172" height="724" fetchpriority="high">
      <section class="archive" aria-labelledby="archive-title">
        <div class="section-head"><h2 id="archive-title">${t('Latest research', 'Pesquisas recentes')}</h2></div>
        <div class="index-publications">
          ${sorted.map((p) => `<article class="index-publication" lang="${p.lang ?? 'pt-BR'}">
            <a class="card" href="${p.slug}/" aria-labelledby="publication-${p.slug}">
              <span class="card-cover"><img src="${assetRoot}assets/covers/${p.cover}" alt="" loading="lazy" width="1264" height="712"></span>
              <p class="meta"><span>${esc(p.kind)}</span><time datetime="${p.date}">${en ? englishDate(p.date) : shortDate(p.date)}</time>${editedHtml(p, en)}</p>
              <h3 class="card-title" id="publication-${p.slug}">${esc(p.title)} ${arrow}</h3>
              <p class="card-summary">${esc(p.summary)}</p>
            </a>
            <p class="index-byline">${t('By', 'Por')} ${esc(names(p))}</p>
          </article>`).join('')}
        </div>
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
function paperPage(p) {
  const root = '../../';
  const index = Object.fromEntries(p.sections.map((s, i) => [s.id, i]));
  const heroToc = (p.heroToc ?? p.sections.map((s) => s.id)).map((id) => p.sections[index[id]]);
  const en = p.lang === 'en';
  const assetRoot = en ? root : `${root}../`;
  const note = p.layout === 'note';
  const titleLines = (p.heroLines ?? [p.title]).map((l) => `<span class="line">${esc(l)}</span>`).join(' ');
  const stats = `<section class="paper-stats" aria-label="${en ? 'Key figures' : 'Números do estudo'}">${statRow(p)}</section>`;
  const charts = p.slug === 'lastro';
  const json = charts ? JSON.stringify(lastroCharts(p.lang)).replace(/</g, '\\u003c') : '';
  return layout({
    title: `${p.title} — Meridian`,
    description: p.summary,
    root,
    theme: note ? 'dark' : 'light',
    header: 'dark',
    lang: p.lang,
    path: `research/${p.slug}/`,
    pageClass: note ? 'page-paper page-note' : 'page-launch page-paper',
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
      url: String(new URL(`research/${p.slug}/`, siteUrl)),
      mainEntityOfPage: String(new URL(`research/${p.slug}/`, siteUrl)),
      author: p.authors.map((a) => ({ '@type': 'Person', name: a.name, url: a.github })),
      publisher: { '@type': 'ResearchOrganization', name: 'Meridian', url: String(siteUrl) },
      keywords: p.topics.join(', '),
    },
    scripts: charts ? `<script src="${assetRoot}assets/vendor/d3.min.js" defer></script>
  <script src="${assetRoot}assets/vendor/plot.umd.min.js" defer></script>
  <script src="${assetRoot}assets/charts.js" defer></script>` : '',
    body: `<main id="content">
      <article>
        ${note ? `<header class="note-header note-${esc(p.slug)}">
          <img class="note-cover" src="${assetRoot}assets/covers/${esc(p.cover)}" alt="" fetchpriority="high">
          <p class="eyebrow">${esc(p.kind)} · <time datetime="${p.date}">${en ? englishDate(p.date, 'long') : longDate(p.date)}</time>${p.updated ? ` · ${editedHtml(p, en)}` : ''}</p>
          <h1 class="note-title" id="article-title">${titleLines}</h1>
          ${p.headlineResult ? `<p class="note-result">${esc(p.headlineResult)}</p>` : ''}
          ${byline(p)}
          ${p.links[0] ? `<a class="btn btn-soft" href="${esc(p.links[0].href)}">${esc(p.links[0].label)} ${external}</a>` : ''}
        </header>` : `<header class="hero" aria-labelledby="article-title">
          <div class="horizon" aria-hidden="true"><img src="${assetRoot}assets/horizon.webp" alt="" width="2400" height="1300" fetchpriority="high"></div>
          <div class="stage">
            <p class="eyebrow">${en ? 'Research article' : 'Artigo de pesquisa'} · <time datetime="${p.date}">${en ? englishDate(p.date, 'long') : longDate(p.date)}</time>${p.updated ? ` · ${editedHtml(p, en)}` : ''}</p>
            <h1 class="name" id="article-title">${titleLines}</h1>
            <div class="hero-by">${byline(p)}<p class="hero-status">${esc(p.status)}</p></div>
            <nav class="contents" aria-label="${en ? 'Article highlights' : 'Destaques desta publicação'}">
              <ol class="toc">${heroToc.map(({ id, title }) => `
                <li><a href="#${id}"><span class="num" aria-hidden="true">[${index[id] + 1}]</span><span class="dots" aria-hidden="true"></span><span class="label">${esc(title)}</span></a></li>`).join('')}
              </ol>
            </nav>
          </div>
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
            ${note ? stats : ''}
            <p class="lede">${esc(p.lede)}</p>
            ${sectionsHtml(p)}
          </div>
          <aside class="r-aside">
            <dl class="r-meta">
              <div><dt>${en ? 'Author' : 'Autoria'}</dt><dd>${p.authors.map((a) => `<a href="#author">${esc(a.name)}</a>`).join('<br>')}</dd></div>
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
  for (const id of p.heroToc ?? []) if (!ids.includes(id)) throw new Error(`heroToc aponta para seção inexistente em ${p.slug}: ${id}`);
  if (!['paper', 'note'].includes(p.layout)) throw new Error(`layout desconhecido em ${p.slug}: ${p.layout}`);
  if (!p.authors?.length) throw new Error(`publicação sem autoria: ${p.slug}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('./assets/', import.meta.url), new URL('./assets/', output), { recursive: true });
await cp(new URL(`./data/${benchmarkFile}`, import.meta.url), new URL(`assets/${benchmarkFile}`, output));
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
    ...articles.en.map((p) => ({
      loc: String(new URL(`research/${p.slug}/`, siteUrl)),
      lastmod: day(p.updated ?? p.date),
    })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${esc(u.loc)}</loc>
    <lastmod>${esc(u.lastmod)}</lastmod>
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
  <main id="content" class="home">
    <section class="home-intro">
      <h1 class="home-lead"><b>This page is not on Meridian.</b> The address may have moved, or the link may be incomplete.</h1>
      <p><a class="btn btn-dark" href="/">Back to Meridian</a></p>
    </section>
  </main>
  ${analytics}
</body>
</html>`;
}

await writePage('', homepage('en'));
await redirect('pt-br/', 'index.html');
await writePage('research/', researchIndex('en'));
for (const p of articles.en) {
  await writePage(`research/${p.slug}/`, paperPage(p));
}
for (const oldRoot of ['pesquisas/', 'pt-br/pesquisas/']) {
  await redirect(oldRoot, 'research/');
  for (const p of articles.en) {
    await redirect(`${oldRoot}${p.slug}/`, `research/${p.slug}/`);
  }
}
await writeFile(new URL('robots.txt', output), `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', siteUrl)}\n`);
await writeFile(new URL('sitemap.xml', output), sitemapXml());
await writeFile(new URL('CNAME', output), 'meridianpapers.com\n');
await writeFile(new URL('404.html', output), notFoundPage());
console.log(`Meridian: ${articles.en.length} publications in English, ${projects.length} projects in dist/`);
