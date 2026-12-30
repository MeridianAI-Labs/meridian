import { esc } from './components.mjs';

export const formats = ['Paper', 'Research note', 'Forecast', 'Essay', 'Experiment'];

// Resumo de cada estudo: aparece na abertura do artigo, no índice e na página inicial.
// open: true marca resultados ainda sem conclusão.
const briefs = {
  'the-client-calls-back': {
    stage: 'Open forecast', open: true, sample: '27 agent results',
    question: 'When will AI match professional work on four in five Remote Labor Index briefs?',
    finding: 'Our central forecast is October 2027. Leaving out the latest record moves it to March 2028.',
    evidence: 'Four curves fitted to 15 months of freelance test results, checked against earlier observations.',
    limit: 'The AGI date is a judgement. The tests do not measure job losses.',
  },
  'robots-2030': {
    stage: 'Open forecast', open: true, sample: '20 companies',
    question: 'How is the world’s robot industry preparing for AI, and where could it stand by 2030?',
    finding: 'The bodies are ahead of the minds. Sales are climbing, yet the best score we found in unfamiliar homes is 56%. China now licenses the software and the US turns away new foreign-made machines.',
    evidence: 'Company accounts, government rules and published robot tests, gathered in an open dataset. Every row names its source.',
    limit: 'Many companies disclose no revenue or deliveries. Most entries were read once, and our view of 2030 is judgment.',
  },
  astra: {
    stage: 'Completed', sample: '10,000 sentences',
    question: 'Take away the sound and keep only the rhythm. How much of the sentence is left?',
    finding: 'Told how long each word lasted, a frequency table guessed 28.28% of them, up from 19.09%. Left to estimate those lengths from silent video, it scored 15.87%, worse than ignoring the video altogether (19.07%).',
    evidence: '10,000 sentences from ten speakers the table had never met, and 1,000 silent clips of one of them.',
    limit: 'One crude motion detector and six-word commands. Neither GPT-6.3 Astra nor any lip-reading model took the test.',
  },
  lastro: {
    stage: 'Exploratory', open: true, sample: '136 verifiable pairs',
    question: 'A citation looks like proof. How often does the source agree, in English, Spanish and Portuguese?',
    finding: 'About two times in three. In the larger round, 92 of the 136 citations we could verify fully supported their sentence. Whether the language matters is still an open question.',
    evidence: 'One model, 28 sets of questions asked in parallel and 186 sentence–citation pairs, each reviewed once with AI assistance.',
    limit: 'No independent human has checked the verdicts yet, and the order of the languages changed between rounds.',
  },
  skyfall: {
    stage: 'Offline test', sample: '20 local checks',
    question: 'What does $100 a month buy someone who only talks to a Mac now and then?',
    finding: 'More than they may need. Skyfall passed 15 of 20 offline checks, and we put regular use at $4.88 a month in API fees with GPT-6 Luna.',
    evidence: 'Twenty local checks, none of which called an AI provider, and list prices from December 18, 2026.',
    limit: 'The author built Skyfall. The two apps never met in a head-to-head test, so its 75/100 says nothing about Skydive.',
  },
  'opus-forecast': {
    stage: 'Open forecast', open: true, sample: '5 benchmarks',
    question: 'The next Claude Opus should be better. Better at what?',
    finding: 'At science more than at software. We expect +8.0 points on scientific computing and +1.8 on code changes submitted for review.',
    evidence: 'Anthropic’s published scores on five benchmarks, and one past release to check the rule against.',
    limit: 'Our midpoint rule has already lost once. On that past release it missed by 10.5 points on average, against 6.2 for assuming Opus would simply match Fable.',
  },
};

