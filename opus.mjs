import { readFileSync } from 'node:fs';
import { figure, table } from './components.mjs';

// The source file uses plain fields without embedded commas. Store tenths of a point.
const lines = readFileSync(new URL('./assets/opus/scores.csv', import.meta.url), 'utf8').trim().split(/\r?\n/);
const rows = lines.slice(1).map(line => {
  const [source, name, ...values] = line.split(',');
  const [old, prior, opus, fable, astra] = values.map(v => v ? Math.round(Number(v) * 10) : null);
  return { source, name, old, prior, opus, fable, astra };
});
const history = rows.filter(r => r.old !== null);
const forecast = rows.filter(r => r.fable !== null && r.astra === null);
const comparison = rows.filter(r => r.astra !== null);
const score = n => (Math.round(n) / 10).toFixed(1);
const midpoint = r => score((r.opus + r.fable) / 2);
const error = fraction => score(history.reduce((sum, r) =>
  sum + Math.abs(r.opus - r.old - fraction * (r.prior - r.old)), 0) / history.length);

const activities = ['Scientific computing', 'Reading charts', 'Software engineering', 'Reasoning with tools', 'Code changes for review'];

function forecastFigure() {
  const scenarios = ['No gain', 'Half the gap', 'Match Fable'];
  const controls = scenarios.map((name, i) => `
    <label><input type="radio" name="scenario" value="${i}" ${i === 1 ? 'checked' : ''}>${name}</label>`).join('');
  const estimates = forecast.map((r, j) => {
    const values = scenarios.map((_, i) => {
      const gain = (r.fable - r.opus) * i / 2;
      return `<span data-case="${i}"><b>${score(r.opus + gain)}%</b> <small>+${score(gain)} pts</small></span>`;
    }).join('');
    return `<div class="estimate">
      <div>${activities[j]} <small>${r.name}</small></div>
      <div>${values}</div>
      <div class="scale" aria-hidden="true" style="--low:${score(r.opus)}%;--mid:${midpoint(r)}%;--high:${score(r.fable)}%"></div>
      <small>Opus 5.5 · ${score(r.opus)}%</small> <small>Fable 5.2 · ${score(r.fable)}%</small>
    </div>`;
  }).join('');
  return figure({
    title: 'How much of the gap could Opus close?',
    body: `<fieldset class="forecast-switch"><legend>Choose a scenario</legend>${controls}</fieldset>
      <div class="scenario" aria-live="polite">
        <strong>Projected score · 0–100%</strong>
        ${estimates}
      </div>`,
    caption: 'White bars show the selected scenario on a 0–100% scale. Gains are in percentage points above Opus 5.5. The two scores below each bar come from Anthropic. The next score could fall outside this range.',
  });
}

function midpointFigure(r) {
  const gap = r.fable - r.opus;
  return figure({
    title: 'Finding the midpoint on Terminal-Bench-Science',
    body: `<div class="midpoint">
      <svg viewBox="0 0 420 222" role="img" aria-label="Halfway between ${score(r.opus)}% and ${score(r.fable)}% is approximately ${midpoint(r)}%">
        <text x="210" y="26">${score(gap)} percentage points</text>
        <path class="span" d="M60 116H360" stroke="#aaa" pathLength="1"/>
        <g class="arcs" fill="none" stroke="#b59875">
          <path pathLength="1" d="M176 48 Q264 116 176 184"/>
          <path pathLength="1" d="M244 48 Q156 116 244 184"/>
        </g>
        <g fill="white">
          <circle cx="60" cy="116" r="4"/><circle cx="360" cy="116" r="4"/>
        </g>
        <text x="60" y="146">Opus 5.5</text><text x="60" y="167">${score(r.opus)}%</text>
        <text x="360" y="146">Fable 5.2</text><text x="360" y="167">${score(r.fable)}%</text>
        <g class="answer">
          <path d="M210 55V176" stroke="currentColor" stroke-dasharray="3 4"/>
          <path d="M210 103L213 113L223 116L213 119L210 129L207 119L197 116L207 113Z" fill="currentColor"/>
          <text x="210" y="207">Forecast · ${midpoint(r)}%</text>
        </g>
      </svg>
      <button type="button" hidden>↻ Replay calculation</button>
    </div>`,
    caption: `Half the gap is ${gap / 20} points. Add that to ${score(r.opus)}% and the estimate is ${(r.opus + r.fable) / 20}%, rounded to ${midpoint(r)}%. This is the central scenario.`,
  });
}

