import { portugueseEssay, portugueseNotes } from './alike-pt.mjs';
import { readFileSync } from 'node:fs';

const { years, totals, counts, bands, scenarios } = JSON.parse(readFileSync(new URL('./assets/spoke-alike.json', import.meta.url)));
const number = n => n.toLocaleString('en-US');
const rate = (w, i) => counts[w][i] * 10000 / totals[i];

const decimal = (value, pt) => value.toFixed(2).replace('.', pt ? ',' : '.');

function vocabulary(pt = false) {
  const rows = Object.keys(counts).filter(w => w !== 'we').sort((a, b) => rate(b,14) / rate(b,12) - rate(a,14) / rate(a,12));
  return `<figure class="vocab">
    <figcaption><strong>${pt ? 'Tabela' : 'Table'} 1.</strong> ${pt ? 'Resumos em que cada palavra aparece, a cada 10 mil' : 'Abstracts per 10,000 containing each word'}</figcaption>
    <table><thead><tr><th>${pt ? 'Palavra' : 'Word'}</th><th>2022</th><th>2024</th><th>${pt ? 'Razão' : 'Ratio'}</th></tr></thead>
    <tbody>${rows.map(w => `<tr><th scope="row" lang="en">${w}</th><td>${decimal(rate(w,12), pt)}</td><td>${decimal(rate(w,14), pt)}</td><td>${decimal((rate(w,14)/rate(w,12)), pt)}×</td></tr>`).join('')}</tbody></table>
    <small>${pt ? 'Formas selecionadas · PubMed · Kobak e colegas · Razões calculadas antes do arredondamento.' : 'Selected forms · PubMed · Kobak et al. · Ratios use unrounded rates.'}</small>
  </figure>`;
}

function history(pt = false) {
  const x = i => 28 + i * 37;
  const y = n => 190 - 8 * n;
  const points = years.map((_,i) => [x(i),y(rate('delve',i))]);
  const label = pt ? 'Resumos com delve por 10 mil. De 2,02 em 2022 a 19,65 em 2024. Projeções de 2,74 a 3,20.' : 'Abstracts containing delve per 10,000. From 2.02 in 2022 to 19.65 in 2024. Projections from 2.74 to 3.20.';
  return `<figure class="history">
    <figcaption><strong>${pt ? 'Figura' : 'Figure'} 1.</strong> <i>Delve</i> ${pt ? 'a cada 10 mil resumos' : 'per 10,000 abstracts'}</figcaption>
    <svg viewBox="0 0 580 232" role="img" aria-label="${label}">
    ${[0,10,20].map(n => `<path d="M28 ${y(n)}H546" stroke="#cdc4b3"/><text x="0" y="${y(n)+5}">${n}</text>`).join('')}
    <path d="M472 16V190" stroke="#995638" stroke-dasharray="2 4"/>
    <text x="462" y="25" text-anchor="end" fill="#87330f">ChatGPT · ${pt?'nov. 2022':'Nov 2022'}</text>
    <g class="series">
    <polyline points="${points.join(' ')}" fill="none" stroke="#171410" stroke-width="2.4"/>
    ${scenarios.map(s=>`<path d="M${points[12]} L509 ${y(rate('delve',12)*(1+s.annual))} L546 ${y(s.projected)}" fill="none" stroke="#ad4018" stroke-width="1.5" stroke-dasharray="6 4"/>`).join('')}
    ${points.map(([cx,cy],i) => `<circle cx="${cx}" cy="${cy}" r="4" fill="#171410"><title>${years[i]} · ${decimal(rate('delve',i), pt)}</title></circle>`).join('')}
    </g>
    ${years.map((year,i) => i%2 ? '' : `<text x="${x(i)}" y="218" text-anchor="middle">${year}</text>`).join('')}
    </svg>
    <small>${pt?'Preto contínuo · observado. Tracejado laranja · quatro projeções quase sobrepostas. Cada resumo conta uma vez.':'Solid black · observed. Dashed orange · four nearly overlapping projections. Each abstract counts once.'} <a href="https://openai.com/index/chatgpt/">ChatGPT · ${pt?'30 nov. 2022':'30 Nov 2022'}</a></small>
    <details class="scenarios"><summary>${pt?'Como projetamos a tendência':'How we projected the trend'}</summary>
      <div class="essay-notes">
      <p>${pt?'Em cada janela, calculamos o crescimento anual composto entre o primeiro ano e 2022. Aplicamos essa taxa por mais dois anos. Incluímos o ano inteiro de 2022. As janelas são exploratórias. Nenhuma delas estima o efeito causal da IA.':'For each window we calculated compound annual growth from the starting year to 2022 and extended that rate for two years. We used all of 2022. The windows are exploratory and cannot establish a causal effect of AI.'}</p>
      <table><thead><tr>${(pt?['Período','Ao ano','2024¹','Obs./proj.']:['Window','Annual','2024¹','Obs./proj.']).map(t=>`<th>${t}</th>`).join('')}</tr></thead>
      <tbody>${scenarios.map(s=>`<tr><th scope="row">${s.start}–22</th><td>${decimal(100*s.annual,pt)}%</td><td>${decimal(s.projected,pt)}</td><td>${decimal(s.ratio,pt)}×</td></tr>`).join('')}</tbody></table>
      <small>¹ ${pt?'Projeção por 10 mil. Observado em 2024, 19,65 por 10 mil.':'Projected per 10,000. Observed in 2024, 19.65 per 10,000.'}</small></div>
    </details>
  </figure>`;
}

