import { esc } from './components.mjs';

export const formats = ['Paper', 'Research note', 'Forecast', 'Essay', 'Experiment'];

const questions = {
  astra: [
    'Would the timing advantage survive a change of speaker? Our video test used a single speaker, and the lookup table learned from cleaner boundaries than it saw at evaluation.',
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
  if (!pair) return p;
  const sections = [...p.sections];
  const end = sections.findIndex(s => ['author', 'references'].includes(s.id));
  sections.splice(end < 0 ? sections.length : end, 0, {
    id: 'open-questions', title: "What we still don't know",
    html: `<p>${esc(pair[0])}</p><h3>What would change our minds</h3><p>${esc(pair[1])}</p>`,
  });
  return { ...p, sections };
}

export const profilePath = 'people/matheus-santos-rodrigues/';
const contributions = {
  astra: 'Tested how much word timing reveals by comparing annotated speech with motion measured in silent video.',
  lastro: 'Designed the benchmark, wrote the software and reviewed sentence–citation pairs across three languages.',
  skyfall: 'Built the macOS voice assistant and wrote the offline checks used in the comparison.',
};

export function profileBody(author, articles, projects) {
  const papers = articles.filter(p => p.authors.some(a => a.name === author.name));
  return `<main id="content" class="profile">
    <header class="person">
      <div><p class="folio">Meridian / People</p>
        <h1>${esc(author.name)}</h1>
        <p>Founder &amp; Lead Researcher</p>
        <nav aria-label="Profiles"><a href="${esc(author.github)}">GitHub ↗</a> <a href="https://x.com/niodev_">X ↗</a></nav>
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
