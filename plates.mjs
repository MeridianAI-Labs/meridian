import { esc } from './components.mjs';

// Research e Essays: uma tela com a arte e o nome da página, depois um texto corrido e então o arquivo.
// O build falha se um link do texto apontar para uma publicação que não existe.
const pages = {
  research: {
    title: 'Research', plate: 'malachite', button: 'btn-light', header: 'dark', link: 'See all studies',
    lede: 'We take something people say about AI and look for the test that could prove it wrong.',
    text: [
      'We have checked whether the sources behind an AI answer [support what it says](lastro), and tried to guess words from [a recording with no sound](astra). We built [a voice assistant](skyfall) of our own to see how far it would get. Two forecasts are waiting for their dates, one about [robots](robots-2030) and one about [the next Claude Opus](opus-forecast).',
      'Each study tells you how much evidence it has, where it stops and what would change our minds. When a forecast comes due, the result goes on the same page, whether or not we were right.',
    ],
  },
  essays: {
    title: 'Essays', plate: 'paper', button: 'btn-dark', header: 'light', link: 'See all essays',
    lede: 'This is our little corner, where we give ourselves complete freedom to think about the future.',
    text: [
      'A test can show what a machine gets right. Here we can ask what that changes. [And Then We Spoke Alike](una-voce) follows a handful of words through fifteen years of medical abstracts, with Ovid for company, and asks who is echoing whom. [The First Question](prima-quaestio) returns to a story by Isaac Asimov and wonders what a machine should do after it says “I don’t know”. [Everything That Listens](everything-that-listens) follows a whispered lie from a door to a Greek temple, and asks what happens when the things around us can be persuaded.',
      'We link to what we read and explain any arithmetic of our own. You can read every essay in English or in Portuguese.',
    ],
  },
};

export function plate({ essays, slugs }) {
  const c = pages[essays ? 'essays' : 'research'];
  const linked = (text) => esc(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, slug) => {
    if (!slugs.includes(slug)) throw new Error(`publicação inexistente na abertura: ${slug}`);
    return `<a href="${slug}/">${label}</a>`;
  });
  return `<header class="plate" data-header="${c.header}">
        <div class="plate-art" data-plate="${c.plate}"><canvas aria-hidden="true"></canvas></div>
        <div class="plate-title"><h1>${c.title}</h1><a class="btn ${c.button}" href="#archive">${c.link} ↓</a></div>
      </header>
      <section class="plate-text">
        <p class="plate-lede">${esc(c.lede)}</p>
        ${c.text.map((p) => `<p>${linked(p)}</p>`).join('\n        ')}
      </section>`;
}
