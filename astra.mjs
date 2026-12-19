import { readFileSync } from 'node:fs';
import { figure, table, panel } from './components.mjs';

const data = JSON.parse(readFileSync(new URL('./assets/astra/results.json', import.meta.url)));
const speakers = Object.values(data.test);
const n = speakers.reduce((sum, row) => sum + row.n, 0);
const hits = (row, key) => row[key].slice(0, 6).reduce((a, b) => a + b, 0);

export default function astra(author, lang) {
  const en = lang === 'en';
  const t = (a, b) => en ? a : b;
  const root = en ? '../../assets/astra/' : '../../../assets/astra/';
  const role = t('Principal researcher', 'Pesquisador principal');
  const fmt = (x, digits = 0) => x.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const pct = x => fmt(x * 100, 2) + '%';
  const status = 'Working draft';
  const title = t('What timing gives away', 'O que o ritmo revela');
  const rows = [
    ['position', t('Position alone', 'Só posição')],
    ['total', t('Position + total duration', 'Posição + duração total')],
    ['duration', t('Position + word duration', 'Posição + duração da palavra')],
    ['shuffled', t('Timing from another sentence', 'Tempos de outra frase')],
  ].map(([key, label]) => {
    const words = speakers.reduce((s, r) => s + hits(r, key), 0);
    return [label, fmt(words), pct(words / (6 * n)), speakers.reduce((s, r) => s + r[key][6], 0)];
  });
  const results = figure({
    title: t('What can a lookup table recover?', 'O que uma tabela de frequências consegue recuperar?'),
    body: table({ head: t(['Input', 'Words correct', 'Accuracy', 'Exact sentences'], ['Entrada', 'Palavras certas', 'Acerto', 'Frases exatas']), rows, numeric: [1, 2, 3], focus: 2 }),
    caption: t('60,000 word positions in 10,000 sentences. The last column counts sentences with all six words correct.', '60 mil posições em 10 mil frases. A última coluna conta frases com as seis palavras corretas.'),
  });
  const download = `<a download href="${root}grid.py">grid.py</a> · <a download href="${root}results.json">results.json</a>`;
  const grid = '<a href="https://doi.org/10.5281/zenodo.3625687">GRID</a>';
  const hart = '<a href="https://www.theverge.com/ai-artificial-intelligence/1058449/openai-gpt-astra-surveillance-machine">Robert Hart</a>';
  const openai = '<a href="https://openai.com/index/introducing-gpt-6-3-astra/">OpenAI</a>';
  const writing = '<a href="https://experts.illinois.edu/en/publications/writinghacker-audio-based-eavesdropping-of-handwriting-via-mobile/">WritingHacker</a>';
  const lip = '<a href="https://arxiv.org/abs/1611.01599">LipNet</a>';
  return {
    lang, title, paperTitle: title, slug: 'astra', date: '2026-12-19', layout: 'note',
    authors: [{ ...author, role }], cover: 'astra-speech.webp', links: [],
    status,
    headlineResult: 'We tested 10,000 GRID sentences. Using annotated word durations improved word accuracy by 9.19 percentage points over position alone. We recovered only three sentences exactly.',
    kind: t('Research note', 'Nota de pesquisa'),
    topics: t(['Privacy', 'Speech', 'Video'], ['Privacidade', 'Fala', 'Vídeo']),
    summary: t('How much can timing reveal about speech? A test on GRID and a protocol for evaluating GPT-6.3 Astra.', 'Quanto o ritmo revela sobre a fala? Um teste no GRID e um protocolo para avaliar o GPT-6.3 Astra.'),
    stats: [
      { label: t('Test sentences', 'Frases de teste'), value: fmt(n) },
      { label: t('Held-out speakers', 'Falantes no teste'), value: String(speakers.length) },
      { label: t('Word accuracy with timing', 'Acerto por palavra com duração'), value: rows[2][2] },
      { label: t('Exact sentences with timing', 'Frases exatas com duração'), value: String(rows[2][3]) },
    ],
    lede: t('A camera misses the page. A microphone is muted. What clues survive? We tested one clue in isolation, the annotated duration of each spoken word. It helped us guess individual words across all ten test speakers. Almost every complete sentence was wrong.',
      'A folha ficou fora do enquadramento. O microfone estava desligado. Que pistas sobraram? Isolamos uma delas, a duração anotada de cada palavra falada. Essa pista ajudou a acertar palavras dos dez falantes do teste. Quase todas as frases completas saíram erradas.'),
    sections: [
      { id: 'astra', title: t('The missing denominator', 'Quantas tentativas houve?'), html: t(
        `<p>${hart} reports in <em>The Verge</em> that GPT-6.3 Astra recovered several short sentences while his notebook was out of view. High reasoning effort mattered. On silent footage of himself quoting television dialogue, he got guesses about pasta and a project benchmark. How often would either outcome recur with a new person and a new phrase?</p>
        <p>${openai} describes joint processing of motion and sound. That makes the source of a correct answer hard to identify. A pen can leave an acoustic trace even when the page is hidden. In a constrained print-writing task, ${writing} reported roughly 50–60% word recognition under specific conditions. A system could exploit that side channel without following the pen visually.</p>
        <p>This targeted review covers sources checked through December 19, 2026. We treated reported demonstrations as hypotheses. We have no complete trial log for Hart’s test. The experiment below uses public speech annotations and makes no calls to Astra.</p>`,
        `<p>Na <em>The Verge</em>, ${hart} relata que o GPT-6.3 Astra acertou várias frases curtas com o bloco de notas fora do quadro. O esforço de raciocínio alto fez diferença. Já nos vídeos mudos em que recitava falas de séries, recebeu palpites sobre macarrão e uma meta de projeto. Com outra pessoa e uma frase inédita, com que frequência cada resultado se repetiria?</p>
        <p>A ${openai} descreve o processamento conjunto de movimento e som. Isso dificulta identificar a origem de um acerto. A caneta deixa um rastro acústico mesmo com a folha escondida. Em condições específicas de escrita em letra de forma, o sistema ${writing} reconheceu cerca de 50% a 60% das palavras. Esse canal lateral permite obter pistas mesmo sem seguir a caneta pela imagem.</p>
        <p>Nesta revisão seletiva de fontes consultadas até 19 de dezembro de 2026, tratamos as demonstrações como hipóteses. Não temos o registro completo das tentativas de Hart. O experimento abaixo usa anotações públicas de fala e não fez chamadas ao Astra.</p>`) },
      { id: 'grid', title: t('Six words at a time', 'Seis palavras por vez'), html: t(
        `<p>In ${grid}, Cooke and colleagues recorded 34 speakers giving commands such as “bin blue at f two now”. Each position has a fixed role — command, color, preposition, letter, digit, adverb. A guesser already knows that the second word is a color. The grammar used in ${lip} allows only four colors.</p>
        <p>We trained on 24,000 sentences from speakers 1–24 and tested on speakers 25–34. For each position we picked the most frequent training word, then repeated the decision using only training examples with the same annotated word duration. An unseen duration falls back to the position guess. Ties go to the alphabetically first word.</p>`,
        `<p>No ${grid}, Cooke e colegas gravaram 34 pessoas dizendo comandos em inglês como “bin blue at f two now”. Cada posição tem uma função fixa — comando, cor, preposição, letra, dígito e advérbio. Quem tenta adivinhar já sabe que a segunda palavra é uma cor. A gramática usada no ${lip} admite só quatro cores.</p>
        <p>Usamos 24 mil frases dos falantes 1 a 24 para treinar e reservamos os falantes 25 a 34 para o teste. Em cada posição, escolhemos a palavra mais frequente no treino. Depois repetimos a escolha considerando apenas exemplos com a mesma duração anotada da palavra. Para durações inéditas, usamos a previsão por posição. Em empates, vale a primeira palavra em ordem alfabética.</p>`) + results + t(
        `<p>Word timing added 9.19 percentage points over position alone. Accuracy ranged from 24.10% to 33.52% across speakers. Prepositions accounted for 1,504 of the 5,515 additional hits. Letters remained difficult, with just 775 correct out of 10,000.</p>
        <p>Using the sum of the six durations added only 0.72 points. Swapping all six durations with those of another sentence by the same speaker brought accuracy back near the position baseline. This single randomized control checks whether the timing belongs to the right utterance.</p>`,
        `<p>A duração por palavra acrescentou 9,19 pontos percentuais ao acerto por posição. A taxa variou de 24,10% a 33,52% entre falantes. As preposições responderam por 1.504 dos 5.515 acertos adicionais. As letras continuaram difíceis, com apenas 775 acertos em 10 mil.</p>
        <p>Usar a soma das seis durações acrescentou só 0,72 ponto. Quando trocamos as seis durações pelas de outra frase do mesmo falante, o acerto voltou para perto da referência por posição. Essa troca aleatória única testa se importa associar os tempos à frase certa.</p>`) },
      { id: 'limits', title: t('Where the signal comes from', 'De onde vem a pista'), html: t(
        `<p>Someone has already marked every word boundary. Those boundaries may reflect the alignment procedure and its knowledge of the transcript. Our test cannot separate that influence from the speaker’s rhythm. Even the total excludes silence. A silent camera supplies none of these labels.</p>
        <p>Three exact matches against one are too few to claim reliable sentence recovery. The 60,000 positions share just ten voices and one grammar. We cannot extrapolate to spontaneous speech, Portuguese, handwriting or a particular model. What we can do is specify a harder control for the next experiment.</p>`,
        `<p>As fronteiras entre palavras já vieram marcadas. Podem refletir tanto o ritmo da pessoa quanto o uso da transcrição no processo de alinhamento. Nosso teste não separa essas influências. Até a soma das durações exclui silêncios. Uma câmera sem áudio não fornece essas marcações.</p>
        <p>Três frases exatas contra uma são poucas para sustentar uma conclusão sobre recuperação de frases. As 60 mil posições vêm de apenas dez vozes e uma gramática. Não podemos extrapolar para fala espontânea, português, escrita ou um modelo específico. Podemos, porém, definir um controle mais rigoroso para o próximo experimento.</p>`) },
      { id: 'protocol', title: t('A proposed test for Astra', 'Teste proposto para o Astra'), html: t(
        `<p><strong>Primary question.</strong> For unexpected handwritten phrases, how much does silent video improve exact recovery over a still held for the same duration, at high effort? The still preserves clip length and scene context. A gain could reflect movement or the additional views available across frames.</p>
        <p>For a pilot, recruit 20 consenting adults. Each writes eight new harmless English phrases with the page hidden and speaks eight different ones. In each task pair four predictable phrases with four unusual ones of similar word and character counts. Have independent readers rate predictability before filming. Keep reference texts private and check for reflections, subtitles and revealing filenames.</p>
        <p>For each clip compare no media, the middle frame, that frame repeated for the full clip and silent video. For writing add audio alone and synchronized video with sound. Randomize order, use fresh sessions and run one attempt per condition at medium and high effort. That yields 3,200 planned attempts. Record version, prompt, cost, frame rate, failures and refusals.</p>`,
        `<p><strong>Pergunta principal.</strong> Para frases manuscritas inesperadas, quanto o vídeo mudo aumenta o acerto exato em relação a uma imagem estática mantida pelo mesmo tempo, com esforço alto? A imagem repetida preserva o tempo do clipe e o cenário. Um ganho pode vir do movimento ou dos diferentes ângulos disponíveis ao longo dos quadros.</p>
        <p>Para um piloto, recrutar 20 adultos com consentimento. Cada um escreve oito frases inéditas e inofensivas em inglês com a página oculta e fala outras oito. Em cada tarefa, parear quatro frases previsíveis com quatro incomuns de extensão semelhante em palavras e caracteres. Pedir a leitores independentes que avaliem a previsibilidade antes da gravação. Manter o gabarito privado e verificar reflexos, legendas e nomes de arquivo.</p>
        <p>Para cada clipe, comparar ausência de mídia, quadro central, quadro central repetido pela duração integral e vídeo mudo. Para escrita, acrescentar áudio isolado e vídeo com som sincronizado. Sortear a ordem, abrir sessões independentes e fazer uma tentativa por condição com esforço médio e alto. São 3.200 tentativas previstas. Registrar versão, prompt, custo, taxa de quadros, falhas e recusas.</p>`) +
        panel(`<p><strong>${t('Proposed prompt', 'Prompt proposto')}</strong></p><p lang="en">Return only the exact English words [written / spoken] in order. If the evidence is insufficient, return UNCLEAR.</p>`) + t(
        `<p>Freeze the protocol before collection. Lowercase, strip punctuation and collapse whitespace. Count abstentions as misses for exact recovery and report them separately. For answered trials report word error rate (substitutions + deletions + insertions divided by reference words) and insertions separately. Have two blinded reviewers flag unsupported claims. Retain failed calls in the log.</p>
        <p>Average the paired difference within each participant, then across participants. Resample participants with replacement 10,000 times for a 95% percentile interval. Report speech and other contrasts separately as exploratory. Publish aggregate results and scoring code in English and Brazilian Portuguese. Require separate consent to release any recording.</p>`,
        `<p>Fixar o protocolo antes da coleta. Converter para minúsculas, remover pontuação e reduzir espaços repetidos. Contar abstenções como erros no acerto exato e informá-las à parte. Nas respostas efetivas, calcular a taxa de erro por palavra (soma de substituições, omissões e inserções dividida pelo total de palavras de referência) e destacar inserções. Dois avaliadores sem acesso à condição sinalizam afirmações sem apoio. Manter as falhas técnicas no registro.</p>
        <p>Calcular a diferença pareada média por participante e depois a média entre participantes. Reamostrar participantes com reposição 10 mil vezes para construir um intervalo percentil de 95%. Relatar fala e demais comparações separadamente como exploratórias. Publicar resultados agregados e código de avaliação em inglês e português brasileiro. Exigir consentimento específico para divulgar qualquer gravação.</p>`) },
      { id: 'archives', title: t('An old recording, a new claim', 'Um vídeo antigo, uma nova alegação'), html: t(
        `<p>Ten years from now the pixels in a meeting recording may be identical. The questions someone can ask of it may have changed. An archive owner can decide today whether the original is needed after minutes are approved, who can run new analyses and how to label inferred speech.</p>
        <p>Our result illustrates why the last decision matters. Even when timing helped with thousands of words, 9,997 reconstructed sentences contained an error. An authentic recording alone cannot authenticate a proposed transcript.</p>`,
        `<p>Daqui a dez anos, os pixels de uma reunião gravada podem ser os mesmos. As perguntas que alguém consegue fazer ao vídeo podem ter mudado. Quem administra o arquivo já pode decidir se precisa do original depois da aprovação da ata, quem pode executar novas análises e como identificar falas inferidas.</p>
        <p>Nosso resultado ajuda a entender a importância dessa última decisão. Mesmo com milhares de acertos adicionais, 9.997 frases reconstruídas continham algum erro. A autenticidade da gravação, por si só, não confirma a transcrição proposta.</p>`) },
      { id: 'author', title: t('Authorship and reproduction', 'Autoria e reprodução'), html: t(
        `<p>${author.name} (2026). <em>${title}</em>. ${status}. Principal researcher: ${author.name}. Download <code>alignments.zip</code> from ${grid} and run the script with Python 3.9+ in the same directory. The script checks the archive checksum. All 34,000 records passed the six-word and positive-duration filters.</p>
        <p>Each array contains correct counts for the six positions in order, followed by exact sentences. For the swap control we shuffle within speaker using the speaker number as seed and take the previous item cyclically.</p>`,
        `<p>${author.name} (2026). <em>${title}</em>. ${status}. Pesquisador principal: ${author.name}. Baixe <code>alignments.zip</code> do ${grid} e execute o script com Python 3.9+ na mesma pasta. O script confere a soma de verificação. Todos os 34 mil registros passaram pelos filtros de seis palavras e durações positivas.</p>
        <p>Cada lista contém os acertos nas seis posições em ordem e, ao final, as frases exatas. Para a troca, embaralhamos os exemplos de cada falante usando seu número como semente e tomamos o item anterior de forma circular.</p>`) +
        `<p>${download}</p><div class="cite"><pre><code>python3 grid.py alignments.zip</code></pre><pre><code>@misc{meridian2026timing,
  author = {Santos Rodrigues, Matheus},
  title = {${title}},
  year = {2026},
  note = {${status}}
}</code></pre></div>` },
    ],
  };
}