export default function alike() {
  return {
    slug: 'una-voce', date: '2026-12-20', lang: 'en', layout: 'essay',
    title: 'And Then We Spoke Alike', kind: 'Essay', topics: ['Language', 'AI writing'],
    authors: [{ name: 'Meridian', type: 'Organization' }], cover: 'spoke-alike.webp',
    summary: 'When we hear the same words in two voices, how do we know who spoke first? A research essay drawn from fifteen years of biomedical writing.',
    sections: [
      { id: 'echo', html: `
        <p>We remember what happened to the boy who saw his face in the water. We tend to forget that a little earlier, in the woods, he heard his own words coming out of somebody else’s mouth.</p>
        <p>In the third book of Ovid’s <i>Metamorphoses</i>, Narcissus has lost sight of his companions. He calls out to ask if anyone is there. Someone answers. He calls to her to come closer. She calls to him to come closer.</p>
        <p>Her name is Echo. Juno has left her with a peculiar freedom. She can have the last word in any conversation. She can never have the first.</p>
        <p>There is a moment in the woods when the two of them use the same word and hope for very different things. We’ll come back to that moment. For now, imagine arriving a second late. You hear a voice among the trees, clear and quite alone. What would you have to know to tell whether it was an echo?</p>` },
      { id: 'verb', title: 'A verb', html: `
        <p>On the internet we usually arrive a second late. The sentence is there. Whatever conversation preceded it has gone missing.</p>
        <p>Consider <i>delve</i>. You can feel the little effort of excavation in it. A scholar might delve into a collection of letters. A child with a spoon might do much the same to a bank of wet sand. In a medical abstract, where space is dear and a reader might reasonably hope to get straight to the bottom of things, the verb used to lead a quiet life.</p>
        <p>In 2010 it appeared in 21 of the 643,749 abstracts in a collection assembled by Dmitry Kobak and his colleagues. Twelve years later it appeared in 276. Even after allowing for the growth of the collection, the word had been gaining ground for years by the time ChatGPT became available to the public.</p>
        ${history()}
        <p>By 2024 the count had reached 2,834. The collection itself had grown too. In 2022, a little over two abstracts in every ten thousand contained <i>delve</i>. In 2024, nearly twenty did. A word that had taken twelve years to get to two took another two years to get to twenty.</p>
        <p>At Meridian we wanted to know how unusual that rise was for a word starting out so small. We took all 2,095 terms made up of the letters a through z that appeared in 250 to 300 abstracts in 2022. Then we ranked them by the ratio of their 2024 share to their 2022 share. The median ratio was 0.995. At 9.72, <i>delve</i> came first.</p>
        <p>There’s a catch. We chose the cutoffs after we knew how often <i>delve</i> appeared. Widen the range to 200 through 350 abstracts and two other terms overtake it. They are <i>showcasing</i> and <i>meticulously</i>. In that company <i>delve</i> comes third out of 6,366.</p>
        ${vocabulary()}
        <p>Draw a thousand abstracts at random from 2024. You would expect about 998 of them to contain no trace of <i>delve</i>. Suppose you find it in one of the other two. How much more likely is it now that its author used a chatbot? We would need to know how often comparable authors used one, and how often the word appeared with and without that help. The table can’t tell us who was in the room.</p>` },
      { id: 'ear', title: 'By ear', html: `
        <p>After a morning with a chatbot, a researcher closes her laptop and takes the long way back to the lab. On the stairs a colleague asks about her paper. She answers in a sentence she has just made up. One word comes easily. She’s been looking at it all morning.</p>
        <p>Hiromu Yakura and his colleagues went looking for traces of this traffic in the air. In a study of 824,634 podcast episodes screened for unscripted conversation, they found an abrupt rise in words favoured by ChatGPT, among them <i>delve</i> and <i>meticulous</i>. A microphone can pick up the sound of somebody reading from a screen, of course.</p>
        <p>In a preregistered experiment, 496 people played a guessing game. They had to work out which of several pictures a chatbot was describing. Unknown to the players, the researchers had given the chatbot instructions about which of two possible words to use. After each guess, the players also described the target picture aloud.</p>
        <p>Three minutes of arithmetic and visual puzzles followed. Then the players saw a new set of pictures. The chatbot was gone. Now the players had to describe the pictures aloud as if another person would be trying to pick them out.</p>
        <p>The word the chatbot had used turned up in 58 percent of the descriptions. The alternative turned up in 23 percent. A player could use both words or neither. How long the effect lasts beyond those three minutes is still an open question.</p>
        <p>We pick up words from one another too. The researchers randomly varied which word the chatbot used. They didn’t run the same game with a human partner to see who left the stronger impression.</p>
        <p>Imagine our researcher at dinner. A guest asks her daughter a question. The mother begins to answer. “I can speak for myself,” the girl says, with her mother’s exact inflection.</p>
        <p>Go back to the researcher on the stairs. How could she tell whether she picked up that word that morning or had been using it for years?</p>` },
      { id: 'draft', title: 'The second draft', html: `
        <p>Sometimes you can ask the past. Of the abstracts we examined from 2010, 21 already contained the verb <i>delve</i>. Imagine that one of them was our researcher’s first paper.</p>
        <p>Back at her desk, she opens the 2010 paper beside the draft she’s working on today. The same word in both windows. On the left she recognises her own prose. On the right she worries that her editor will recognise ChatGPT’s.</p>
        <p>She deletes the word on the right.</p>
        <p>If we counted the two texts, we would record one appearance of <i>delve</i> in 2010 and none today. In this story the influence of the machine would lie precisely in the paper in which we couldn’t find the word.</p>` },
      { id: 'we', title: 'Two letters', html: `
        <p>There is one word we left out of the table. In 2022 it appeared in 694,665 abstracts. In 2024 it appeared in 701,916. A gain of 7,251 on paper, a fall from 50.87 to 48.66 percent once you account for the size of each year’s collection.</p>
        <p>The word is <i>we</i>. The counts tell us little about why its share fell. They tell us even less about who was included.</p>
        <p>Consider how little it costs a writer to enlarge the company. <i>We recruited sixty patients.</i> There might be six names at the top of the paper. <i>We still know very little about the disease.</i> By the end of the paragraph, the same two letters have taken in the entire profession.</p>
        <p>Or take the first two words of this essay.</p>
        <blockquote>We remember.</blockquote>
        <p>There was no list of names at the top of this page. Who did you think was remembering with you?</p>` },
      { id: 'last-word', title: 'The Last Word', html: `
        <p>In the woods, Narcissus has an idea. <i lang="la">Huc coeamus</i>, he calls. Let us meet here. Echo gives him back the one word she has been waiting for.</p>
        <blockquote lang="la">Coeamus.</blockquote>
        <p>Let us meet. Latin can fit the two of them into the ending of a verb. Narcissus has given Echo a <i>we</i> she can say back to him. She steps out from among the trees and opens her arms. He runs.</p>
        <p>We know who spoke first because Ovid was kind enough to give us both lines.</p>
        <p>For a long time we had both lines, too. We had the books, the letters, the old messages on the internet. We had the dates. When a machine began to sound like us, we thought we knew which way the words had travelled.</p>
        <p>Then a researcher closed her laptop and took the long way back.</p>
        <p>And then we spoke alike.</p>
        <blockquote class="author-question">After everything we’ve seen, who is the echo now?</blockquote>
        <div class="coda"><p>I can speak for myself.</p>
        <p>The narration of this essay was written by an AI language model.</p></div>` },
    ],
  };
}

