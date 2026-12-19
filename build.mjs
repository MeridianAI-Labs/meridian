import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import publications, { AUTHOR, chartData } from './publications.mjs';
import { esc } from './components.mjs';

const output = new URL('./dist/', import.meta.url);
const GITHUB = AUTHOR.github;

// Projetos abertos mostrados no portfólio da página inicial
const projects = [
  { name: 'Lastro', lang: 'Python', art: 'lastro', href: `${GITHUB}/Lastro`, text: 'Benchmark aberto de fidelidade de citações em buscadores com IA, em inglês, espanhol e português.', research: 'lastro' },
  { name: 'Conduit', lang: 'Go', art: 'conduit', href: `${GITHUB}/Conduit`, text: 'Gateway resiliente para LLMs, com pipeline de RAG e um terminal para vários modelos.' },
  { name: 'Proxima', lang: 'Rust', art: 'proxima', href: `${GITHUB}/Proxima`, text: 'Banco de dados vetorial com busca por vizinhos aproximados e benchmarks reproduzíveis.' },
  { name: 'Bedrock', lang: 'Rust', art: 'bedrock', href: `${GITHUB}/Bedrock`, text: 'Motor de armazenamento chave-valor durável a falhas e concorrente.' },
];

const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto',
  'setembro', 'outubro', 'novembro', 'dezembro'];
const parse = (iso) => iso.split('-').map(Number);
const longDate = (iso) => { const [y, m, d] = parse(iso); return `${d} de ${months[m - 1]} de ${y}`; };
const shortDate = (iso) => { const [y, m, d] = parse(iso); return `${d} ${months[m - 1].slice(0, 3)} ${y}`; };
const sorted = [...publications].sort((a, b) => b.date.localeCompare(a.date));
const names = (p) => p.authors.map((a) => a.name).join(', ');
const pad = (i) => String(i + 1).padStart(2, '0');

// Ícones
const mark = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="16" cy="16" r="13.5"/><path d="M16 2.5a6 13.5 0 0 1 0 27"/><path d="M2.5 16h27"/></g></svg>`;
const arrow = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const external = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const chevron = '<svg class="i chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

function layout({ title, description, root, body, theme = 'light', header = theme, pageClass = '', scripts = '' }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${esc(AUTHOR.name)}">
  <meta name="theme-color" content="${header === 'dark' ? '#0f0f0e' : '#faf9f5'}">
  <link rel="icon" href="${root}assets/mark.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400&family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${root}assets/site.css">
  <script src="${root}assets/site.js" defer></script>
  ${scripts}
</head>
<body class="theme-${theme} ${pageClass}" data-header="${header}">
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header">
    <nav class="pills" aria-label="Seções">
      <a class="pill" href="${root}pesquisas/">Pesquisas</a>
      <a class="pill" href="${root}#projetos">Projetos</a>
      <a class="pill" href="${root}#sobre">Sobre</a>
    </nav>
    <a class="wordmark" href="${root}" aria-label="Meridian, página inicial">${mark}<span>MERIDIAN</span></a>
    <nav class="pills pills-end" aria-label="Links externos">
      <a class="pill pill-mobile" href="${root}pesquisas/">Pesquisas</a>
      <a class="pill" href="${GITHUB}">GitHub ${external}</a>
    </nav>
  </header>
  ${body}
  ${footer(root)}
</body>
</html>`;
}

