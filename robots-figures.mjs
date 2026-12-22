// Drawings for A Mind at the Border. One idea runs through all of them:
// a line is a path something can take, and red marks where it matters.
import { esc } from './components.mjs';

const f = (n) => +n.toFixed(1);

/* ---------- 1. The border ---------- */

// Rules read on December 21, 2026. `shut` marks the two closed doors the article is about.
const doors = [
  ['Leaving China', 'from December 29, 2026',
    { mark: 'open', state: 'Two legs may go', why: 'Four-legged robots need a licence if they meet any of seven thresholds, such as weighing 80 kg.' },
    { mark: 'shut', state: 'Needs a licence', why: 'Covers the listed software and technology for legged robots of every kind.' }],
  ['Entering the US', 'since July 28, 2026',
    { mark: 'shut', state: 'New models barred', why: 'Applies to robots made abroad, whoever makes them, unless they get an exemption.' },
    { mark: 'open', state: 'No rule found', why: 'We found nothing that singles out a robot’s software.' }],
  ['Entering the EU', 'from January 20, 2027',
    { mark: 'open', state: 'May enter', why: 'It has to meet new safety rules. We found no bar based on origin.' },
    { mark: 'open', state: 'May enter', why: 'Checks are stricter for self-learning software that handles safety.' }],
];

export function border() {
  const cell = (c, part) => `<td class="is-${c.mark}"><span class="part">${part}</span><i aria-hidden="true"></i><b>${c.state}</b><p>${c.why}</p></td>`;
  return `<table class="doors"><thead><tr><td></td><th scope="col">The body<small>the machine itself</small></th><th scope="col">The mind<small>the software that trains and runs it</small></th></tr></thead>
    <tbody>${doors.map(([name, when, body, mind]) => `<tr><th scope="row">${name}<small>${when}</small></th>${cell(body, 'Body')}${cell(mind, 'Mind')}</tr>`).join('')}</tbody></table>`;
}

/* ---------- 2. Who shares a mind ---------- */

const own = ['Unitree', 'UBTech', 'AgiBot', 'Tesla Optimus', 'Figure', '1X'];
const both = ['Neura Robotics', 'Agility Robotics'];
const shared = [['Doosan Robotics', 'N'], ['KUKA', 'N'], ['ABB Robotics', 'N'], ['Yaskawa', 'N'], ['Fanuc', 'NG'], ['Boston Dynamics', 'G'], ['Apptronik', 'G']];
const silent = ['Estun', 'Rainbow Robotics'];

function mindMap(W) {
  const small = W < 500, row = small ? 28 : 30, nameX = 0, start = nameX + (small ? 128 : 150);
  const ownX = start + (small ? 62 : 200), hubX = W - (small ? 26 : 184), size = small ? 14 : 15;
  let y = 14, out = '';
  const spots = {};
  const name = (n) => { spots[n] = y; out += `<text x="${nameX}" y="${y + 5}" font-size="${size}">${n}</text>`; };
  for (const n of [...own, ...both]) {
    name(n);
    out += `<path class="thread" d="M${start} ${y}H${ownX}"/><circle class="sun" cx="${ownX}" cy="${y}" r="6"/>`;
    y += row;
  }
  y += row * .7;
  for (const [n] of shared) { name(n); y += row; }
  y += row * .7;
  for (const n of silent) { name(n); out += `<path class="thread is-open" d="M${start} ${y}H${ownX - 6}"/><circle class="ring" cx="${ownX}" cy="${y}" r="6"/>`; y += row; }
  const hubs = { N: { y: (spots['Doosan Robotics'] + spots.Yaskawa) / 2, r: small ? 22 : 34, label: 'NVIDIA' }, G: { y: spots['Boston Dynamics'] + row * .5, r: small ? 13 : 20, label: 'Google DeepMind' } };
  const curve = (n, h, from = start) => { const b = hubs[h], m = (from + hubX) / 2; out += `<path class="thread" d="M${from} ${spots[n]}C${m} ${spots[n]} ${m} ${f(b.y)} ${hubX} ${f(b.y)}"/>`; };
  for (const [n, hs] of shared) for (const h of hs) curve(n, h);
  for (const n of both) curve(n, 'N', ownX + 6);
  for (const h of Object.values(hubs)) {
    out += `<circle class="sun" cx="${hubX}" cy="${f(h.y)}" r="${h.r}"/>`;
    out += small ? `<text class="hub" x="${W}" y="${f(h.y + h.r + 18)}" text-anchor="end" font-size="13">${h.label}</text>`
      : `<text class="hub" x="${hubX + h.r + 14}" y="${f(h.y + 5)}" font-size="16">${h.label}</text>`;
  }
  out += `<text class="note" x="${ownX + 18}" y="${spots.Unitree + 5}" font-size="${size - 1}">${small ? 'its own' : 'a mind of its own'}</text>`;
  out += `<text class="note" x="${ownX + 18}" y="${spots.Estun + 5}" font-size="${size - 1}">not disclosed</text>`;
  return `<svg class="minds ${small ? 'minds-small' : 'minds-large'}" viewBox="0 0 ${W} ${f(y - 8)}" aria-hidden="true">${out}</svg>`;
}
export const minds = () => `<div role="img" aria-label="Eight companies build their own models. Nine draw on NVIDIA, Google DeepMind or both, including two that also build their own. Two disclose nothing.">${mindMap(780)}${mindMap(330)}</div>`;