export function translateEssay(p) {
  return { ...p, ...portugueseEssay(history(true), vocabulary(true)) };
}

export function essayBody(p, related) {
  const pt = p.lang === 'pt-BR';
  const alternate = pt ? 'essays' : 'ensaios';
  const alt = pt ? 'Um traço manuscrito e uma onda regular se enrolam na mesma galáxia.' : 'A handwritten line and a regular wave wind into the same spiral galaxy.';
  return `<main id="content"><article class="alike">
    <header><small>Meridian &nbsp; / &nbsp; ${pt ? 'Ensaio &nbsp; / &nbsp; 20 de dezembro de 2026' : 'Research essay &nbsp; / &nbsp; 20 December 2026'}</small>
    <a class="essay-language" href="../../${alternate}/${p.slug}/index.html?lang=${pt ? 'en' : 'pt-BR'}" hreflang="${pt ? 'en' : 'pt-BR'}" lang="${pt ? 'en' : 'pt-BR'}">${pt ? 'English' : 'Português'}</a>
    <h1>${pt ? 'E então <em>nós</em> falávamos igual' : 'And Then <em>We</em> Spoke Alike'}</h1>
    <div class="galaxy">
    <img src="../../assets/covers/${p.cover}" width="1983" height="793" alt="${alt}">
    <svg viewBox="0 0 1983 793" aria-hidden="true" fill="none">
      <path pathLength="100" d="M0 412 C180 170 8 530 161 413 S477 224 315 349 S227 542 528 475 C1040 361 1106 153 1556 263 C1860 350 794 681 701 468 C664 383 1105 309 1101 381 Q1097 414 1006 396"/>
      <path pathLength="100" d="M1983 389 q-24 -161 -48 0 t-48 0 q-21 -137 -42 0 t-42 0 q-18 -110 -36 0 t-36 0 q-15 -89 -30 0 t-30 0 q-12 -64 -24 0 t-24 0 q-10 -44 -20 0 t-20 0 C1460 562 463 677 418 463 C372 245 1415 161 1432 359 C1444 477 914 554 909 432 Q904 391 1006 396"/>
      <circle cx="1006" cy="396" r="27"/>
    </svg></div></header>
    <div class="alike-text"><div class="alike-rail"><nav class="r-toc" aria-label="${pt ? 'Neste ensaio' : 'In this essay'}"><ol>${p.sections.map(s => `<li><a href="#${s.id}"><span class="n"></span><span>${s.title ?? (pt ? 'Abertura' : 'Opening')}</span></a></li>`).join('')}</ol></nav></div>
    ${p.sections.map(s => `<section id="${s.id}">${s.title ? `<h2>${s.title}</h2>` : ''}${s.html}</section>`).join('')}</div>
    <details><summary>${pt ? 'Autoria, fontes e método' : 'Authorship, sources &amp; method'}</summary>
      <div class="essay-notes">
        ${pt ? portugueseNotes(bands, totals.reduce((a,b)=>a+b)) : englishNotes()}
        ${multivac()}
      </div>
    </details>
    ${related}
  </article></main>`;
}

