// Blocos reutilizáveis para o HTML das publicações. Cada função devolve uma string de HTML.
// Figuras são numeradas automaticamente na ordem em que aparecem (FIGURA 1, FIGURA 2...).

export const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

/** Figura com moldura, rótulo numerado e legenda. `body` é HTML (imagem, SVG, tabela). */
export function figure({ body, caption, title, wide = true }) {
  return `<figure class="fig${wide ? ' wide' : ''}">
  <div class="fig-frame">${title ? `<p class="fig-title">${esc(title)}</p>` : ''}<div class="fig-card">${body}</div></div>
  ${caption ? `<figcaption><span>${caption}</span></figcaption>` : ''}
</figure>`;
}

/** Tabela simples. `focus` é o índice da coluna destacada. Células aceitam HTML. */
export function table({ head, rows, focus = -1, numeric = [] }) {
  const cls = (i) => [numeric.includes(i) && 'num', i === focus && 'is-focus'].filter(Boolean).join(' ');
  return `<table>
  <thead><tr>${head.map((h, i) => `<th class="${cls(i)}">${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((row) => `<tr>${row.map((c, i) => `<td class="${cls(i)}">${c}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`;
}

/** Box bege para tabelas de resumo, protocolos ou prompts. */
export const panel = (html, { wide = false, narrowFirst = false } = {}) => `<div class="panel${wide ? ' wide' : ''}${narrowFirst ? ' panel-keys' : ''}">${html}</div>`;

/** Citação em destaque com barra lateral, como prompts e trechos de resposta. */
export const quote = (html) => `<blockquote class="pull">${html}</blockquote>`;

/**
 * Gráfico interativo desenhado por assets/charts.js (Observable Plot).
 * `id` escolhe o desenho e os dados em chartData; `table` é a mesma informação em tabela,
 * sempre presente no HTML, recolhida em "Ver os dados em tabela" (e visível sem JavaScript).
 */
export function chart({ id, title, caption, table: data, lang = 'pt-BR' }) {
  const body = `<div class="plot" data-chart="${esc(id)}" role="img" aria-label="${esc(title)}"></div>
  <details class="data-view"><summary>${lang === 'en' ? 'View data table' : 'Ver os dados em tabela'}</summary>${data}</details>`;
  return figure({ title, body, caption });
}
