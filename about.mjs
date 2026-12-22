import { esc } from './components.mjs';
import { profilePath } from './editorial.mjs';

// Página About. O globo de assets/globe.js acompanha os três primeiros trechos.
export function aboutBody({ author, articles, arrow, external, root }) {
  const studies = articles.filter((p) => p.brief);
  const example = (open) => studies.filter((p) => Boolean(p.brief.open) === open)
    .map((p) => `<li><a href="${root}research/${p.slug}/">${esc(p.title)}</a> <span>${esc(p.brief.stage)}</span></li>`).join('');
  return `<main id="content" class="about">
    <div class="about-story">
      <div class="about-globe" aria-hidden="true"><canvas></canvas></div>
      <div class="about-chapters">
        <section>
          <h1>About Meridian</h1>
          <p>We are an independent research laboratory. <a href="${root}${profilePath}">${esc(author.name)}</a> founded Meridian to investigate a question that comes up every time a new AI capability reaches our desks.</p>
          <p class="about-question">How do we decide when to rely on it?</p>
        </section>
        <section>
          <h2>Why Meridian</h2>
          <p>A meridian is an imaginary line. Its usefulness comes from what it allows us to measure.</p>
        </section>
        <section>
          <h2>A point of comparison</h2>
          <p>We chose the name because we want each study to give people a point of comparison as the technology changes. What can a new system do that the last one couldn’t? Which problems have stayed with us?</p>
        </section>
      </div>
    </div>

    <section class="about-method" aria-labelledby="method-title">
      <div class="about-method-head">
        <h2 id="method-title">How we work</h2>
        <img src="${root}assets/studies.webp" width="1400" height="700" alt="A mountain cut into sections, with a red arc measured across it." loading="lazy">
      </div>
      <dl>
        <div><dt>Start with a claim</dt><dd>Something people say AI can do, written so that it could turn out to be false.</dd></div>
        <div><dt>Build the test</dt><dd>An experiment that could prove us wrong.</dd></div>
        <div><dt>Try something simpler</dt><dd>We compare the result with a plainer approach. Sometimes the plainer approach wins.</dd></div>
        <div><dt>Share it</dt><dd>We say what the test leaves open and publish enough of the experiment for someone else to run it again.</dd></div>
      </dl>
    </section>

    <section class="about-labels" aria-labelledby="labels-title">
      <div>
        <h2 id="labels-title">How to read a study</h2>
        <p>Every study carries a label with its stage and the size of its sample. The dot beside it tells you whether the question is settled, as far as that study goes.</p>
      </div>
      <div class="about-label">
        <p class="evidence"><b>Filled</b></p>
        <p>The test is finished and the study reports a result. Its limits still apply.</p>
        <ul>${example(false)}</ul>
      </div>
      <div class="about-label">
        <p class="evidence is-open"><b>Hollow</b></p>
        <p>There is no conclusion yet. A forecast is waiting for its date, or the sample is too small to decide.</p>
        <ul>${example(true)}</ul>
      </div>
    </section>

    <section class="about-end">
      <div>
        <h2>What we build</h2>
        <p>With Lastro, we check whether the sources an AI search engine cites actually support its answers. With Skyfall, we study how a voice assistant responds when someone changes their mind halfway through a task.</p>
        <a class="btn btn-dark" href="${root}projects/">Explore our projects ${arrow}</a>
      </div>
      <div>
        <h2>Check our work</h2>
        <p>The site, its data and its charts are open. If you find a mistake or manage to repeat an experiment, open an issue and tell us what happened.</p>
        <a class="btn btn-ghost" href="https://github.com/MeridianAI-Labs/meridian/issues">Open an issue ${external}</a>
      </div>
    </section>
    <div class="about-cube"><button type="button" class="cube" data-to="${root}curiosity/" aria-label="A black cube" hidden><canvas></canvas></button></div>
  </main>`;
}
