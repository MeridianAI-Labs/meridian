import { readFileSync } from 'node:fs';
import { figure, table } from './components.mjs';

const timing = JSON.parse(readFileSync(new URL('./assets/astra/results-full.json', import.meta.url)));
const video = JSON.parse(readFileSync(new URL('./assets/astra/video-results.json', import.meta.url)));
const n = timing.test_sentences;
const speakers = Object.values(timing.test);
const speakerAcc = speakers.map((row) => row.duration.slice(0, 6).reduce((a, b) => a + b, 0) / (6 * row.n));

export default function astra(author, lang) {
  const en = lang === 'en';
  const t = (a, b) => en ? a : b;
  const root = en ? '../../assets/astra/' : '../../../assets/astra/';
  const role = t('Principal researcher', 'Pesquisador principal');
  const fmt = (x, digits = 0) => x.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const pct = x => fmt(x * 100, 2) + '%';
  const status = 'Completed study';
  const title = t('What a silent recording gives away', 'O que uma gravação muda revela');
  const timingRows = [
    ['position', t('Position alone', 'Só posição')],
    ['total', t('Position + total duration', 'Posição + duração total')],
    ['duration', t('Position + word duration', 'Posição + duração da palavra')],
    ['shuffled', t('Timing from another sentence', 'Tempos de outra frase')],
  ].map(([key, label]) => {
    const row = timing.summary[key];
    return [label, fmt(row.correct), pct(row.word_acc), row.exact];
  });
  timingRows.splice(3, 0, [
    t('Closest median by position', 'Mediana por posição'),
    fmt(timing.slot_median.correct),
    pct(timing.slot_median.word_acc),
    timing.slot_median.exact,
  ]);
  const videoRows = [
    ['position', t('Position alone', 'Só posição')],
    ['annotated_duration', t('Annotated word duration', 'Duração anotada da palavra')],
    ['visual_total_nearest', t('Visual span, nearest total', 'Duração visual da fala')],
    ['visual_equal_split', t('Equal split, exact lookup', 'Trecho visual dividido em seis')],
    ['equal_nearest', 'Equal split, nearest lookup'],
    ['visual_duration_exact', 'Motion cuts, exact lookup'],
    ['visual_duration_nearest', 'Motion cuts, nearest lookup'],
  ].map(([key, label]) => {
    const row = video.summary[key];
    return [label, fmt(row.words.reduce((a, b) => a + b, 0)), pct(row.word_acc), row.exact];
  });
  const timingTable = figure({
    title: t('What annotated timing recovers', 'O que o tempo anotado recupera'),
    body: table({
      head: t(['Input', 'Words correct', 'Accuracy', 'Exact sentences'], ['Entrada', 'Palavras certas', 'Acerto', 'Frases exatas']),
      rows: timingRows, numeric: [1, 2, 3], focus: 2,
    }),
    caption: t('60,000 word positions in 10,000 sentences from alignment folders 25–34. Uniform guessing within each position, is 19.00%.',
      '60 mil posições em 10 mil frases das pastas de alinhamento 25 a 34. O acaso, dada a gramática do GRID, é 19,00%.'),
  });
  const videoTable = figure({
    title: t('What silent video recovers on one held-out speaker', 'O que o vídeo mudo recupera em um falante reservado'),
    body: table({
      head: t(['Input', 'Words correct', 'Accuracy', 'Exact sentences'], ['Entrada', 'Palavras certas', 'Acerto', 'Frases exatas']),
      rows: videoRows, numeric: [1, 2, 3], focus: 2,
    }),
    caption: t('6,000 word positions in 1,000 clips from Sheffield speaker 26. The matching alignments sit in folder s27 of the Zenodo archive. Visual timings never use the soundtrack.',
      'Mil clipes mudos do falante 26. Os alinhamentos correspondentes estão na pasta s27 do arquivo do Zenodo. Os tempos visuais não usam a trilha de áudio.'),
  });
  const download = [
    `<a download href="${root}grid.py">grid.py</a>`,
    `<a download href="${root}analyze.py">analyze.py</a>`,
    `<a download href="${root}video.py">video.py</a>`,
    `<a download href="${root}results.json">results.json</a>`,
    `<a download href="${root}results-full.json">results-full.json</a>`,
    `<a download href="${root}video-results.json">video-results.json</a>`,
  ].join(' · ');
  const grid = '<a href="https://doi.org/10.5281/zenodo.3625687">GRID</a>';
  const hart = '<a href="https://www.theverge.com/ai-artificial-intelligence/1058449/openai-gpt-astra-surveillance-machine">Robert Hart</a>';
  const openai = '<a href="https://openai.com/index/introducing-gpt-6-3-astra/">OpenAI</a>';
  const lip = '<a href="https://arxiv.org/abs/1611.01599">LipNet</a>';
  return {
    lang, title, paperTitle: title, slug: 'astra', date: '2026-12-19',
    updated: '2026-12-19T13:41:30-03:00',
    layout: 'note',
    authors: [{ ...author, role }], cover: 'astra-speech.webp', links: [],
    status,
    headlineResult: 'Across 10,000 GRID sentences, annotated word durations raised word accuracy from 19.09% to 28.28%. On a subset of 1,000 silent clips, our motion-based estimates scored 15.87% against a 19.07% baseline.',
    kind: t('Research note', 'Nota de pesquisa'),
    topics: t(['Privacy', 'Speech', 'Video'], ['Privacidade', 'Fala', 'Vídeo']),
    summary: t('Annotated word timing helped a lookup table guess GRID words. Could a simple measure of facial motion recover the same advantage from silent video?',
      'A duração anotada das palavras ajudou uma tabela a adivinhar palavras do GRID. O vídeo mudo de um falante reservado não recuperou esses tempos.'),
    stats: [
      { label: t('Test sentences', 'Frases de teste'), value: fmt(n) },
      { label: t('Annotated timing · 10,000 sentences', 'Acerto com tempo anotado'), value: pct(timing.summary.duration.word_acc) },
      { label: t('Motion cuts · 1,000 clips', 'Acerto com tempo visual'), value: pct(video.summary.visual_duration_nearest.word_acc) },
      { label: t('Exact matches · 10,000 annotated', 'Frases exatas com duração'), value: String(timing.summary.duration.exact) },
    ],
    lede: 'The published version of “What timing gives away” used word boundaries supplied with a speech dataset. This revision asks what happens when we have to estimate those boundaries from pixels. We ran both tests on GRID. Neither used GPT-6.3 Astra.',
    sections: [
      { id: 'claims', title: 'What a recording can tell us', html: `
        <p>${openai} describes a model that processes motion and sound together. In <em>The Verge</em>, ${hart} reported that Astra recovered short handwritten sentences with his notebook out of view at high reasoning effort. When he asked it to reconstruct silent television dialogue he had recited, it suggested pasta or a project benchmark.</p>
        <p>Those observations raise a question we can test separately. If each word lasts a characteristic amount of time, how much could a guesser learn from timing without seeing the shape of a single lip movement? And can a simple motion detector supply that information? Our guesser is a frequency table. It has no language model or access to context outside the task.</p>` },
      { id: 'grid', title: 'What the annotations reveal', html: `
        <p>In ${grid}, Cooke and colleagues recorded 34 speakers giving English commands like “bin blue at f two now”. Each sentence has six positions. The ${lip} paper describes four commands, four colors, four prepositions, 25 letters, ten digits and four adverbs. Uniform guessing from the permitted choices averages 19% correct across positions.</p>
        <p>We trained on 24,000 sentences from alignment folders 1–24 and tested on 10,000 from folders 25–34. All records contained six words with positive durations after removing silence and short pauses. We scored each word at its assigned position. An exact sentence requires six correct guesses.</p>
        <p>The baseline chooses the most frequent training word at each position. The timing rule takes the most frequent word at that position with the observed duration, breaking ties alphabetically. Unseen durations fall back to the baseline (376 of 60,000 positions). The total uses the sum of six word durations. A second rule picks the word whose training median duration is closest within that position.</p>
        ${timingTable}
        <p>Timing added 5,515 correct words, or 9.19 percentage points. Prepositions accounted for 1,504 of those additional hits. Accuracy with annotated durations ranged from ${pct(Math.min(...speakerAcc))} to ${pct(Math.max(...speakerAcc))} across speakers. All ten improved. Resampling the ten speakers with replacement 10,000 times gave a paired 95% percentile interval of 7.49 to 10.96 points. With only ten speakers, this interval is exploratory.</p>
        <p>To check whether the timings belonged to the right sentence, we shuffled the order within each speaker and used the previous sentence’s timings, wrapping around at the start. Accuracy fell to 18.97%. This is one seeded control. The same timings can be informative about individual words while leaving most of the sentence uncertain.</p>` },
      { id: 'video', title: 'When the word boundaries disappear', html: `
        <p>We used all 1,000 normal-quality clips for speaker 26 from the <a href="https://spandh.dcs.shef.ac.uk/gridcorpus/">Sheffield GRID distribution</a>. These are a subset of the test set. We compared Sheffield’s <a href="https://spandh.dcs.shef.ac.uk/gridcorpus/s26/align/s26.tar">speaker 26 alignments</a> with Zenodo folder s27. All 1,000 utterance identifiers, transcripts and timing entries matched. Folder s26 had zero matching identifiers. Filenames encode the answers, so we used them only to pair and verify records.</p>
        <p>FFmpeg decoded grayscale video at 80 × 60 pixels with audio disabled. At 25 frames per second, 997 clips yielded 75 frames and three yielded 74. We retained all clips. We averaged absolute changes between consecutive frames in a fixed 44 × 24 pixel lower-face region. Head movement and lighting can affect this measure.</p>
        <p>After smoothing, we took the first and last frames above a threshold 28% of the way from median to peak motion. We compared six equal intervals with five cuts favoring local motion minima near evenly spaced boundaries. Both methods know the sentence has six words. Neither sees the reference boundaries.</p>
        ${videoTable}
        <p>The annotated rule scored 25.52% on these same clips. The motion cuts scored 952 of 6,000 words (15.87%), below the 1,144 correct from position alone. No method recovered an entire sentence in this subset. The estimated total span did slightly better than position alone at 20.15%, so the negative finding is specific to our word segmentation.</p>
        <p>The original comparison used exact lookup for equal intervals and nearest lookup for motion cuts. We repeated both rules under both policies. Exact lookup falls back to the position baseline for unseen durations. Nearest lookup uses the closest observed training duration at that position. The equal split scored 19.50% with nearest lookup, still above motion cuts. With exact lookup the corresponding scores were 19.85% and 15.75%.</p>
        <p>Estimated and annotated speech spans had Pearson correlation 0.27 and mean absolute error 0.54 seconds. The average absolute errors were 0.13 seconds for onset and 0.47 for offset. Word-duration correlations ranged from −0.04 to 0.13. The annotated speech span includes any internal pauses, while the training total sums only words.</p>` },
      { id: 'limits', title: 'What the test leaves open', html: `
        <p>Word boundaries may reflect information from the transcript used in alignment. The first experiment cannot separate that contribution from natural rhythm. The second uses one speaker and a fixed detector that reduces each frame change to one number. The lookup table learned from annotated times and was never trained on these noisy estimates.</p>
        <p>Models such as ${lip} learn visual speech patterns directly. Our test cannot establish a ceiling for lip reading, measure Astra’s accuracy or tell us how much can be recovered from handwriting, spontaneous conversation or another language.</p>` },
      { id: 'archives', title: 'An old recording, a new claim', html: `
        <p>A meeting recording may outlive the reason it was collected. Whoever manages that archive can decide whether to retain the original after approving the minutes, who may run new analyses and how to distinguish inferred speech from verified quotations.</p>
        <p>Even with annotated timing, 9,997 of 10,000 reconstructed sentences contained an error. This is a failure rate for our particular guesser. An authentic recording alone cannot establish the accuracy of a proposed transcript.</p>` },
      { id: 'author', title: 'Authorship and reproduction', html: `
        <p>${author.name} (2026). <em>${title}</em>. Meridian. Principal researcher — ${author.name}.</p>
        <p>Download <code>alignments.zip</code> from ${grid} and <a href="https://spandh.dcs.shef.ac.uk/gridcorpus/s26/video/s26.mpg_vcd.zip">s26.mpg_vcd.zip</a> from Sheffield. The scripts verify archive checksums. We used Python 3.14, NumPy 2.3.5 and FFmpeg 9.1. The original grid.py and results.json reproduce the first study. The extended analysis and video test use the commands below.</p>
        <p>${download}</p><div class="cite"><pre><code>python3 analyze.py alignments.zip &gt; results-full.json
python3 video.py s26.mpg_vcd.zip alignments.zip &gt; video-results.json</code></pre>
        <pre><code>@misc{meridian2026timing,
  author = {Santos Rodrigues, Matheus},
  title = {${title}},
  year = {2026},
  url = {https://meridianpapers.com/research/astra/}
}</code></pre></div>` },
    ],
  };
}