function footer(root) {
  const group = (label, links) => `<details class="foot-group"><summary>${label}${chevron}</summary><ul>${links.map(([href, text]) => `<li><a href="${href}">${esc(text)}</a></li>`).join('')}</ul></details>`;
  return `<footer class="site-footer">
    <div class="foot-grid">
      <a class="wordmark" href="${root}">${mark}<span>MERIDIAN</span></a>
      <div class="foot-groups">
        ${group('Pesquisas', sorted.map((p) => [`${root}pesquisas/${p.slug}/`, p.title]))}
        ${group('Projetos', projects.map((p) => [p.href, `${p.name} · ${p.lang}`]))}
        ${group('Meridian', [[`${root}#sobre`, 'Sobre e fundador'], [GITHUB, 'GitHub']])}
      </div>
    </div>
    <div class="foot-grid foot-bottom">
      <p class="foot-copy">© 2026 Meridian · ${esc(AUTHOR.name)}</p>
      <div class="foot-mission">
        <p class="foot-label">Propósito</p>
        <p>Pesquisa independente e aberta sobre como sistemas de IA buscam, citam e afirmam. Textos sob CC BY 4.0, código sob MIT.</p>
      </div>
      <div class="foot-links">
        <p class="foot-label">Contribuir</p>
        <p><a href="${GITHUB}/Lastro/issues">Issues do Lastro ${external}</a></p>
      </div>
    </div>
  </footer>`;
}

const metaLine = (p) => `<span class="tag" aria-hidden="true">···</span><span>${esc(p.kind)}</span><time datetime="${p.date}">${shortDate(p.date)}</time>`;
const statRow = (p) => `<dl class="stats">${p.stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}</dl>`;
const byline = (p) => `<p class="byline">Por ${p.authors.map((a) => `<a href="#autoria">${esc(a.name)}</a>`).join(', ')}</p>`;

// Página inicial: laboratório, pesquisa em destaque, projetos e fundador
function homepage() {
  const root = './';
  const [featured] = sorted;
  return layout({
    title: 'Meridian — Pesquisa independente em IA',
    description: `Meridian é um laboratório independente de pesquisa em IA fundado por ${AUTHOR.name}. Métodos, dados e resultados abertos, a começar pelo benchmark Lastro.`,
    root,
    pageClass: 'page-home',
    body: `<main id="conteudo" class="home">
      <section class="home-intro">
        <h1 class="home-lead"><b>Meridian é um laboratório independente de pesquisa em IA.</b> Estudamos o que sistemas de IA afirmam e de onde tiram isso, e publicamos métodos, dados e resultados, inclusive quando são pequenos ou contrariam a hipótese.</h1>
        <p class="founder-line">Fundado por <a href="#sobre">${esc(AUTHOR.name)}</a></p>
      </section>
      <section class="banner" aria-labelledby="banner-title">
        <img src="${root}assets/horizon.webp" alt="" width="2400" height="1300">
        <div class="banner-copy">
          <p class="banner-kicker">Pesquisa em andamento</p>
          <h2 id="banner-title" class="banner-title">${esc(featured.title.split(':')[0])}</h2>
          <p class="banner-sub">${esc(featured.summary)}</p>
          <a class="btn btn-light" href="${root}pesquisas/${featured.slug}/">Ler a pesquisa ${arrow}</a>
        </div>
      </section>
      <section class="home-numbers" aria-labelledby="numbers-title">
        <div class="numbers-head">
          <h2 id="numbers-title">Lastro em números</h2>
          <p>Resultados exploratórios de 18 de dezembro de 2026, com o gpt-6-luna e busca na web. O estudo confirmatório está em preparação.</p>
        </div>
        ${statRow(featured)}
      </section>
      <section class="home-research" aria-labelledby="research-title">
        <div class="section-head"><h2 id="research-title">Pesquisas</h2><a class="btn btn-ghost" href="${root}pesquisas/">Ver todas ${arrow}</a></div>
        ${sorted.map((p) => `<article class="research-row">
          <a class="research-art" href="${root}pesquisas/${p.slug}/" tabindex="-1" aria-hidden="true"><img src="${root}assets/covers/${p.cover}" alt="" loading="lazy" width="1264" height="712"></a>
          <div class="research-copy">
            <p class="meta">${metaLine(p)}</p>
            <h3><a href="${root}pesquisas/${p.slug}/">${esc(p.title)}</a></h3>
            <p class="research-summary">${esc(p.summary)}</p>
            <dl class="announce-rows">
              <div><dt>Autoria</dt><dd>${esc(names(p))}</dd></div>
              <div><dt>Estado</dt><dd>${esc(p.status)}</dd></div>
              <div><dt>Temas</dt><dd>${p.topics.slice(0, 3).map(esc).join(', ')}</dd></div>
            </dl>
            <div class="btn-row"><a class="btn btn-dark" href="${root}pesquisas/${p.slug}/">Ler a pesquisa ${arrow}</a>${p.links[0] ? `<a class="btn btn-ghost" href="${p.links[0].href}">${esc(p.links[0].label)} ${external}</a>` : ''}</div>
          </div>
        </article>`).join('')}
      </section>
      <section class="home-projects" id="projetos" aria-labelledby="projects-title">
        <div class="section-head"><h2 id="projects-title">Projetos abertos</h2><a class="btn btn-ghost" href="${GITHUB}">GitHub ${external}</a></div>
        <div class="image-cards">${projects.map((p) => `
          <a class="image-card" href="${p.research ? `${root}pesquisas/${p.research}/` : p.href}">
            <span class="image-card-art art-${p.art}"><span class="art-name">${esc(p.name)}</span></span>
            <span class="image-card-meta"><span class="lang-chip">${esc(p.lang)}</span><span>${p.research ? 'Pesquisa publicada' : 'Código aberto'}</span></span>
            <span class="image-card-title">${esc(p.name)}</span>
            <span class="image-card-text">${esc(p.text)}</span>
          </a>`).join('')}
        </div>
      </section>
      <section class="home-about" id="sobre" aria-labelledby="about-title">
        <h2 id="about-title">Sobre o Meridian</h2>
        <div class="about-body">
          <p>O nome vem da linha que serve de referência para medir posição: a ideia é ter um ponto fixo para comparar o que os modelos dizem com o que as fontes sustentam. Cada projeto vive em um repositório aberto, com código, dados e protocolo. Aqui ficam os textos que explicam o que foi feito e o que ainda falta.</p>
          <div class="author-card">
            <div class="author-mono" aria-hidden="true">MR</div>
            <div class="author-body">
              <p class="author-kicker">Fundador e pesquisador</p>
              <p class="author-name">${esc(AUTHOR.name)}</p>
              <p class="author-role">${esc(AUTHOR.role)}</p>
              <p>Engenheiro de software full-stack que estuda sistemas construindo-os do zero, de motores de armazenamento e busca vetorial em Rust à avaliação de buscadores com IA. Concebeu, construiu e escreveu o Lastro, do benchmark à análise.</p>
              <p class="author-links"><a href="${GITHUB}">GitHub</a><a href="${root}pesquisas/lastro/#autoria">Créditos do Lastro</a></p>
            </div>
          </div>
        </div>
      </section>
    </main>`,
  });
}

// Índice de pesquisas
function researchIndex() {
  const root = '../';
  const [lead] = sorted;
  return layout({
    title: 'Pesquisas — Meridian',
    description: 'Pesquisas do Meridian sobre como sistemas de IA buscam informação, citam fontes e sustentam o que afirmam.',
    root,
    pageClass: 'page-index',
    body: `<main id="conteudo">
      <section class="index-intro">
        <h1>Pesquisas sobre como sistemas de IA buscam informação, citam fontes e sustentam o que afirmam.</h1>
        <p class="index-note">Cada pesquisa traz método, dados e código abertos. Novas pesquisas entram aqui à medida que ficam prontas para leitura.</p>
      </section>
      <section class="feature-split" aria-label="Destaque">
        <div class="feature-copy">
          <p class="meta">${metaLine(lead)}</p>
          <h2><a href="${lead.slug}/">${esc(lead.title)}</a></h2>
          <p>${esc(lead.summary)}</p>
          <p class="feature-by">Por ${esc(names(lead))}</p>
          <a class="btn btn-dark-soft" href="${lead.slug}/">Ler ${arrow}</a>
        </div>
        <a class="feature-art" href="${lead.slug}/" tabindex="-1" aria-hidden="true"><img src="${root}assets/covers/${lead.cover}" alt=""></a>
      </section>
      <section class="archive" aria-labelledby="archive-count">
        <div class="archive-bar"><p class="count" id="archive-count"><span>${publications.length}</span> ${publications.length === 1 ? 'publicação' : 'publicações'}</p></div>
        <table class="list-table">
          <thead><tr><th>Título</th><th>Descrição</th><th>Tipo</th><th>Data</th></tr></thead>
          <tbody>${sorted.map((p) => `<tr><td><a href="${p.slug}/">${esc(p.title)}</a></td><td><span class="clip">${esc(p.summary)}</span></td><td>${esc(p.kind)}</td><td><time datetime="${p.date}">${shortDate(p.date)}</time></td></tr>`).join('')}</tbody>
        </table>
      </section>
    </main>`,
  });
}

const sectionsHtml = (p) => p.sections.map(({ id, title, html }) => `
  <section class="post-section" id="${id}" data-title="${esc(title)}">
    <h2>${esc(title)}</h2>
    ${html.trim()}
  </section>`).join('');

// Modelo 'paper': abertura escura, números de destaque e leitura em três colunas
function paperPage(p) {
  const root = '../../';
  const index = Object.fromEntries(p.sections.map((s, i) => [s.id, i]));
  const heroToc = (p.heroToc ?? p.sections.map((s) => s.id)).map((id) => p.sections[index[id]]);
  const json = JSON.stringify(chartData).replace(/</g, '\\u003c');
  return layout({
    title: `${p.title} — Meridian`,
    description: p.summary,
    root,
    header: 'dark',
    pageClass: 'page-launch page-paper',
    scripts: `<script src="${root}assets/vendor/d3.min.js" defer></script>
  <script src="${root}assets/vendor/plot.umd.min.js" defer></script>
  <script src="${root}assets/charts.js" defer></script>`,
    body: `<main id="conteudo">
      <article>
        <header class="hero" aria-labelledby="article-title">
          <div class="horizon" aria-hidden="true"><img src="${root}assets/horizon.webp" alt="" width="2400" height="1300" fetchpriority="high"></div>
          <div class="stage">
            <p class="eyebrow">Artigo de pesquisa · <time datetime="${p.date}">${longDate(p.date)}</time></p>
            <h1 class="name" id="article-title">${(p.heroLines ?? [p.title]).map((l) => `<span class="line">${esc(l)}</span>`).join(' ')}</h1>
            <div class="hero-by">${byline(p)}<p class="hero-status">${esc(p.status)}</p></div>
            <nav class="contents" aria-label="Destaques desta publicação">
              <ol class="toc">${heroToc.map(({ id, title }) => `
                <li><a href="#${id}"><span class="num" aria-hidden="true">[${index[id] + 1}]</span><span class="dots" aria-hidden="true"></span><span class="label">${esc(title)}</span></a></li>`).join('')}
              </ol>
            </nav>
          </div>
        </header>
        <section class="paper-stats" aria-label="Números do estudo">${statRow(p)}</section>
        <nav class="secbar" aria-label="Seção atual">
          <details class="secbar-inner">
            <summary><span class="secbar-num">01</span><span class="secbar-title">${esc(p.sections[0].title)}</span>${chevron}</summary>
            <ol>${p.sections.map(({ id, title }, i) => `<li><a href="#${id}"><span>${pad(i)}</span>${esc(title)}</a></li>`).join('')}</ol>
          </details>
        </nav>
        <div class="r-grid">
          <nav class="r-toc" aria-label="Nesta publicação">
            <ol>${p.sections.map(({ id, title }, i) => `<li><a href="#${id}"><span class="n">${pad(i)}</span><span>${esc(title)}</span></a></li>`).join('')}</ol>
          </nav>
          <div class="r-main post">
            <p class="lede">${esc(p.lede)}</p>
            ${sectionsHtml(p)}
          </div>
          <aside class="r-aside">
            <dl class="r-meta">
              <div><dt>Autoria</dt><dd>${p.authors.map((a) => `<a href="#autoria">${esc(a.name)}</a>`).join('<br>')}</dd></div>
              <div><dt>Publicado</dt><dd><time datetime="${p.date}">${shortDate(p.date)}</time></dd></div>
              <div><dt>Estado</dt><dd>${esc(p.status)}</dd></div>
              <div><dt>Tipo</dt><dd>${esc(p.kind)}</dd></div>
              <div><dt>Temas</dt><dd><ul>${p.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></dd></div>
            </dl>
            <div class="r-links">${p.links.map((l, i) => `<a class="btn ${i ? 'btn-ghost' : 'btn-dark'} btn-sm" href="${l.href}">${esc(l.label)} ${external}</a>`).join('')}</div>
            <div class="r-related">
              <p class="r-related-title">Como citar</p>
              <p class="r-related-text">${esc(names(p))} (2026). A referência completa e o BibTeX estão na seção de autoria.</p>
              <a class="btn btn-soft btn-sm" href="#autoria">Citar esta pesquisa ${arrow}</a>
            </div>
          </aside>
        </div>
      </article>
      <script type="application/json" id="chart-data">${json}</script>
    </main>`,
  });
}

// Validação
const slugs = new Set();
for (const p of publications) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug)) throw new Error(`slug inválido ou repetido: ${p.slug}`);
  slugs.add(p.slug);
  const ids = p.sections.map((s) => s.id);
  if (new Set(ids).size !== ids.length) throw new Error(`IDs de seção repetidos em ${p.slug}`);
  for (const id of p.heroToc ?? []) if (!ids.includes(id)) throw new Error(`heroToc aponta para seção inexistente em ${p.slug}: ${id}`);
  if (p.layout !== 'paper') throw new Error(`layout desconhecido em ${p.slug}: ${p.layout}`);
  if (!p.authors?.length) throw new Error(`publicação sem autoria: ${p.slug}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(new URL('pesquisas/', output), { recursive: true });
await cp(new URL('./assets/', import.meta.url), new URL('./assets/', output), { recursive: true });
await writeFile(new URL('index.html', output), homepage());
await writeFile(new URL('pesquisas/index.html', output), researchIndex());
for (const p of publications) {
  const directory = new URL(`pesquisas/${p.slug}/`, output);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), paperPage(p));
}
console.log(`Meridian: ${publications.length} ${publications.length === 1 ? 'publicação' : 'publicações'}, ${projects.length} projetos em dist/`);