const questions = {
  'robots-2030': [
    'How much of the boom comes from better AI? Cheaper parts and government orders could explain most of it. Nobody has published the sales figures that would let us tell them apart.',
    'If independent tests in unfamiliar homes and factories reached 90% within two years, we would say the minds had caught up. If humanoid orders outside labs, schools and shows stalled, we would lean toward the slower ending.'
  ],
  astra: [
    'Would the motion result hold for other speakers? Our video test used a single speaker, and the lookup table learned from cleaner boundaries than it saw at evaluation.',
    'We would revisit the motion result if a rule trained on estimated boundaries beat the position baseline on speakers held out of training.'
  ],
  lastro: [
    'Would the language differences persist if independent reviewers assessed the same claims without knowing which system produced them?',
    'We would reconsider the apparent English advantage if a larger set of matched questions, scored by bilingual reviewers, erased or reversed the gap.'
  ],
  skyfall: [
    'How often can a person stop an action after changing their mind mid-command? The offline checks leave out the time it takes to hear and act on a correction.',
    'I would pay more for an assistant if a timed comparison on the same Mac showed that it reliably prevented costly mistakes that Skyfall let through.'
  ],
  'opus-forecast': [
    'How long can an agent work before a person has to step in? These scores leave out every hint, restart and correction.',
    'If FrontierCode gains as many points as science or more, our main prediction fails. If matching Fable again beats the midpoint on mean absolute error, we will reconsider which rule to use next time.'
  ],
};

export function withQuestions(p) {
  const pair = questions[p.slug];
  if (p.sections.some(s => s.id === 'open-questions')) return { ...p, brief: briefs[p.slug] };
  if (!pair) return p;
  const sections = [...p.sections];
  const end = sections.findIndex(s => ['author', 'references'].includes(s.id));
  sections.splice(end < 0 ? sections.length : end, 0, {
    id: 'open-questions', title: "What we still don't know",
    html: `<p>${esc(pair[0])}</p><h3>What would change our minds</h3><p>${esc(pair[1])}</p>`,
  });
  return { ...p, sections, brief: briefs[p.slug] };
}

export const profilePath = 'people/matheus-santos-rodrigues/';
const contributions = {
  'robots-2030': 'Set the question and directed the research, dataset and forecasts, prepared with the help of several AI systems.',
  astra: 'Tested how much word timing reveals by comparing annotated speech with motion measured in silent video.',
  lastro: 'Designed the benchmark, wrote the software and ran the AI-assisted review of sentence–citation pairs.',
  skyfall: 'Built the macOS voice assistant and wrote the offline checks used in the comparison.',
};

export function profileBody(author, articles, projects) {
  const papers = articles.filter(p => p.authors.some(a => a.name === author.name));
  return `<main id="content" class="profile">
    <header class="person">
      <div><p class="folio">Meridian / People</p>
        <h1>${esc(author.name)}</h1>
        <p>Founder &amp; Lead Researcher</p>
        <nav aria-label="Profiles"><a href="${esc(author.github)}">GitHub ↗</a> <a href="https://x.com/niodev_">X ↗</a> <a href="mailto:${esc(author.email)}">${esc(author.email)}</a></nav>
      </div>
      <div><p>Matheus is a software engineer and independent researcher based in Brazil. He founded Meridian to study when people can rely on machines.</p>
        <p>His experiments often begin with a small change. Remove the timing marks from a silent recording. Ask the same question in another language. Interrupt a voice assistant halfway through a command. What can the system still do?</p>
        <p class="interests">Research interests<br>AI evaluation, multilingual search, speech and human–computer interaction</p>
      </div>
    </header>
    <section><h2>Publications &amp; contributions</h2>
    ${papers.map(p => `<a class="work-row" href="../../${p.layout === 'essay' ? 'essays' : 'research'}/${p.slug}/">
      <img src="../../assets/covers/${p.cover}" alt=""><div><small>${esc(p.kind)} · ${p.date}</small>
      <h3>${esc(p.title)}</h3><p>${esc(contributions[p.slug] ?? p.summary)}</p></div><span>↗</span></a>`).join('')}
    </section>
    <section><h2>Projects</h2>${projects.map(p => `<a class="work-row" href="${esc(p.repository)}"><h3>${p.name}</h3><p>${esc(p.description)}</p><span>↗</span></a>`).join('')}</section>
  </main>`;
}
