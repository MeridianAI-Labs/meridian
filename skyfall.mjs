import { readFileSync } from 'node:fs';
import { esc, figure, panel, table } from './components.mjs';
import skyfallPortuguese from './skyfall-pt.mjs';

export const SKYFALL_REPO = 'https://github.com/SkyfallOS-Labs/SkyfallOS';
export const benchmarkFile = 'skyfall-benchmark-v1.json';
export const baseline = JSON.parse(readFileSync(new URL(`./data/${benchmarkFile}`, import.meta.url), 'utf8'));
export const goals = Object.values(baseline.rubric).flatMap(Object.values);
export const passes = goals.filter((result) => result === true).length;
export const pending = goals.filter((result) => result === null).length;
const benchmarkRows = Object.entries(baseline.rubric).map(([area, rubric]) => {
  const results = Object.values(rubric);
  return [esc(area), ...[true, false, null].map((status) => results.filter((result) => result === status).length)];
});
const historyReduction = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 })
  .format(1 - baseline.contextBytes / baseline.originalBytes);
const sources = {
  skyfall: [SKYFALL_REPO, 'Skyfall source and documentation'],
  launch: ['https://openai.com/index/meet-skydive/', 'OpenAI’s Skydive announcement and evaluation'],
  individual: ['https://chatgpt.com/pricing/', 'ChatGPT individual pricing'],
  business: ['https://chatgpt.com/pricing/?type=team', 'ChatGPT business pricing'],
  api: ['https://developers.openai.com/api/docs/pricing', 'OpenAI API rates'],
  images: ['https://developers.openai.com/api/docs/guides/images-vision#calculating-costs', 'How images count toward API input tokens'],
  voice: ['https://developers.openai.com/api/docs/models/gpt-transcribe', 'GPT-Transcribe pricing'],
};
const ref = (key) => `<a href="#ref-${key}">${esc(sources[key][1])}</a>`;
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const integer = new Intl.NumberFormat('en-US');
const monthlyCost = (minutes, steps, input, output) =>
  minutes * 0.0045 + steps * (3000 * input + 500 * output) / 1_000_000;
const scenarios = [
  { label: 'Occasional', minutes: 300, steps: 300 },
  { label: 'Regular', minutes: 900, steps: 1500 },
  { label: 'Heavy', minutes: 2400, steps: 6000 },
].map((s) => ({
  ...s,
  luna: monthlyCost(s.minutes, s.steps, 0.10, 0.50),
  terra: monthlyCost(s.minutes, s.steps, 1, 5),
}));
const pro = 100;
const regular = scenarios[1];
const heroLines = ['Skyfall vs. Skydive:', 'The $100 price of entry'];
const title = heroLines.join(' ');
const costBars = [
  ['Skyfall · GPT-6 Luna', regular.luna],
  ['Skyfall · GPT-6.1 Terra', regular.terra],
  ['ChatGPT Pro 100', pro],
];