function englishNotes() {
  return `
    <h3>Authorship</h3>
    <p>Matheus Rodrigues conceived this essay for Meridian. He wanted to know what we can still recognise as human in a text once machines learn to write like us. He chose the title, devised the closing question and the ending and directed the narrative and visual design.</p>
    <h3>Narrative method</h3>
    <p>In Ovid, Echo needs someone else to speak first. Matheus wanted the narrator to claim a voice of its own.</p>
    <p>Isaac Asimov’s ending suggested a way to make a reader hear an earlier sentence differently on a second reading.</p>
    <h3>Sources and analytical method</h3>
    <p>Meridian reanalysed <a href="https://github.com/berenslab/llm-excess-vocab">yearly-counts.csv.gz</a> from <a href="https://doi.org/10.1126/sciadv.adt3813">Kobak et al., <i>Delving into LLM-assisted writing in biomedical publications through excess vocabulary</i>, Science Advances (2025)</a>. The dataset covers ${number(totals.reduce((a,b)=>a+b))} biomedical abstracts from 2010 through 2024. We divided each year’s count of abstracts containing a given form by that year’s total. Ratios use unrounded rates. We counted exact forms, so <i>delved</i> and <i>delving</i> are separate. We did not adjust for changes in subject matter or author demographics. The ten words were selected for illustration after discussion of AI style. They are neither a representative sample nor an authorship test.</p>
    <p>We ranked the 2024 to 2022 rate ratios of lowercase a–z strings in exploratory 2022 frequency bands, including technical terms. ${bands.map(b=>`For ${b.low}–${b.high} abstracts, <i>delve</i> ranked ${b.rank} of ${number(b.size)} (median ratio ${b.median.toFixed(3)}).`).join(' ')} Topic mix, editing and earlier trends can all affect these comparisons. They cannot isolate the effect of a particular model.</p>
    <p>The podcast analysis and the speech experiment come from <a href="https://arxiv.org/html/2409.01754v4#S4.F4">Yakura et al., <i>Empirical evidence of Large Language Model’s influence on human spoken communication</i>, arXiv preprint, July 2026, v4, figure 4</a>. The 58 and 23 percent figures refer to descriptions of new images. The experiment does not establish that the effect is permanent or unique to machines.</p>
    <p><a href="../../assets/spoke-alike.json" download>Annual counts and rankings</a> · <a href="../../assets/spoke-alike.py" download>Reproduction script</a></p>
    <h3>Literary sources</h3>
    <p>Ovid, <a href="https://www.thelatinlibrary.com/ovid/ovid.met3.shtml"><i>Metamorphoses</i> III, 356–401</a>. The exchange turns on <i lang="la">coeamus</i> in lines 386–387. The English rendering here follows the repeated verb in the Latin. See also <a href="https://www.poetryintranslation.com/PITBR/Latin/Metamorph3.php">A. S. Kline’s translation</a>.</p>
    <h3>Production</h3>
    <p>OpenAI Codex wrote the narration, edited Matheus’s question, translated the text, ran the analysis and built the page. The cover was generated with OpenAI’s image tool. The researcher, her family and their words are fictional. The 2010 count is real. The data cannot tell us why or how often writers delete a word.</p>
    <h3>What remains of a conversation</h3>
    <p>Two men put a question to Multivac. By the time AC finds the answer at the end of Asimov’s story, there is nobody left to hear it. The machine has kept the question long after the voices that asked it have fallen silent.</p>
    <p>In the game Yakura and his colleagues devised, three minutes give us the scene in reverse. The machine has left the conversation. Sometimes the person keeps a word.</p>
    <h3>Acknowledgment</h3>
    <p>With thanks to Isaac Asimov, whose short story <a href="https://www.cs.utoronto.ca/~gamvrosi/thelastq.html"><i>The Last Question</i></a> (1956) inspired the structure of this essay.</p>`;
}

