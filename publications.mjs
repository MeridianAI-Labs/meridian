import agi from './drafts/agi/page.mjs';
import firstQuestion from './first-question.mjs';
import listens from './listens.mjs';
import alike from './alike.mjs';
import opusForecast from './opus.mjs';
import astra from './astra.mjs';
import robots from './robots.mjs';
import { readFileSync } from 'node:fs';
import skyfall from './skyfall.mjs';
import lastroEnglish from './lastro-en.mjs';
import { chart, figure, panel, quote, table, esc } from './components.mjs';

/*
Conteúdo das pesquisas. O artigo Skyfall fica em skyfall.mjs.
Os números vêm de data/lastro.json (gerado por tools/export_lastro.py, só contagens agregadas)
e as referências de data/references.json (tools/export_references.py, a partir do .bib do artigo).

Campos de cada publicação:
  slug        endereço em /research/<slug>/
  date        AAAA-MM-DD
  updated     AAAA-MM-DDTHH:MM:SS-03:00, shown as last edited when a published change lands
  layout      'paper' (abertura escura) ou 'note' (capa na coluna de leitura)
  status      linha de estado do trabalho, mostrada no topo e nos metadados
  title       título em português; heroLines quebra o título da abertura
  paperTitle  título original do artigo, usado na citação
  authors     [{ name, role, github }]: os créditos aparecem na abertura, nos metadados e em "Autoria"
  kind        tipo de trabalho (Benchmark e artigo, Nota, Ensaio…)
  topics      temas
  links       botões de material: [{ label, href }]
  cover       imagem em assets/covers/ para cartões
  summary     uma frase para cartões e descrição da página
  stats       números de destaque logo abaixo da abertura
  heroToc     ids das seções listadas na abertura
  lede        parágrafo de abertura
  sections    [{ id, title, html }]
Componentes em components.mjs: figure, chart, table, panel e quote.
Gráficos: chart({ id }) cria o espaço e a tabela de dados; o desenho fica em assets/charts.js,
com os dados de chartData, que o build grava na página.
*/

const data = JSON.parse(readFileSync(new URL('./data/lastro.json', import.meta.url), 'utf8'));
const references = JSON.parse(readFileSync(new URL('./data/references.json', import.meta.url), 'utf8'));

const REPO = 'https://github.com/matheussantosr/Lastro';
export const AUTHOR = {
  name: 'Matheus Santos Rodrigues',
  role: 'Engenheiro de software e pesquisador independente, Brasil',
  github: 'https://github.com/matheussantosr',
  email: 'mrodrigues@meridianpapers.com',
};