function errorFigure() {
  const bars = ['No gain', 'Half the gap', 'Match Fable'].map((label, i) => {
    const miss = error(i / 2);
    return `<div><dt>${label}</dt><dd>${miss} points</dd>
      <dd class="cost-track"><span style="--bar:${100 * miss / 16}%"></span></dd></div>`;
  }).join('');
  return figure({
    title: 'How far each rule missed Opus 5.5',
    body: `<dl class="cost-bars">${bars}</dl>
      <details class="data-view"><summary>Check all four results</summary>${table({
        head: ['Evaluation', 'Opus 5', 'Fable 5.1', 'Halfway', 'Opus 5.5'],
        rows: history.map(r => [r.name, score(r.old), score(r.prior), score((r.old + r.prior) / 2), score(r.opus)]),
        numeric: [1, 2, 3, 4], focus: 4,
      })}</details>`,
    caption: 'Shorter bars mean smaller errors. We averaged the absolute misses across four tests chosen after seeing the results. The table shows scores in percent.',
  });
}

export default function opusForecast() {
  const title = 'Where the next Claude Opus could gain the most';
  const summary = 'Anthropic and OpenAI disagree by 4.6 points on the science score for Opus 5.5. See how that changes our forecast for its successor.';
  const csv = '../../assets/opus/scores.csv';
  return {
    articleScript: 'opus/midpoint.js',
    articleStyle: readFileSync(new URL('./assets/opus/article.css', import.meta.url), 'utf8'),
    lang: 'en', slug: 'opus-forecast', date: '2026-12-20', layout: 'note',
    title, paperTitle: title, summary, kind: 'Forecast', status: 'Pre-release forecast',
    authors: [{ name: 'Meridian', type: 'Organization', url: 'https://meridianpapers.com/' }],
    topics: ['Evaluation', 'AI agents', 'Forecasting'], cover: 'opus-leap.webp', links: [{ label: 'Explore the five forecasts', href: '#estimates' }],
    headlineResult: 'We expect a bigger gain on scientific computing than on code changes submitted for review.',
    stats: [
      { value: '58.7%', label: 'Opus 5.5 · Anthropic' },
      { value: '63.3%', label: 'Opus 5.5 · OpenAI' },
      { value: '74.6%', label: 'Fable 5.2 · Both labs' },
    ],
    lede: 'Using Anthropic’s scores, we put the next Opus at 66.7% on a scientific computing test. Using OpenAI’s, we get 69.0%. The two labs disagree about how well the current Opus already does.',
    sections: [
      { id: 'prediction', title: 'Two kinds of programming', html: `
        <p>Our forecast for the next generally available Opus is <strong>66.7% on Terminal-Bench-Science and 47.3% on FrontierCode</strong>. We expect the larger gain on science. The starting scores matter. Anthropic puts Opus 5.5 at 58.7% on science and OpenAI puts it at 63.3%. Both give Fable 5.2 the same score, 74.6%.</p>
        <p>Reconstructing an image from measurements and submitting a patch to a maintainer both require code. A patch can pass every test and still leave the maintainer with an interface they would rather discard.</p>
        <p>The <a href="https://www.tbench.ai/news/terminal-bench-science-0-1">70 tasks in Terminal-Bench-Science 0.1</a> include image reconstruction, sensor calibration and model fitting. FrontierCode evaluates changes against maintainers’ willingness to merge them. Both involve programming. In <a href="${forecast[0].source}">Anthropic’s Fable 5.2 results</a>, the distance between the two Claude models is more than four times as large on the science tasks.</p>
        <p>The gaps are 15.9 points on science and 3.6 on FrontierCode. Give Opus the same fraction of each gap, even a tenth, and science comes out ahead. The bet is that progress on code review won’t be so much faster that it reverses the order.</p>` },
      { id: 'estimates', title: 'Five estimates for the next release', html: `
        <p>We used Anthropic’s published scores, at the effort settings in the Fable 5.2 table. Fable ran at Xhigh on FrontierCode, for example. The models did not necessarily spend the same time or money. For each task, we took the Opus 5.5 score and added half the distance to Fable. The figure rounds scores and gains separately to one decimal place.</p>
        ${forecastFigure()}
        <p>If the next score falls between Opus and Fable, the midpoint minimizes the largest possible error. The catch is the word <em>between</em>. Last time, Opus cleared the upper end on every test we checked.</p>
        ${midpointFigure(forecast[0])}
        <p>Suppose Opus matches Fable on FrontierCode. That would be a gain of 3.6 points. To beat that on science, Opus would need to score above 62.3%. If it surpasses Fable on FrontierCode, the bar rises too.</p>
        <p>We picked two software tests, one scientific workflow test, one visual task and one broad exam to see how far the coding prediction travels. On Chartography, the forecast is about reading charts without tools. It says little about a system that can pull the underlying data with Python. On Humanity’s Last Exam, the model has tools. Averaging the five scores would hide those differences.</p>` },
      { id: 'history', title: 'What happened last time', html: `
        <p>We can replay the rule once. Start with Opus 5, put Fable 5.1 at the other end, then look up what Opus 5.5 actually scored. We took four percentage scores from <a href="${history[0].source}">the Opus 5.5 launch table</a>: terminal work, editor tasks, science and the same broad exam.</p>
        ${errorFigure()}
        <p>Opus 5.5 passed Fable 5.1 on all four. Predicting no change would have missed by ${error(0)} points on average. Halfway missed by ${error(0.5)}. Simply predicting Fable’s score did best, missing by ${error(1)} points. On science alone, the midpoint missed by nearly 18 points.</p>
        <p>We measured the same leap four ways. A second release would tell us more about whether it will happen again than a fifth benchmark could.</p>` },
      { id: 'comparison', title: 'What it would take to catch GPT-6.3', html: `
        <p>Switch entirely to <a href="${comparison[0].source}">OpenAI’s GPT-6.3 Astra comparison</a> and the same calculation puts Opus at 69.0% on science. Even matching Fable would leave it 4.3 points behind Astra on that table. On Terminal-Bench 4.1 the two Claude scores coincide, so our rule predicts no movement at all.</p>
        ${figure({ title: 'How the forecast changes with OpenAI’s numbers (%)', body: table({
          head: ['Evaluation', 'Opus 5.5', 'Fable 5.2', 'Estimate', 'GPT-6.3 Astra'],
          rows: comparison.map(r => [r.name, score(r.opus), score(r.fable), midpoint(r), score(r.astra)]),
          numeric: [1, 2, 3, 4], focus: 3,
        }), caption: 'A sensitivity check. Terminal-Bench 4.1 and FrontierCode-AA 2.0 stay separate from Terminal-Bench 4.0 and Anthropic’s FrontierCode 2.0 results.' })}
        <p>The tie hides a cost difference. OpenAI lists $14.30 per task for Opus 5.5 and $49.98 for Fable 5.2 at 65.8%, alongside $4.40 for Astra at 67.3%. At those settings, a cheaper Opus could change a purchasing decision without moving the score. These are costs for this workload. A team running its own tests should also count retries and time spent reviewing changes.</p>
        <p>The published tables alone cannot explain the 4.6-point discrepancy on science. <a href="${history[0].source}">Anthropic reports</a> standard errors of 3.5 to 5 points per model in its Opus launch evaluation. Those errors describe that evaluation alone. We do not have paired runs across labs, so we cannot separate sampling variation from differences in tools, effort or the software running the agent.</p>` },
      { id: 'scoring', title: 'How to score the forecast', html: `
        <p>We’ll use the first public Anthropic release report for the next generally available Opus. We’ll count the headline result with safeguards on only if the report documents the same benchmark version, metric, tools and effort setting as the Opus 5.5 baseline in the Fable 5.2 table. We’ll mark changed or undocumented setups as unscored and keep the original baselines.</p>
        <p>Subtract 58.7 from the new science score and 45.5 from the new FrontierCode score. We count a hit only if the first gain is larger. A tie is a miss. If either score is unavailable, the comparison stays open.</p>
        <p>Getting the order right tells us little about the size of the gains. We’ll compare no change, half the gap and matching Fable by mean absolute error on the same eligible rows, using unrounded estimates. We’ll report the number of rows scored and each individual error.</p>
        <div id="ledger">
          ${figure({ title: 'Meridian Forecast Ledger · Estimates made December 19, 2026', body: table({
            head: ['Benchmark', 'Forecast', 'Observed', 'Absolute error'],
            numeric: [1, 2, 3],
            rows: forecast.map(r => [r.name, ((r.opus + r.fable) / 20).toFixed(2) + '%', 'Pending', '—']),
          }), caption: 'Original midpoint estimates, before display rounding. We will add the observed scores, errors in percentage points and a note on each miss here.' })}
        </div>` },
      { id: 'author', title: 'Data and citation', html: `
        <p>Meridian (2026). <em>${title}</em>. December 20. This analysis uses public results. We had no preview access and no private model scores. All calculations use the published tables.</p>
        <p><a href="${csv}" download>Download the source scores (CSV)</a>. Each row links to its report. The underlying tables are <a href="${history[0].source}">Opus 5.5</a>, <a href="${forecast[0].source}">Fable 5.2</a> and <a href="${comparison[0].source}">GPT-6.3 Astra</a>. Blank cells indicate values unused in this analysis. All scores are percentages.</p>
        <div class="cite"><pre><code>@misc{meridian2026opus,
  author = {{Meridian}},
  title = {${title}},
  year = {2026},
  url = {https://meridianpapers.com/research/opus-forecast/}
}</code></pre></div>` },
    ],
  };
}