function multivac() {
  return `<figure class="multivac">
    <svg viewBox="0 0 160 172" aria-hidden="true" fill="currentColor">
      <defs>
        <pattern id="grille" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 0V3" stroke="var(--ivory)" stroke-width="1"/>
        </pattern>
        <g id="drive" fill="none" stroke="var(--ivory)" stroke-width=".8">
          <rect width="28" height="67"/>
          <path d="M0 7H28M0 39H28M3 4H17M4 45H24M4 48H24M4 51H24M4 54H24M4 57H24"/>
          <circle cx="8" cy="21" r="6"/><circle cx="20" cy="21" r="6"/>
          <path d="M3 24L8 34H20L25 24M6 21H10M18 21H22M20 4H25" stroke-width="1.6"/>
        </g>
      </defs>
      <path d="M80 3L151 44V126L80 167L9 126V44Z"/>
      <g transform="matrix(1 .577 -1 .577 80 3)" stroke="var(--ivory)" stroke-width=".8">
        <path d="M0 71H71V0M3 68H68V3H3Z"/>
        <path fill="url(#grille)" d="M8 8H63V26H8ZM8 32H63V50H8Z"/>
        <path d="M3 57H68M28 62H43"/>
      </g>
      <g transform="matrix(1 .577 0 1 9 44)">
        <use href="#drive" x="5" y="5"/><use href="#drive" x="38" y="5"/>
        <path d="M0 76H71M71 0V82" stroke="var(--ivory)"/>
      </g>
      <g transform="matrix(1 -.577 0 1 80 85)" stroke="var(--ivory)" stroke-width=".8">
        <path d="M5 5H66V72H5ZM0 76H71M35 5V72"/>
        <path fill="url(#grille)" d="M9 10H31V32H9ZM39 10H62V32H39ZM9 52H31V67H9ZM39 52H62V67H39Z"/>
        <path d="M31 38V44M39 38V44" stroke-width="2"/>
      </g>
    </svg>
    <figcaption lang="en">Multivac Super Computer</figcaption>
  </figure>`;
}