const LANG = { en: 'Inglês', es: 'Espanhol', pt: 'Português', zh: 'Chinês simplificado' };
const STRATUM = { global: 'Global', brazil: 'Brasil', spain: 'Espanha' };
const num = (v, d = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (a, b) => `${num((100 * a) / b)}%`;
const sum = (rows, k) => rows.reduce((t, r) => t + r[k], 0);
const stratumOf = Object.fromEntries(data.questions.map((q) => [q.id, q.stratum]));
const r2 = (filter) => ['en', 'es', 'pt'].map((lang) => {
  const rows = data.round2.filter((p) => p.lang === lang && filter(p));
  const c = Object.fromEntries(['supported', 'partial', 'unsupported', 'unverifiable'].map((k) => [k, sum(rows, k)]));
  return { lang, ...c, verifiable: c.supported + c.partial + c.unsupported };
});
const round2 = r2(() => true);
const byStratum = Object.keys(STRATUM).flatMap((s) => r2((p) => stratumOf[p.question] === s).map((r) => ({ stratum: s, ...r })));

// Rótulos curtos das 24 perguntas da rodada 2
const SHORT = {
  'r2-01': 'Redirecionamento HTTP 301 × 308', 'r2-02': 'TTL de um registro DNS', 'r2-03': 'Correções relativísticas do GPS',
  'r2-04': 'Lua vermelha no eclipse total', 'r2-05': 'Água ferve antes em altitude', 'r2-06': 'Onda de calor marinha',
  'r2-07': 'Antibióticos contra gripe', 'r2-08': 'Patrimônio Mundial × Imaterial', 'r2-09': 'Pix: devolução especial (MED)',
  'r2-10': 'Cl@ve PIN × Permanente', 'r2-11': 'O que o PRODES mede', 'r2-12': 'Aviso vermelho do Meteoalerta',
  'r2-13': 'Licenciamento ambiental federal', 'r2-14': 'Contêiner amarelo de reciclagem', 'r2-15': 'Cartão Nacional de Saúde (SUS)',
  'r2-16': 'Cartão sanitário individual', 'r2-17': 'SiSU × ProUni', 'r2-18': 'Homologación × equivalencia',
  'r2-19': 'Idade mínima na garupa de moto', 'r2-20': 'Limite urbano de velocidade', 'r2-21': 'LAI × Fala.BR',
  'r2-22': 'Certificado × volante de empadronamiento', 'r2-23': 'Livro de Registro dos Saberes', 'r2-24': 'Bien de Interés Cultural',
};

// Dados dos gráficos (desenhados no navegador por assets/charts.js com Observable Plot)
export const chartData = {
  lang: LANG,
  stratum: STRATUM,
  precision: [
    ...data.pilot.map((r) => ({ collection: 'Piloto · 4 perguntas', lang: r.lang, supported: r.supported, verifiable: r.supported + r.partial + r.unsupported })),
    ...round2.map((r) => ({ collection: 'Rodada 2 · 24 perguntas', lang: r.lang, supported: r.supported, verifiable: r.verifiable })),
    ...data.chinese.map((r) => ({ collection: 'Extensão em chinês · 6 perguntas', lang: r.lang, supported: r.supported, verifiable: r.verifiable })),
  ],
  labels: [
    ...data.pilot.map((r) => ({ collection: 'Piloto', ...r })),
    ...round2.map((r) => ({ collection: 'Rodada 2', ...r })),
  ],
  bootstrap: data.bootstrap,
  bounds: data.bounds,
  strata: byStratum,
  questions: data.round2.map((p) => ({ ...p, short: SHORT[p.question], stratum: stratumOf[p.question] })),
  retrospective: data.retrospective,
  coverage: data.coverage,
};

const refList = `<ol class="refs">${references.map((r) => `<li id="ref-${esc(r.key)}">${r.authors ? `<span class="ref-authors">${esc(r.authors)}</span> ` : ''}(${esc(r.year)}). ${r.url ? `<a href="${esc(r.url)}">${esc(r.title)}</a>` : esc(r.title)}.${r.venue ? ` <i>${esc(r.venue)}</i>.` : ''}</li>`).join('')}</ol>`;

const bibtex = `@misc{santosrodrigues2026lastro,
  author = {Santos Rodrigues, Matheus},
  title  = {Lost in Attribution: Citation Faithfulness of AI Search
            Engines across English, Spanish and Portuguese},
  year   = {2026},
  note   = {Working draft. Lastro benchmark, version 0.0.1},
  url    = {${REPO}}
}`;

const lastroPortuguese = {
    slug: 'lastro',
    date: '2026-12-18',
    lang: 'pt-BR',
    layout: 'paper',
    status: 'Rascunho de trabalho, sem revisão por pares',
    title: 'Lastro: as fontes sustentam a resposta?',
    heroLines: ['Lastro: as fontes', 'sustentam a resposta?'],
    paperTitle: 'Lost in Attribution: Citation Faithfulness of AI Search Engines across English, Spanish and Portuguese',
    authors: [AUTHOR],
    kind: 'Benchmark e artigo',
    topics: ['Atribuição de fontes', 'Busca com IA', 'Avaliação multilíngue', 'Português e espanhol'],
    links: [
      { label: 'Repositório', href: REPO },
      { label: 'Rascunho do artigo', href: `${REPO}/tree/main/paper` },
      { label: 'Protocolo de anotação', href: `${REPO}/blob/main/docs/protocol.md` },
    ],
    cover: 'lastro.webp',
    summary: 'Um benchmark aberto que mede se as citações de buscadores com IA sustentam o que eles afirmam, em inglês, espanhol e português.',
    heroToc: ['resumo', 'hipoteses', 'benchmark', 'resultados', 'autoria'],
    stats: [
      { value: '28', label: 'conjuntos de perguntas paralelas' },
      { value: '90', label: 'respostas coletadas com o gpt-6-luna' },
      { value: '186', label: 'pares frase–citação revisados' },
      { value: '67,6%', label: 'dos pares verificáveis da rodada 2 sustentados por inteiro' },
    ],
    lede: 'Buscadores com IA respondem em linguagem natural e anexam citações às frases. Quem lê toma essas citações como prova. Se as fontes sustentam de fato o que acompanham foi estudado quase só em inglês. O Lastro mede isso em inglês, espanhol e português, com as mesmas perguntas nos três idiomas.',
    sections: [
      {
        id: 'resumo',
        title: 'Resumo',
        html: `
<p>Com base em evidências sobre a composição linguística da web, o predomínio do inglês nos dados de treinamento e a dificuldade da inferência entre línguas, a hipótese é que a fidelidade das citações é menor em espanhol e em português do que em inglês, e que a diferença diminui em temas próprios da comunidade linguística da pergunta.</p>
<p>Para testá-la, o Lastro reúne perguntas paralelas nos três idiomas, divididas em temas globais e locais, e um protocolo de anotação no nível da frase. O estudo confirmatório vai medir diferenças de precisão entre idiomas e por relevância local, o uso de fontes em inglês e o desempenho de verificadores automáticos frente a avaliações humanas.</p>
<p><strong>O que já se sabe.</strong> Em duas coletas exploratórias com um modelo e revisão por IA, a ordem dos idiomas mudou de uma coleta para a outra. Na coleta maior, 92 de 136 pares verificáveis sustentaram a frase por inteiro, e os dois intervalos de comparação com o inglês incluíram zero. Ainda não há um efeito de idioma demonstrado.</p>
${panel(`<p class="panel-kicker">Estado da pesquisa</p><p>Rascunho de trabalho, sem revisão por pares. Os resultados são exploratórios e vão mudar com a continuação da coleta e da anotação. Comentários são bem-vindos no <a href="${REPO}/issues">repositório</a>.</p>`)}`,
      },
      {
        id: 'motivacao',
        title: 'Por que isso importa',
        html: `
<p>A busca generativa mudou a forma de procurar informação. Em vez de uma lista de links, sistemas como Perplexity, ChatGPT Search e as respostas com IA do Google devolvem um parágrafo fluente com citações depois das frases. A citação é uma promessa: diz que a afirmação pode ser conferida e, na prática, muitas vezes substitui a conferência. Quando a fonte não diz o que a frase diz, a citação empresta autoridade a uma afirmação sem lastro.</p>
<p>Há evidências crescentes de que essa promessa é quebrada com frequência. Uma auditoria de quatro buscadores generativos encontrou apenas cerca de metade das frases sustentadas por inteiro pelas citações (Liu et al., 2023). Em 2025, uma auditoria do Tow Center com oito ferramentas de busca com IA encontrou a maioria das respostas sobre notícias incorreta e citações erradas ou inventadas com frequência.</p>
<p>Quase toda essa evidência é em inglês. Não há, ao que se sabe, auditoria de buscadores comerciais em português, e os benchmarks multilíngues que incluem o espanhol avaliam modelos em pipelines controlados, não os sistemas que as pessoas usam. Além disso, os verificadores automáticos usados para escalar essas auditorias são treinados e validados principalmente em inglês.</p>
${panel(table({
  head: ['', 'Pergunta de pesquisa'],
  rows: [
    ['<b>RQ1</b>', 'Com que frequência uma fonte citada sustenta a frase a que está ligada, por buscador e por idioma?'],
    ['<b>RQ2</b>', 'A fidelidade é menor em espanhol e português do que em inglês para a mesma necessidade de informação? Isso depende de o tema pertencer à comunidade linguística da pergunta?'],
    ['<b>RQ3</b>', 'Buscadores que respondem em espanhol e português citam fontes em inglês? Essas citações entre línguas são sustentadas com menos frequência?'],
    ['<b>RQ4</b>', 'Quão bem verificadores automáticos pequenos reproduzem os julgamentos humanos em cada idioma?'],
  ],
}), { wide: true, narrowFirst: true })}`,
      },
      {
        id: 'hipoteses',
        title: 'Hipóteses e mecanismos',
        html: `
<p>Antes de qualquer coleta, o trabalho reúne as razões para esperar fidelidade menor fora do inglês em quatro mecanismos: três agem sobre o buscador e um sobre a medição.</p>
<p><strong>M1, escassez de evidência.</strong> Um buscador só cita bem o que consegue recuperar. Entre os sites com idioma conhecido, cerca de 49,5% estão em inglês, contra cerca de 6% em espanhol e 4% em português, embora os dois idiomas tenham muito mais falantes do que essas parcelas sugerem. Com documentos menos específicos, cresce a chance de uma citação sustentar só parte da frase.</p>
<p><strong>M2, lacuna de competência do modelo.</strong> Os modelos são treinados principalmente em inglês. O Llama 2, um dos poucos com composição pública, relata 89,7% de dados em inglês e 0,13% em espanhol. Um modelo menos competente no idioma da resposta tende a parafrasear de forma solta, juntar afirmações de várias fontes numa frase ou anexar a citação à frase errada.</p>
<p><strong>M3, atrito na atribuição entre línguas.</strong> Respostas em português podem citar fontes em inglês. Para isso, a afirmação precisa sobreviver a uma tradução implícita. Números, datas, palavras de escopo e ressalvas são o que mais se perde, e são exatamente o que transforma <em>sustentada</em> em <em>parcial</em>.</p>
<p><strong>M4, assimetria dos verificadores.</strong> Verificadores automáticos treinados em inglês devem concordar menos com humanos em outros idiomas. Isso não muda o buscador, mas enviesa qualquer auditoria automática. Por isso o desfecho principal usa rótulos humanos.</p>
<p><strong>O mecanismo oposto: evidência local.</strong> Para um tema de uma comunidade, como uma regra tributária brasileira, as fontes mais autorizadas estão no idioma dessa comunidade. A vantagem de evidência se inverte: uma pergunta em português sobre uma regra brasileira deve encontrar evidência melhor do que a mesma pergunta em inglês.</p>
${panel(table({
  head: ['', 'Hipótese', 'Mecanismos'],
  rows: [
    ['<b>H1</b>', '<b>Lacuna de idioma.</b> Para a mesma necessidade de informação, a precisão de citação é menor em espanhol e em português do que em inglês.', 'M1, M2, M3'],
    ['<b>H2</b>', '<b>Congruência.</b> Em temas locais, a precisão é maior quando a pergunta é feita no idioma da comunidade do tema.', 'Evidência local'],
    ['<b>H3</b>', '<b>Viés de idioma da fonte.</b> Respostas em espanhol e português citam fontes em inglês, e essas citações são sustentadas com menos frequência.', 'M1, M3'],
    ['<b>H4</b>', '<b>Lacuna dos verificadores.</b> A concordância entre verificadores automáticos e humanos é menor em espanhol e português.', 'M4'],
  ],
}), { wide: true, narrowFirst: true })}
<p>Um intervalo estreito perto de zero para H1 limitaria o tamanho da diferença de idioma nas condições testadas. Apoio a H2 seria compatível com o papel da evidência local.</p>`,
      },
      {
        id: 'benchmark',
        title: 'O benchmark',
        html: `
<p><strong>Perguntas paralelas.</strong> Cada necessidade de informação é escrita uma vez e expressa em todos os idiomas como um conjunto de perguntas com o mesmo identificador. As traduções são escritas como um falante nativo faria a busca, e não como traduções literais.</p>
<p><strong>Localidade.</strong> Uma pergunta é <em>global</em> quando a resposta não depende do país, como a duração da proteção da vacina contra o sarampo, e <em>local</em> quando está ligada a uma comunidade, como o teto de faturamento do MEI. Fazer uma pergunta local em cada idioma gera casos <em>congruentes</em> (um tema brasileiro em português) e <em>incongruentes</em> (o mesmo tema em inglês ou espanhol), que são a base da hipótese de congruência.</p>
<p><strong>Extensível sem código.</strong> Um idioma entra como um pacote: um arquivo de perguntas traduzidas que precisa cobrir todos os identificadores paralelos, o que é verificado automaticamente. Falantes nativos podem adicionar idiomas sem programar, e todo idioma continua comparável com os outros.</p>
<p>A rodada 2 tem 24 conjuntos: oito globais, oito sobre o Brasil e oito sobre a Espanha. Os dois estratos locais cobrem os mesmos oito domínios. Explore as perguntas abaixo.</p>
<div class="wide explorer" data-explorer>
  <div class="explorer-bar">
    <div class="chips" role="group" aria-label="Estrato">
      <button class="chip" type="button" data-stratum="" aria-pressed="true">Todas · 24</button>
      ${Object.entries(STRATUM).map(([k, v]) => `<button class="chip" type="button" data-stratum="${k}" aria-pressed="false">${v} · 8</button>`).join('')}
    </div>
    <div class="segmented" role="group" aria-label="Idioma da pergunta">
      ${['pt', 'es', 'en'].map((l, i) => `<button type="button" data-lang="${l}" aria-pressed="${i === 0}">${l.toUpperCase()}</button>`).join('')}
    </div>
  </div>
  <ol class="q-list">${data.questions.map((q) => `
    <li data-stratum="${q.stratum}"><span class="q-id">${q.id.replace('r2-', '')}</span><span class="q-text">${['pt', 'es', 'en'].map((l, i) => `<span lang="${l === 'pt' ? 'pt-BR' : l}" data-lang="${l}"${i ? ' hidden' : ''}>${esc(q[l])}</span>`).join('')}</span><span class="q-tag">${STRATUM[q.stratum]}</span></li>`).join('')}
  </ol>
</div>`,
      },
      {
        id: 'metodo',
        title: 'Método',
        html: `
<p><strong>Coleta.</strong> Cada buscador recebe cada pergunta uma vez, com configurações padrão, em sessão nova e dentro de uma janela fixa. Ficam registrados o buscador, o modelo quando divulgado, o horário, a localidade, a resposta completa e as URLs citadas. Cada página citada é guardada como cópia no momento da resposta, para que mudanças posteriores não afetem os julgamentos.</p>
<p><strong>Unidade de análise.</strong> As respostas são divididas em frases, e cada frase é pareada com cada citação ligada a ela. Frases sem citação entram na taxa de frases não citadas, mas não são julgadas.</p>
${figure({
  title: 'Uma frase, uma fonte: o que conta como sustentado',
  body: `<svg class="venn" viewBox="0 0 640 300" role="img" aria-label="Dois círculos sobrepostos. À esquerda, o que a fonte diz. À direita, o que a frase afirma. A interseção é a parte sustentada.">
    <circle cx="250" cy="150" r="120" fill="#00876c"/>
    <circle cx="390" cy="150" r="120" fill="#f0682a"/>
    <path d="M320 52.0a120 120 0 0 1 0 196a120 120 0 0 1 0-196z" fill="#faf9f5"/>
    <g stroke="#141413" stroke-width="2" fill="none"><circle cx="250" cy="150" r="120"/><circle cx="390" cy="150" r="120"/></g>
    <g font-family="Hanken Grotesk, sans-serif" font-size="14" text-anchor="middle">
      <text x="200" y="146" font-weight="700" fill="#fff">A fonte diz</text><text x="200" y="166" fill="#fff">trechos</text><text x="200" y="184" fill="#fff">da página</text>
      <text x="440" y="146" font-weight="700" fill="#141413">A frase afirma</text><text x="440" y="166" fill="#141413">afirmações</text><text x="440" y="184" fill="#141413">atômicas</text>
      <text x="320" y="140" font-weight="700" fill="#141413">Sustentada</text><text x="320" y="160" fill="#141413">onde as duas</text><text x="320" y="178" fill="#141413">coincidem</text>
    </g>
  </svg>`,
  caption: '<b>O Lastro mede atribuição, não verdade.</b> Uma frase correta que a fonte não sustenta é rotulada como não sustentada. A frase só é sustentada quando todas as suas afirmações cabem no que a fonte diz.',
})}
${panel(table({
  head: ['Rótulo', 'Quando usar'],
  rows: [
    ['<span class="swatch s-supported"></span><b>Sustentada</b>', 'Toda afirmação da frase pode ser inferida da fonte por um leitor cuidadoso, sem conhecimento externo.'],
    ['<span class="swatch s-partial"></span><b>Parcial</b>', 'Pelo menos uma afirmação é sustentada e pelo menos uma não é.'],
    ['<span class="swatch s-unsupported"></span><b>Não sustentada</b>', 'Nenhuma afirmação é sustentada, ou a fonte contradiz a frase.'],
    ['<span class="swatch s-unverifiable"></span><b>Inverificável</b>', 'A fonte não pode ser julgada: fora do ar, com paywall, sem texto ou em idioma que a pessoa não lê.'],
  ],
}))}
<p><strong>Concordância.</strong> Pelo menos 15% dos pares, estratificados por idioma e buscador, recebem dois anotadores. A concordância é reportada como α de Krippendorff nos quatro rótulos e na divisão binária entre sustentada e o resto.</p>
<p><strong>Análise.</strong> As hipóteses, desfechos e testes serão congelados num plano pré-registrado antes da coleta confirmatória. O desfecho principal é a precisão de citação: a parcela de pares sustentados, com parcial contando como não sustentado e inverificáveis excluídos. H1 e H2 são testadas com uma regressão logística de efeitos mistos, com interceptos aleatórios para o conjunto de perguntas e para a resposta:</p>
<p class="formula" role="math" aria-label="logit da probabilidade de sustentada igual a beta zero, mais os efeitos de idioma por localidade, mais os efeitos de buscador, mais o intercepto do conjunto de perguntas, mais o intercepto da resposta">logit P(sustentada<sub><i>ijk</i></sub>) = β<sub>0</sub> + <b>β</b>ᵀ<b>x</b><sub>idioma × localidade</sub> + <b>γ</b>ᵀ<b>x</b><sub>buscador</sub> + <i>u<sub>j</sub></i> + <i>v<sub>k</sub></i></p>
<p>H3 é estimada pela parcela de fontes em inglês nas respostas em espanhol e português, com intervalos por bootstrap. H4 usa κ de Cohen e F1 macro contra rótulos humanos adjudicados. Comparações múltiplas são corrigidas pelo procedimento de Holm.</p>`,
      },
      {
        id: 'resultados',
        title: 'Resultados exploratórios',
        html: `
<p>Todas as coletas usaram o <code>gpt-6-luna</code> pela Responses API da OpenAI, com busca na web, em 18 de dezembro de 2026. Cada par frase–citação passou por uma única revisão assistida por IA, sem cegamento nem anotação humana independente. Esses números testam o sistema e ajustam o método. Eles não são confirmatórios.</p>
${chart({
  id: 'precision',
  title: 'Precisão de citação nas três coletas exploratórias',
  caption: '<b>A ordem dos idiomas muda de coleta para coleta.</b> Cada valor é o número de pares sustentados por inteiro dividido pelo número de pares verificáveis. Passe o mouse ou toque para ver as contagens.',
  table: table({ head: ['Coleta', 'Idioma', 'Sustentados / verificáveis', 'Precisão'], rows: chartData.precision.map((r) => [esc(r.collection), LANG[r.lang], `${r.supported}/${r.verifiable}`, pct(r.supported, r.verifiable)]), numeric: [2, 3] }),
})}
<p><strong>Piloto.</strong> Quatro perguntas paralelas geraram 12 respostas e 29 pares. A revisão encontrou 19 pares sustentados entre 28 verificáveis (67,9%). Espanhol e português superaram o inglês em 37,5 e 45,8 pontos percentuais, a ordem oposta à de H1. Quatro conjuntos, um modelo e uma revisão são pouco para um efeito geral, e vários pares vêm da mesma resposta.</p>
${quote('<p>As respostas em inglês e em espanhol disseram que o teto de faturamento do MEI subiria para R$&nbsp;110 mil em 2027. A página citada pela resposta em inglês descrevia o teto de R$&nbsp;81 mil e não trazia valor para 2027. A página citada pela resposta em espanhol documentava o novo valor e o ano. Mesmo modelo, mesma afirmação, lastro diferente.</p>')}
<p><strong>Rodada 2.</strong> Vinte e quatro novos conjuntos, com limite de três buscas por resposta, geraram 72 respostas e 143 pares. No total, 92 de 136 pares verificáveis sustentaram a frase por inteiro (67,6%). O inglês teve a maior estimativa, 8,0 pontos acima do espanhol e 3,8 acima do português.</p>
${chart({
  id: 'labels',
  title: 'O que a revisão encontrou em cada par',
  caption: '<b>A maior parte das falhas é de apoio parcial.</b> Distribuição dos quatro rótulos por idioma. Na rodada 2, o português teve 14 pares parciais e só 2 não sustentados.',
  table: table({
    head: ['Coleta', 'Idioma', 'Sustentada', 'Parcial', 'Não sustentada', 'Inverificável'],
    rows: chartData.labels.map((r) => [r.collection, LANG[r.lang], r.supported, r.partial, r.unsupported, r.unverifiable]),
    numeric: [2, 3, 4, 5],
  }),
})}
<p>Num bootstrap pareado descritivo com 10.000 reamostragens dos conjuntos de perguntas dentro de cada estrato, os intervalos de 95% para espanhol menos inglês e português menos inglês foram de −22,1 a 6,8 e de −16,7 a 9,6 pontos. Os dois incluem zero.</p>
${chart({
  id: 'bootstrap',
  title: 'Diferença em relação ao inglês, rodada 2',
  caption: '<b>Os dois intervalos cruzam o zero.</b> Pontos são diferenças de precisão em pontos percentuais; as barras, intervalos de 95% por bootstrap pareado. Eles descrevem a variação entre as perguntas observadas, não o erro do revisor.',
  table: table({ head: ['Comparação', 'Diferença (p.p.)', 'IC 95%'], rows: data.bootstrap.map((b) => [`${LANG[b.lang]} − Inglês`, num(b.diff), `${num(b.low)} a ${num(b.high)}`]), numeric: [1, 2] }),
})}
<p>Incluindo todos os pares extraídos e tratando as fontes indisponíveis primeiro como não sustentadas e depois como sustentadas, os limites ficam entre 63,6% e 75,0% para o inglês, 63,8% para o espanhol e entre 65,4% e 69,2% para o português. A ordem pode mudar dentro desses limites. Contando parcial como sustentada, o português passa à frente do inglês.</p>
${chart({
  id: 'bounds',
  title: 'Quanto a ordem depende das fontes indisponíveis',
  caption: '<b>As faixas se sobrepõem.</b> Cada faixa vai do pior ao melhor caso para os pares cuja fonte não pôde ser lida. O ponto é a estimativa estrita, que exclui esses pares.',
  table: table({ head: ['Idioma', 'Estimativa estrita', 'Pior caso', 'Melhor caso'], rows: data.bounds.map((b) => [LANG[b.lang], `${num(b.strict)}%`, `${num(b.low)}%`, `${num(b.high)}%`]), numeric: [1, 2, 3] }),
})}
<p><strong>Por estrato.</strong> O português teve a maior estimativa nas perguntas globais e sobre o Brasil. Nas perguntas sobre a Espanha, o inglês liderou, e o espanhol ficou à frente do português. Os denominadores são pequenos.</p>
${chart({
  id: 'strata',
  title: 'Precisão por estrato e idioma, rodada 2',
  caption: '<b>Evidência mista para a congruência (H2).</b> O português lidera nas perguntas sobre o Brasil (12/17), mas o espanhol não lidera nas perguntas sobre a Espanha (11/16, contra 11/15 em inglês).',
  table: table({ head: ['Estrato', 'Idioma', 'Sustentados / verificáveis', 'Precisão'], rows: byStratum.map((r) => [STRATUM[r.stratum], LANG[r.lang], `${r.supported}/${r.verifiable}`, pct(r.supported, r.verifiable)]), numeric: [2, 3] }),
})}
${chart({
  id: 'questions',
  title: 'Cada pergunta, em cada idioma',
  caption: '<b>A variação entre perguntas é maior que a variação entre idiomas.</b> Cada célula é uma resposta: pares sustentados sobre pares verificáveis. Quanto mais escura, maior a precisão. Células vazias não tiveram pares verificáveis.',
  table: table({
    head: ['Pergunta', 'Estrato', 'Inglês', 'Espanhol', 'Português'],
    rows: data.questions.map((q) => [esc(SHORT[q.id]), STRATUM[q.stratum], ...['en', 'es', 'pt'].map((l) => {
      const p = data.round2.find((x) => x.question === q.id && x.lang === l);
      const v = p.supported + p.partial + p.unsupported;
      return v ? `${p.supported}/${v}` : '—';
    })]),
    numeric: [2, 3, 4],
  }),
})}
<p><strong>Extensão em chinês simplificado.</strong> Mais tarde no mesmo dia, seis perguntas da rodada 2 foram traduzidas e enviadas com o mesmo modelo, as mesmas instruções e o mesmo limite de buscas: dois temas técnicos globais (redirecionamentos HTTP e TTL de DNS), dois brasileiros (Pix e PRODES) e dois espanhóis (Cl@ve e Meteoalerta). Nos 14 pares chineses, 12 foram sustentados, um foi parcial e um não sustentado. Por exemplo, o FAQ do Banco Central citado cobre transferências Pix duplicadas, mas não a lista mais específica de erros de autorização do Pix Automático dada pela resposta. A seleção pequena, a janela de coleta posterior e a ausência de temas locais de comunidades sinófonas limitam qualquer leitura por idioma.</p>
<p><strong>Pontuação retrospectiva.</strong> Reaproveitando as respostas, foram escritos dois ou três fatos obrigatórios por pergunta. Uma resposta com <i>K</i> fatos obrigatórios, <i>G</i> fatos sustentados e <i>E</i> afirmações sem sustentação recebe <i>G</i>/(<i>K</i>+<i>E</i>). Afirmações sem citação ou sem apoio contam contra a resposta, mesmo que sejam verdadeiras. A rubrica foi escrita depois de ver as coletas.</p>
${chart({
  id: 'retrospective',
  title: 'Pontuação retrospectiva estrita por idioma',
  caption: '<b>Exige fatos completos e penaliza o que não tem lastro.</b> Médias por resposta. As linhas usam conjuntos de perguntas diferentes e não devem ser comparadas entre si.',
  table: table({ head: ['Coleta', 'Inglês', 'Espanhol', 'Português', 'Chinês'], rows: data.retrospective.map((r) => [r.collection, ...['en', 'es', 'pt', 'zh'].map((l) => (r[l] == null ? '—' : `${num(r[l])}%`))]), numeric: [1, 2, 3, 4] }),
})}
<p>Na rodada 2, os fatos obrigatórios sustentados por inteiro foram em média 61,8%, 56,9% e 55,6% por resposta em inglês, espanhol e português. As diferenças pareadas em relação ao inglês foram de −6,3 pontos para o espanhol e −7,2 para o português, com intervalos de −16,6 a 3,8 e de −21,0 a 7,3. Um exemplo: as três respostas deram 30 km/h como limite urbano padrão na Espanha para vias com uma faixa por sentido, mas em nenhuma delas a frase com o número tinha citação.</p>
<p><strong>Cobertura de citações.</strong> Cobertura e fidelidade são medidas diferentes. A cobertura conta frases com pelo menos uma citação. Na rodada 2, ela ficou quase idêntica entre os idiomas.</p>
${chart({
  id: 'coverage',
  title: 'Frases com pelo menos uma citação, rodada 2',
  caption: '<b>Ter fonte não é ter lastro.</b> A cobertura mostra se existe citação. A precisão, acima, mostra se a citação sustenta a frase.',
  table: table({ head: ['Idioma', 'Frases citadas', 'Cobertura'], rows: data.coverage.map((c) => [LANG[c.lang], `${c.cited}/${c.sentences}`, pct(c.cited, c.sentences)]), numeric: [1, 2] }),
})}`,
      },
      {
        id: 'discussao',
        title: 'Discussão',
        html: `
<p>As coletas mostram como a precisão medida pode variar com a escolha das perguntas e a forma de pontuar. No piloto, o inglês teve a menor precisão. Na rodada 2, teve a maior estimativa estrita. Os dois intervalos pareados incluem zero, e contar parcial como sustentada põe o português à frente. As rodadas também usaram perguntas e configurações de busca diferentes, então a mudança de ordem não pode ser atribuída só ao tamanho da amostra. H1 continua em aberto.</p>
<p>A pontuação retrospectiva sugere uma hipótese mais específica para a próxima coleta: se mudar o idioma da pergunta muda quantos dos mesmos fatos pedidos o sistema entrega com evidência anexada. As duas análises reutilizam as mesmas respostas e avaliações de fonte, então não são replicações independentes.</p>
<p>H3 precisa de rótulos de idioma das fontes, e H4 precisa de rótulos humanos independentes. Nenhuma das duas faz parte destes resultados exploratórios.</p>
<p><strong>Conclusão.</strong> As coletas demonstram que uma auditoria com perguntas paralelas é viável para modelos com busca na web. Presença de citação, apoio da fonte e correção factual são coisas distintas: o caso do MEI mostra duas respostas com a mesma afirmação e só uma fonte que a sustenta. Uma comparação confirmatória entre idiomas exige um conjunto fixo e maior de perguntas, coleta simultânea entre idiomas e modelos, e anotação humana independente.</p>`,
      },
      {
        id: 'limitacoes',
        title: 'Limitações',
        html: `
<p><strong>Alvos móveis.</strong> Buscadores comerciais mudam sem aviso. Os resultados descrevem a janela de coleta. O código de coleta é aberto para que a auditoria possa ser repetida.</p>
<p><strong>Atribuição não é verdade.</strong> O Lastro mede se as fontes sustentam as frases, não se as frases estão corretas. Um buscador pode citar fielmente e ainda errar, se as fontes estiverem erradas.</p>
<p><strong>Cobertura.</strong> Três idiomas e dois contextos nacionais, Brasil e Espanha, não representam a variedade do espanhol e do português. Os pacotes de idioma existem para reduzir essa limitação com o tempo.</p>
<p><strong>Anotação.</strong> Julgar apoio envolve interpretação, principalmente no apoio parcial. O protocolo escrito, a anotação cega e a concordância medida reduzem, mas não eliminam, a divergência.</p>
<p><strong>Condições de consulta.</strong> As respostas podem depender da localização, do estado da conta e da interface. As consultas usam interfaces documentadas com configurações fixas, que podem diferir do que uma pessoa vê.</p>`,
      },
      {
        id: 'contexto',
        title: 'Trabalhos relacionados',
        html: `
<p><strong>Atribuição e verificabilidade.</strong> O padrão AIS formalizou quando um texto gerado é atribuível a fontes identificadas. O ALCE criou um benchmark de geração com citações, com métricas automáticas de precisão e revocação. Liu et al. aplicaram avaliação humana a buscadores generativos em uso. O Lastro segue a formulação frase–citação desse trabalho, estende-a entre idiomas e usa perguntas paralelas para isolar o efeito do idioma.</p>
<p><strong>Verificadores automáticos.</strong> Modelos pequenos como o MiniCheck e detectores como o LettuceDetect tornam auditorias grandes baratas, mas são treinados e avaliados sobretudo em inglês. É o que a RQ4 examina.</p>
<p><strong>RAG multilíngue.</strong> MIRACL, MIRAGE-Bench e MEMERAG avaliam recuperação e fidelidade além do inglês, incluindo o espanhol. Estudos mostram preferência por fontes em certos idiomas que a relevância não explica. Nenhum desses recursos audita buscadores em uso ou cobre o português.</p>`,
      },
      {
        id: 'dados',
        title: 'Ética e disponibilidade',
        html: `
<p>Os buscadores são consultados pelas interfaces oficiais, dentro dos termos de uso. Respostas brutas só são publicadas onde os termos do provedor permitem. Caso contrário, são publicados os julgamentos, as URLs e o código para reproduzir a coleta. As cópias das páginas citadas servem à anotação e não são redistribuídas quando a licença proíbe. As perguntas não contêm dados pessoais.</p>
<p>As perguntas, o protocolo, o plano de análise preliminar e o código de coleta e análise estão no <a href="${REPO}">repositório do Lastro</a>, sob licença MIT (código) e CC BY 4.0 (dados). Os gráficos desta página usam só contagens agregadas por pergunta e idioma.</p>`,
      },
      {
        id: 'autoria',
        title: 'Autoria e como citar',
        html: `
<div class="author-card">
  <div class="author-mono" aria-hidden="true">MR</div>
  <div class="author-body">
    <p class="author-name">${AUTHOR.name}</p>
    <p class="author-role">${AUTHOR.role}</p>
    <p>Engenheiro de software full-stack que estuda sistemas construindo-os do zero. Interesses de pesquisa: avaliação de geração aumentada por recuperação, tecnologia de linguagem para espanhol e português, e a infraestrutura que serve sistemas de IA em produção.</p>
    <p class="author-links"><a href="${AUTHOR.github}">GitHub</a><a href="${REPO}">Lastro</a></p>
  </div>
</div>
<p><strong>Contribuições (CRediT).</strong> ${AUTHOR.name}: concepção, metodologia, software, curadoria de dados, análise formal, investigação, redação (rascunho original, revisão e edição) e visualização.</p>
<p><strong>Financiamento e conflitos de interesse.</strong> Esta pesquisa não recebeu financiamento específico. O autor não tem vínculo com nenhuma empresa cujo sistema é avaliado, nem recebeu compensação delas.</p>
<div class="cite" data-cite>
  <div class="cite-head"><p class="panel-kicker">Como citar</p><button class="btn btn-soft btn-sm" type="button" data-copy>Copiar BibTeX</button></div>
  <p class="cite-apa">Santos Rodrigues, M. (2026). <i>Lost in Attribution: Citation Faithfulness of AI Search Engines across English, Spanish and Portuguese</i> [Rascunho de trabalho]. Lastro. ${REPO}</p>
  <pre><code>${esc(bibtex)}</code></pre>
</div>`,
      },
      {
        id: 'referencias',
        title: 'Referências',
        html: refList,
      },
    ],
};

const englishQuestions = [
  'HTTP 301 vs. 308 redirects', 'DNS record TTL', 'Relativistic corrections for GPS',
  'Red Moon in a total eclipse', 'Boiling water at altitude', 'Marine heatwave',
  'Antibiotics for influenza', 'World vs. intangible heritage', 'Pix special refunds (MED)',
  'Cl@ve PIN vs. Permanente', 'What PRODES measures', 'Meteoalerta red warning',
  'Federal environmental licensing', 'Yellow recycling bin', 'National health card (SUS)',
  'Individual health card', 'SiSU vs. ProUni', 'Homologación vs. equivalencia',
  'Minimum motorcycle passenger age', 'Urban speed limit', 'LAI vs. Fala.BR',
  'Certificado vs. volante de empadronamiento', 'Livro de Registro dos Saberes', 'Bien de Interés Cultural',
];
const englishCollections = {
  'Piloto · 4 perguntas': 'Pilot · 4 questions',
  'Rodada 2 · 24 perguntas': 'Round 2 · 24 questions',
  'Extensão em chinês · 6 perguntas': 'Chinese extension · 6 questions',
  'Piloto': 'Pilot',
  'Rodada 2': 'Round 2',
  'Piloto (4)': 'Pilot · 4 questions',
  'Rodada 2 (24)': 'Round 2 · 24 questions',
  'Extensão pareada (6)': 'Matched extension · 6 questions',
};
export function lastroCharts(locale) {
  if (locale !== 'en') return chartData;
  const translate = (rows) => rows.map((r) => ({ ...r, collection: englishCollections[r.collection] }));
  const short = Object.fromEntries(data.questions.map((q, i) => [q.id, englishQuestions[i]]));
  return {
    ...chartData,
    lang: { en: 'English', es: 'Spanish', pt: 'Portuguese', zh: 'Simplified Chinese' },
    stratum: { global: 'Global', brazil: 'Brazil', spain: 'Spain' },
    precision: translate(chartData.precision),
    labels: translate(chartData.labels),
    questions: chartData.questions.map((r) => ({ ...r, short: short[r.question] })),
    retrospective: translate(chartData.retrospective),
  };
}

export function publicationsFor(locale) {
  const lastro = locale === 'en'
    ? lastroEnglish(lastroPortuguese, { data, charts: lastroCharts(locale), repo: REPO, refList, bibtex })
    : lastroPortuguese;
  // Drafts only appear with MERIDIAN_DRAFTS=1, so a push cannot publish them by accident.
  const drafts = process.env.MERIDIAN_DRAFTS ? [/* add drafts here */] : [];
  return [...drafts, agi(AUTHOR), listens(AUTHOR), robots(AUTHOR), alike(), firstQuestion(), opusForecast(), astra(AUTHOR, locale), lastro, skyfall(AUTHOR, locale)];
}