/* ---------- 3. Is the money arriving? ---------- */

export function revenue(companies) {
  const rows = companies.map((c) => ({ ...c, pct: Number(c.change.replace('−', '-').replace(/[+%]/g, '')) }))
    .filter((c) => Number.isFinite(c.pct)).sort((a, b) => b.pct - a.pct);
  const min = -30, span = 475 - min, zero = -min / span * 100;
  return `<ol class="growth">${rows.map((c) => `<li><span class="who"><a href="${esc(c.source)}">${esc(c.name)}</a></span>
    <span class="bar"><i style="left:${f(c.pct < 0 ? zero + c.pct / span * 100 : zero)}%;width:${f(Math.abs(c.pct) / span * 100)}%"></i></span>
    <b>${esc(c.change)}</b><small>${esc(c.now)}</small></li>`).join('')}</ol>`;
}

export const ledger = (companies) => `<details class="data-view"><summary>See all twenty companies</summary><div class="ledger">${companies.map((c) => `<div>
  <h4><a href="${esc(c.source)}">${esc(c.name)}</a><small>${esc(c.place)}</small></h4>
  <dl><div><dt>AI</dt><dd>${esc(c.ai)}</dd></div><div><dt>Revenue</dt><dd>${esc(c.now)}${c.before && c.before !== 'Not found' ? `, from ${esc(c.before)}` : ''}${c.basis ? `<small>${esc(c.basis)}</small>` : ''}</dd></div><div><dt>Robots</dt><dd>${esc(c.made)}</dd></div></dl></div>`).join('')}</div></details>`;

/* ---------- 4. Three forecasts ---------- */

export function outlook(rows) {
  const x = (k) => f(k / 1300 * 100);
  const say = (k) => (k >= 1000 ? `${k / 1000} million` : `${k},000`);
  return `<div class="outlook">${rows.map(([name, now, before, note, url]) => `<div class="outlook-row">
    <p><a href="${esc(url)}">${name}</a><small>${note}</small></p>
    <div class="track" title="${name}: ${say(before)} before, ${say(now)} now"><u style="left:${x(before)}%"></u><i style="left:${x(before)}%;width:${f(x(now) - x(before))}%"></i><b style="left:${x(now)}%"><span>${say(now)}</span></b></div></div>`).join('')}
    <div class="outlook-row outlook-ref"><p>Industrial robots<small>Installations the IFR expects in 2029</small></p><div class="track"><b style="left:${x(806)}%"><span>806,000</span></b></div></div>
  </div>`;
}
