import { readFileSync } from 'node:fs';
import { esc } from '../../components.mjs';

import { profilePath } from '../../editorial.mjs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8').trim();
const { Observed, ...curves } = JSON.parse(read('chart.json'));
const labels = ['Median', 'Linear', 'Falling failure rate', 'Logistic', 'Gompertz'];
const path = (values, start) => values.map((v, i) => `${i ? 'L' : 'M'}${i + start} ${100 - v}`).join(' ');

function forecast() {
  const choices = Object.values(curves).map((values, i) => {
    const month = values.findIndex(p => p >= 80);
    const date = new Date(Date.UTC(2026, 11 + month)).toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
    return `<div class="call-curve">
      <div class="call-result"><span>First month at 80%</span><b>${date}</b></div>
      <div class="call-plot">
        <svg viewBox="0 0 37 100" preserveAspectRatio="none" role="img" aria-label="${labels[i]}. The best score rose from 2.5% to 52.92%. Projected December 2027 score ${values[12]}%.">
          <path d="M0 20H37" stroke="currentColor" stroke-dasharray="2 5"/>
          <path d="${path(Observed, 0)}" stroke="currentColor"/>
          <path d="${path(values, 14)}" stroke="var(--red)" stroke-dasharray="6 5"/>
        </svg>
        <span>80%</span><span>52.92%</span>
      </div>
      <div class="call-axis"><span>Oct 2025</span><span>Dec 2026</span><span>Nov 2028</span></div>
    </div>`;
  });
  return `<figure class="call-chart" id="curves">
    <h2>When will AI clear four briefs in five?</h2>
    <fieldset><legend>Compare forecasts for the Remote Labor Index</legend>
    ${labels.map((label,i) => `<label><input type="radio" name="curve" ${i ? '' : 'checked'}>${label}</label>`).join('')}
    ${choices.join('')}</fieldset>
    <figcaption>Best score recorded to date in ivory. The dashed red line projects that score forward. Each curve uses the same 15 months of observations. The median combines all four. <a href="METHOD.md">Method</a> · <a href="rli.csv" download>Source data</a></figcaption>
  </figure>`;
}

const bias = `<figure class="call-chart call-bias">
  <img src="data:image/svg+xml,${encodeURIComponent(read('bias.svg'))}" width="390" height="576"
    alt="From March through June 2026, six-month forecasts fell below the actual record by 13.82, 16.65, 34.94 and 46.93 percentage points respectively.">
  <figcaption>Each dashed line starts with the record known that month and projects the median of four curves six months ahead.</figcaption>
</figure>`;
const inline = text => esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^)]+|METHOD.md|rli.csv|forecast.py|metaculus-5121-2026-12-29.png)\)/g, '<a href="$2">$1</a>');
const paragraphs = text => text.split('\n\n').map(t => `<p>${inline(t)}</p>${t.startsWith("**We kept underestimating the pace.") ? bias : ""}`).join('');
const ids = ['vacancy', 'client', 'risks', 'limits', 'investment', 'agi', 'forecast', 'protocol', 'open-questions', 'pilot'];

const telephone = `<svg class="call-phone" aria-hidden="true" viewBox="-24 0 248 148" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <g class="call-waves" stroke="var(--red)" stroke-width="3">
    <path d="M23 33Q10 45 13 61M177 33Q190 45 187 61"/>
    <path d="M15 24Q-3 41 1 65M185 24Q203 41 199 65"/>
  </g>
  <g class="call-base">
  <path d="M59 54v15l-20 43v10h122v-10l-20-43V54h-9v12H68V54Z" fill="currentColor"/>
  <path d="M39 115h122M67 71h66" stroke="black"/>
  <circle cx="100" cy="93" r="20" fill="black"/>
  <circle cx="100" cy="93" r="8"/>
  ${Array.from({length:10},(_,i)=>`<circle transform="rotate(${i*32} 100 93)" cx="100" cy="79" r="2.6" fill="currentColor" stroke="none"/>`).join('')}
  </g>
  <g class="call-handset">
    <path d="M31 52C32 30 57 26 100 26S168 30 169 52L170 61L137 66L134 55Q133 46 123 46H77Q67 46 66 55L63 66L30 61Z" fill="currentColor"/>
    <path d="M30 55l35 5m70 0 35-5" stroke="black"/>
  </g>
</svg>`;

export default function call(author) {
  const [lead, ...parts] = read('README.md').split('\n## ');
  const [heading, deck, credit, ...intro] = lead.split('\n\n');
  const title = heading.slice(2), summary = deck.slice(1,-1);
  const sections = parts.map((part,i) => {
    const [name,...copy] = part.split('\n\n');
    return { id: ids[i], title: name, html: paragraphs(copy.join('\n\n')) };
  });
  const body = `<main id="content"><article class="call">
    <header class="call-hero">
      <img src="../../assets/covers/the-client-calls-back.png" width="1672" height="941" alt="A telephone receiver made from layers of spreadsheets hangs from a red cord. Three sheets slip away." fetchpriority="high">
      <div>
        <h1>The client<br>calls back<span>.</span></h1>
        <p class="call-deck">${esc(summary)}</p>
        <a class="call-read" href="#opening">Read the forecast <span>↓</span></a>
      </div>
    </header>
    <div class="call-years" id="opening">
      <a href="#curves"><b>52.92%</b>Observed · Dec 2026 <span>↘</span></a>
      <a href="#curves"><b>80%</b>Forecast · Oct 2027 <span>↘</span></a>
    </div>
    <div class="call-reader">
    <nav class="r-toc" aria-label="On this page"><ol>
      ${[{id:'curves',title:'The forecast curves'}, ...sections, {id:'author',title:'Author'}].map(({id,title}) =>
        `<li><a href="#${id}"><span>${esc(title)}</span></a></li>`).join('')}
    </ol></nav>
    <div class="call-copy">
      ${paragraphs(intro.join('\n\n'))}
      ${forecast()}
      ${sections.map(({id,title,html}) => `<section id="${id}"><h2>${esc(title)}</h2>${html}</section>`).join('')}
      <p><a href="pilot/RESULTS.md">Pilot results</a> · <a href="pilot/PROTOCOL.md">Protocol</a> · <a href="pilot/sessions.csv" download>90 sessions (CSV)</a></p>
      <aside id="author">
        <p>By <a href="../../${profilePath}">${esc(author.name)}</a></p>
        ${inline(credit).replace('\n','<br>')}
      </aside>
      ${telephone}
    </div>
    </div>
  </article></main>`;
  return { slug: 'the-client-calls-back', title, summary, lang: 'en', date: '2026-12-29',
    authors: [author],
    topics: ['AGI', 'Work', 'Automation'], cover: 'the-client-calls-back.png', layout: 'note',
    page: 'call', kind: 'Forecast', status: 'Open forecast', sections, body };
}