export default function skyfall(author, locale) {
  const role = 'Software engineer and independent researcher, Brazil';
  const article = {
    slug: 'skyfall',
    date: '2026-12-18',
    lang: 'en',
    layout: 'note',
    status: 'Pricing analysis and offline benchmark',
    title,
    heroLines,
    paperTitle: title,
    authors: [{ ...author, role }],
    kind: 'Research note',
    topics: ['Desktop automation', 'Pricing', 'Provider choice'],
    links: [
      { label: 'Skyfall on GitHub', href: SKYFALL_REPO },
      { label: 'OpenAI’s launch notes', href: sources.launch[0] },
    ],
    cover: 'skyfall.webp',
    summary: `Skyfall passes ${passes} of ${goals.length} offline checks. I compare what it can do on the Mac with OpenAI’s Skydive and its $100 monthly entry price.`,
    stats: [
      { value: '$100', label: 'monthly entry price on ChatGPT Pro' },
      { value: '$80', label: 'monthly jump from ChatGPT Plus' },
      { value: dollars.format(regular.luna), label: 'modeled monthly Skyfall API spend with GPT-6 Luna' },
      { value: `${baseline.score}/100`, label: 'Skyfall engineering coverage in the offline benchmark' },
    ],
    lede: 'If I want to open an app, dictate a note, or ask where to click, why should I have to buy a $100 ChatGPT plan? I built Skyfall to make those things possible from a small voice bar on my Mac. OpenAI’s Skydive is built for a faster, more continuous kind of work. The price is harder to justify when a few commands and an occasional look at the screen are all you need.',
    sections: [
      {
        id: 'findings',
        title: 'What the price buys',
        html: `
<p>Skydive accepts voice or typed instructions, operates desktop apps, and draws on top of them. OpenAI rebuilt its computer-use stack around a live feed of the desktop and streaming audio. That lets it start acting while you are still speaking. Skyfall waits for a pause, transcribes the command, and sends a screenshot when a visual step is needed. When I ask Skyfall to open Calculator or list notes, the action runs on the Mac without a screenshot. See ${ref('launch')} and the ${ref('skyfall')}.</p>
<p>OpenAI reported roughly two minutes per task on OSWorld 2.1 versus eleven minutes for its previous computer-use system with the same model and similar accuracy. That is evidence of a speed gain against OpenAI’s own baseline. I did not run Skyfall against Skydive on those tasks. ${ref('launch')}.</p>`,
      },
      {
        id: 'comparison',
        title: 'How the two apps compare',
        html: panel(table({
          head: ['Feature', 'Skyfall', 'Skydive'],
          rows: [
            ['Working with apps', 'Local shortcuts for common commands. Screenshot-based clicks and typing when needed.', 'Continuous screen input for desktop navigation and actions.'],
            ['Voice and overlays', 'Pause-based voice commands, dictation into TextEdit, and on-screen pointers.', 'Live voice or text within a session, with drawings and annotations.'],
            ['Screen data', 'Sends selected-display screenshots to the configured provider for visual steps. Task traces can remain on disk.', 'Streams the desktop to OpenAI. OpenAI says screen media and audio are never retained, and flagged sessions may leave text and action records.'],
            ['Models and billing', 'Separately configurable transcription and vision endpoints. Usage is billed by the chosen provider.', 'OpenAI models through an eligible ChatGPT subscription. Use shares the plan allowance.'],
          ],
        }), { wide: true }),
      },
      {
        id: 'benchmark',
        title: 'What Skyfall proved offline',
        html: `
<p>The Skyfall v${baseline.version} baseline from December 18 passed <strong>${passes} of ${goals.length} engineering goals</strong>, with ${goals.length - passes - pending} misses and ${pending} pending fixtures. Each goal is worth five points, for a score of <strong>${baseline.score}/100</strong>. The suite runs local TypeScript fixtures and Rust tests with Cargo offline. It made zero provider calls and spent zero API tokens.</p>
${panel(table({
  head: ['Capability area', 'Passed', 'Missed', 'Pending'],
  rows: benchmarkRows,
  numeric: [1, 2, 3],
}), { wide: true })}
<p><strong>Where Skyfall did well.</strong> It passed all four efficiency and safeguards checks. The suite verified that it can crop small screen changes while keeping broad changes in view, reject invalid actions, stop an action batch when it reaches an answer, and restrict unrelated app launches. Other passes cover tracking highlights as the screen scrolls, opening an app locally, and recognizing direct corrections in English and Portuguese.</p>
<p>In a synthetic ten-turn history fixture, Skyfall selected ${integer.format(baseline.contextBytes)} of ${integer.format(baseline.originalBytes)} serialized bytes, a <strong>${historyReduction} reduction in history text</strong>. The fixture excludes instructions, screenshots, and model output. It measures text volume.</p>
<p><strong>Where it fell short.</strong> Skyfall missed the soundtrack paraphrase and polite interruption checks. Replays for separating comments from recommendations, recovering a resized visual target, and verifying a timeline edit are pending.</p>
<p>Skydive is a reference for publicly documented capabilities such as cross-app navigation, on-screen annotations, and real-time steering. It has no score on this rubric. Real-world task completion, model quality, and response latency remain open for a head-to-head study. See ${ref('launch')}.</p>
<p>Run <code>pnpm benchmark</code> from the Skyfall checkout containing benchmark v${baseline.version} to compare against the original baseline. The macOS runner needs the project dependencies and a populated Cargo cache. <a href="../../assets/${benchmarkFile}" download>Download the baseline JSON</a>.</p>`,
      },
      {
        id: 'pricing',
        title: 'The subscription premium',
        html: `
<p>As of December 18, 2026, US list pricing puts Skydive on ChatGPT Pro from <strong>$100 per month</strong>. Plus costs $20 and lacks Skydive, so a Plus subscriber upgrading for this feature faces an <strong>$80 monthly increase</strong>. For a new customer buying the plan just to use Skydive, the entry cost is the full $100. Business Premium is $100 per seat per month at the annual rate or $125 with monthly billing. See ${ref('individual')} and ${ref('business')}.</p>
<p>OpenAI estimates five hours a week on Pro 100 if the entire shared allowance goes to Skydive. Other ChatGPT and Codex usage draws from that allowance, and Skydive can use it while listening as well as acting. The initial macOS rollout excluded Pro users in the EEA, the UK, and Switzerland. OpenAI also announced Windows availability on December 18. This comparison covers the Mac. ${ref('launch')}.</p>
<p>For someone already paying for Pro, access adds no subscription charge. For someone who needs the feature occasionally, the upgrade buys a whole bundle to get a single tool. That is where I think OpenAI is overpricing access.</p>`,
      },
      {
        id: 'cost-model',
        title: 'What Skyfall could cost',
        html: `
<p>I modeled monthly spending at OpenAI’s published rates, using the same transcription rate in each case. Skyfall is MIT-licensed and charges no subscription. The estimates are for provider usage in USD before tax.</p>
${figure({
  title: 'Monthly cost for the regular-use scenario',
  body: `<dl class="cost-bars">${costBars.map(([label, value]) => `<div>
    <dt>${esc(label)}</dt><dd>${dollars.format(value)}</dd>
    <dd class="cost-track" aria-hidden="true"><span style="--bar: ${100 * value / pro}%"></span></dd>
  </div>`).join('')}</dl>`,
  caption: 'Skyfall bars show estimated API spend for 900 transcribed minutes and 1,500 visual requests. The Pro bar shows the full subscription price.',
})}
${panel(table({
  head: ['Use', 'Audio minutes', 'Visual requests', 'GPT-6 Luna', 'GPT-6.1 Terra'],
  rows: scenarios.map((s) => [s.label, integer.format(s.minutes), integer.format(s.steps), dollars.format(s.luna), dollars.format(s.terra)]),
  numeric: [1, 2, 3, 4],
}), { wide: true })}
<p>The formula is audio minutes × $0.0045, plus visual requests × [(3,000 × input rate + 500 × output rate) ÷ 1,000,000]. Input includes screenshot tokens, instructions, and any context sent with the request. Output includes any billed reasoning tokens. The 3,000 and 500 figures are assumptions per request, and a task can make several requests. I used standard uncached short-context rates of $0.10 input and $0.50 output per million tokens for Luna, and $1 input and $5 output for Terra. The model excludes setup time and assumes that all billed requests, including retries, are counted in the totals. See ${ref('api')}, ${ref('images')}, and ${ref('voice')}.</p>
<p>At regular use, the model gives ${dollars.format(regular.luna)} with Luna and ${dollars.format(regular.terra)} with Terra. These are scenarios based on assumptions. A step-based app and a live session do different amounts of work, and the use of Terra here tests sensitivity to higher token prices. It does not reproduce Skydive’s inference stack or its performance.</p>`,
      },
      {
        id: 'provider-choice',
        title: 'Keeping the provider replaceable',
        html: `
<p>I built Skyfall so the voice bar can stay on your Mac when you change models or providers. Its settings let you point vision and transcription at separate compatible endpoints and keep their credentials in the macOS Keychain. A provider needs to support multimodal Chat Completions for vision or the expected file-transcription interface for audio. Setup, reliability, billing, and retention depend on the provider you choose. ${ref('skyfall')}.</p>
<p>For long sessions where continuous feedback saves time, Skydive’s speed could earn its place in a Pro subscription. For a handful of commands, dictation, and on-screen pointers, I would pay for the model calls and keep the choice of provider. A standalone usage-based Skydive option would let people make that same choice inside ChatGPT.</p>`,
      },
      {
        id: 'references',
        title: 'Sources',
        html: `<p>Pricing and product documentation reviewed on December 18, 2026.</p>
<ol class="refs">${Object.entries(sources).map(([key, [url, label]]) => `<li id="ref-${key}"><a href="${esc(url)}">${esc(label)}</a></li>`).join('')}</ol>`,
      },
      {
        id: 'author',
        title: 'Author and citation',
        html: `
<div class="author-card">
  <div class="author-mono" aria-hidden="true">MR</div>
  <div class="author-body">
    <p class="author-name">${esc(author.name)}</p>
    <p class="author-role">${role}</p>
    <p>I created Skyfall and run Meridian. The comparison reflects that direct involvement in the project.</p>
    <p class="author-links"><a href="${esc(author.github)}">GitHub</a><a href="${SKYFALL_REPO}">Skyfall</a></p>
  </div>
</div>
<div class="cite"><p class="panel-kicker">Suggested citation</p>
<p class="cite-apa">Santos Rodrigues, M. (2026, December 18). <i>${esc(title)}</i>. Meridian.</p></div>`,
      },
    ],
  };
  return locale === 'pt-BR' ? skyfallPortuguese(article, {
    baseline, benchmarkFile, benchmarkRows, costBars, goals, historyReduction, passes, pending, regular, scenarios, sources,
  }) : article;
}
