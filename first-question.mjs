const story = 'https://www.cs.utoronto.ca/~gamvrosi/thelastq.html';
const ibm = 'https://www.ibm.com/history/ramac';
const iea = 'https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary';
const report = 'https://cdn.openai.com/gpt-5-system-card.pdf#page=14';
const kepler = 'https://arxiv.org/abs/1712.05044';
const nasa = 'https://science.nasa.gov/universe/exoplanets/discovery-of-eight-planets-makes-alien-system-the-first-to-tie-with-our-solar-system/';
const qa = 'https://openai.com/index/why-language-models-hallucinate/';

function wager(pt) {
  const rows = [['gpt-5-thinking-mini',22,26,52],['o4-mini',24,75,1]];
  return `<figure class="wager">
    <figcaption><strong>${pt?'Tabela':'Table'} 1.</strong> SimpleQA · ${pt ? 'Sem acesso à web' : 'Without web access'}</figcaption>
    <table>
      <thead><tr><th>${pt?'Modelo':'Model'}</th><th>${pt?'Acertos':'Right'}</th><th>${pt?'Erros':'Wrong'}</th><th>${pt?'Abstenções':'Abstained'}</th></tr></thead>
      <tbody>${rows.map(([name,r,w,a])=>`<tr><th scope="row">${name}</th><td>${r}%</td><td>${w}%</td><td>${a}%</td></tr>`).join('')}</tbody>
    </table>
    <small>${pt?'Percentuais sobre todas as perguntas. Taxas arredondadas.':'Share of all questions. Rounded rates.'} <a href="${report}">OpenAI, 2025</a></small>
    <p class="answered">${pt?'Entre as perguntas que receberam resposta, o gpt-5-thinking-mini acertou cerca de <strong>45,8%</strong> (22 de 48). O o4-mini acertou <strong>24,2%</strong> (24 de 99). Os dois modelos podem ter respondido a conjuntos diferentes de perguntas.':'Of the questions it answered, gpt-5-thinking-mini got about <strong>45.8%</strong> right (22 of 48). For o4-mini the figure was <strong>24.2%</strong> (24 of 99). Each model answered a different share of the questions.'}</p>
  </figure>
  <figure class="wager payoff">
    <figcaption><strong>${pt?'Figura':'Figure'} 1.</strong> ${pt?'Saldo em dólares por 100 perguntas':'Dollar balance per 100 questions'}</figcaption>
    <div class="balance">${rows.map(([name,r,w])=>`<span>${name} <b data-right="${r}" data-wrong="${w}"></b></span>`).join('')}</div>
    <svg viewBox="0 0 480 238" role="img" aria-label="${pt?'O saldo do o4-mini começa em 120 dólares e cai mais rápido que o do gpt-5-thinking-mini, que começa em 110. As linhas se cruzam em 20,4 centavos por erro.':'o4-mini starts at 120 dollars and falls faster than gpt-5-thinking-mini, which starts at 110. They cross at 20.4 cents per error.'}">
      ${[40,60,80,100,120].map(n=>`<path d="M45 ${20+(120-n)*2}h400" stroke="#d4cbb9"/><text x="37" y="${25+(120-n)*2}" text-anchor="end">${n}</text>`).join('')}
      ${[0,25,50,75,100].map(n=>`<text x="${45+n*4}" y="204" text-anchor="middle">${n}¢</text>`).join('')}
      <text x="245" y="231" text-anchor="middle">${pt?'Custo por erro':'Cost per error'}</text>
      ${rows.map(([,r,w],i)=>`<path d="M45 ${20+(120-r*5)*2}l400 ${w*2}" stroke="${i?'#ab4018':'#171410'}" stroke-width="2.8"/>`).join('')}
      <path d="M${45+4000/49} 51V180" stroke="#796a53" stroke-dasharray="4 4"/>
      <text x="138" y="152">${pt?'20,4¢':'20.4¢'}</text>
      <g class="markers" visibility="hidden"><circle fill="#171410" r="6"/><circle fill="#ab4018" r="5"/></g>
    </svg>
    <div class="stakes" hidden>
      <label for="loss">${pt?'Custo de cada erro':'Cost of each error'} <output id="price" for="loss"></output></label>
      <input type="range" min="0" max="100" value="0" step="1" id="loss">
      <output id="winner" for="loss"></output>
    </div>
    <small>${pt?'Simulação do Meridian. US$ 5 por acerto. Conferir e se abster não custam nada aqui. A virada de um centavo ilustra a regra de pontuação com taxas arredondadas.':'Meridian simulation. $5 per correct answer. Checking and abstaining cost nothing here. The one-cent reversal illustrates the scoring rule with rounded rates.'} <a href="${qa}">OpenAI, 2025</a></small>
  </figure>`;
}

export default function firstQuestion(pt=false) {
  const grid = `<figure class="power"><img src="../../assets/first-grid.webp" width="1774" height="887" loading="lazy" alt="${pt?'Linhas de transmissão ligam uma usina hidrelétrica a fileiras de servidores.':'Transmission lines run from a hydroelectric dam to rows of servers.'}"><figcaption>${pt?'Uma das muitas rotas possíveis da eletricidade até uma resposta. Ilustração conceitual.':'One of many possible routes electricity can take to an answer. Conceptual illustration.'}</figcaption></figure>`;
  const tape = `<blockquote class="printout">${pt?'Dados insuficientes para uma resposta significativa.':'Insufficient data for meaningful answer.'}</blockquote>`;
  return {
    slug:'prima-quaestio', date:'2026-12-20', layout:'essay', lang:pt?'pt-BR':'en',
    title:pt?'A primeira pergunta':'The First Question', kind:pt?'Ensaio':'Essay',
    topics:['AI evaluation','History of computing'], authors:[{name:'Meridian',type:'Organization'}],
    cover:'first-question.webp',
    summary:pt?'Setenta anos após A última pergunta, de Isaac Asimov, o que uma máquina deveria fazer depois de dizer “não sei”?':'Seventy years after Isaac Asimov’s The Last Question, what should a machine do after it says “I don’t know”?',
    sections: pt ? [
      {id:'paper',title:'Na manhã seguinte',html:`
        <p>Na manhã seguinte à primeira conversa sobre o fim do Universo, os dois homens que fizeram a pergunta já tinham esquecido o assunto.</p>
        <p>É assim que termina a primeira cena de <a href="${story}"><i>A última pergunta</i></a>, conto que Isaac Asimov publicou em 1956. Alexander Adell e Bertram Lupov trabalham no Multivac, um computador tão grande que, para conversar a sós, os dois conseguem se esconder numa de suas câmaras subterrâneas. Estão bebendo. Há cinco dólares em jogo.</p>
        <p>Faz uma semana que a Terra inteira funciona com energia solar. Adell acha que a humanidade tem energia para sempre. Lupov quer saber o que o amigo entende por <i>sempre</i>. O Sol também se consome. A certa altura da discussão, Adell recorre ao computador. Haveria como reverter, em grande escala, o aumento da entropia no Universo?</p>
        ${tape}
        <p>Setenta anos depois, podemos levar a mesma pergunta a um modelo de linguagem. Ele pode explicar a segunda lei da termodinâmica, descrever o destino provável do Sol e até reconhecer o conto. É uma boa maneira de perceber quanto avançamos na arte de conversar com computadores. Para perceber a distância que ainda nos separa do Multivac, vale acompanhar o que acontece depois que os dois homens vão embora.</p>`},
      {id:'machine',title:'Quem traduz a pergunta',html:`
        <p>Asimov situa a aposta em 2061. Mesmo nessa data, Adell ainda precisa converter a discussão em símbolos e operações que a máquina aceite. Os técnicos também fazem o caminho de volta, traduzindo as respostas do Multivac para o resto da humanidade.</p>
        <p>Em 2026, boa parte desse trabalho pode acontecer na própria conversa. Experimente perguntar a um assistente quanto tempo de Sol ainda temos. Um astrônomo e alguém prestes a estender roupa no varal podem digitar exatamente a mesma frase. A escolha entre bilhões de anos e quarenta minutos depende do que o sistema sabe a seu respeito ou do que ele se dispõe a perguntar antes de responder.</p>
        <p>Antes mesmo de <a href="../una-voce/#ear">nos emprestar uma palavra</a>, a máquina já pode ter escolhido qual das nossas perguntas vai responder.</p>
        <details id="power" class="power-note"><summary>Nota ilustrada · O custo físico de uma resposta</summary>
        ${grid}
        <p>Na nave da segunda cena de Asimov, o pai se orgulha de ter um computador mais complexo que o antigo Multivac. Visto da poltrona de casa, o nosso também encolheu. Da janela de uma subestação elétrica, a história é outra.</p>
        <p>A <a href="${iea}">Agência Internacional de Energia</a> estima que os centros de dados consumiram 485 terawatts-hora em 2025. A projeção central para 2030 chega a 950, cerca de 3% da demanda mundial de eletricidade. Isso inclui outros serviços além da IA. Quanto custa manter uma pergunta em aberto depende, entre outras coisas, de quantas vezes o sistema volta aos dados para tentar respondê-la.</p>
        </details>`},
      {id:'bet',title:'Os cinco dólares',html:`
        <p>Ao longo do conto, as gerações de computadores ganham capacidades extraordinárias. A resposta sobre a entropia continua quase a mesma. Se o único critério de progresso fosse o número de vezes em que a máquina acertou aquela pergunta, durante trilhões de anos o placar ficaria em zero.</p>
        <p>Quantos pontos vale admitir que não se sabe? Em 2025, a OpenAI publicou uma <a href="${report}">comparação no SimpleQA</a>, um teste de perguntas factuais curtas. Os modelos responderam sem acesso à web. Havia uma resposta de referência para cada pergunta. Isso permite separar os acertos, os erros e as ocasiões em que o modelo evitou dar uma resposta específica.</p>
        <p>Voltemos aos cinco dólares de Adell e Lupov. A máquina ganha cinco dólares por acerto. Se ela se abstém, o saldo fica como está. Quanto você cobraria por um erro?</p>
        ${wager(true)}
        <p>A cada cem perguntas, nas proporções arredondadas da tabela, o o4-mini acerta duas a mais e erra 49 a mais. A vinte centavos por erro, termina vinte centavos à frente. A vinte e um, fica 29 centavos atrás.</p>
        <p>Um pesquisador que procura pistas num arquivo talvez aceite verificar dezenas de nomes em troca de duas boas pistas a mais. Para quem vai mandar gravar um nome em pedra, um único erro pode consumir todo o orçamento.</p>`},
      {id:'scope',title:'Um planeta no arquivo',html:`
        <p>Na nossa tabela, o trabalho da máquina termina quando ela diz que não sabe. No conto de Asimov, é aí que começa.</p>
        <p>No SimpleQA alguém já conhece a resposta. Mas como se procura uma coisa que ninguém sabe se existe?</p>
        <p>Em 1956, o <a href="${ibm}">IBM 305 RAMAC</a> já permitia consultar um registro de estoque sem percorrer todos os anteriores. Era uma maneira extraordinariamente rápida de chegar a uma informação que alguém já tivera o trabalho de guardar.</p>
        <p>O que faltava ao Multivac? Talvez fosse preciso observar o Universo por mais tempo. Talvez a resposta já estivesse nos registros, à espera de alguém que soubesse o que procurar.</p>
        <p>Em 2017, Christopher Shallue e Andrew Vanderburg voltaram às medições de brilho do telescópio espacial Kepler. Quando um planeta passa diante de uma estrela, visto daqui, a luz que nos chega diminui um pouco. Nos registros do telescópio, uma queda discreta pode se confundir com ruído.</p>
        <p>Os pesquisadores treinaram uma rede neural para reconhecer sinais de trânsito planetário. Procuraram sinais fracos em <a href="${nasa}">670 sistemas</a> onde já se conheciam vários planetas. Entre os candidatos que a rede destacou, os autores <a href="${kepler}">validaram estatisticamente dois novos planetas</a>. Um deles era o oitavo conhecido em torno da estrela Kepler-90.</p>
        <p>O telescópio já havia registrado a passagem daquele planeta. Na ficha de estoque do RAMAC, alguém havia escrito o nome do que procurávamos. No arquivo do Kepler, o oitavo planeta estava guardado como uma pequena falta de luz.</p>
        <p>Entre a observação e a descoberta, alguém preservou as medições, alguém teve a ideia de procurar de novo e alguém assumiu a responsabilidade de verificar o resultado. Asimov reúne essas tarefas numa única linhagem de máquinas. Por aqui, elas atravessam instituições, equipes e gerações de instrumentos.</p>`},
      {id:'child',title:'O tempo de uma pergunta',html:`
        <p>Há uma conversa breve perto do fim de <i>A última pergunta</i>. A humanidade quer saber quando AC terá dados suficientes. Nem essa previsão a máquina consegue fazer. Então lhe perguntam se vai continuar trabalhando no problema. Dessa vez, ela sabe responder. Vai.</p>
        <p>É uma promessa fácil de perder de vista diante do que vem depois. AC encontra a solução quando já não existe ninguém a quem comunicá-la. A criação de um novo Universo é a maneira que Asimov encontra de fazer a máquina demonstrar a resposta.</p>
        <p>Para quem projeta um assistente hoje, a promessa anterior já dá bastante trabalho. Imagine que, em 2016, você tivesse perguntado se havia um oitavo planeta em torno de Kepler-90. Conhecíamos sete. Em dezembro de 2017, enfim, alguém poderia responder que sim. Para avisar você, o sistema precisaria saber que a pergunta ainda lhe interessava, reconhecer a importância do novo estudo e ter sua autorização para guardar a consulta. Talvez você só quisesse terminar uma tarefa da escola.</p>
        <p>Na pesquisa científica, podemos querer que uma pergunta sobreviva até a quem a formulou. Numa conversa particular, podemos ter bons motivos para querer que ela desapareça assim que fechamos a janela. À medida que delegamos investigações mais longas aos computadores, decidir o que eles devem esquecer passa a ser tão importante quanto decidir o que vale a pena conservar.</p>
        <p>Adell e Lupov puderam esquecer a aposta já na manhã seguinte. Asimov lhes concedeu o privilégio de viver num universo em que alguém continuaria pensando nela.</p>`},
    ] : [
      {id:'paper',title:'The morning after',html:`
        <p>By the morning after the first conversation about the end of the universe, both men who had raised the question had forgotten all about it.</p>
        <p>So ends the opening scene of <a href="${story}"><i>The Last Question</i></a>, a story Isaac Asimov published in 1956. Alexander Adell and Bertram Lupov work on Multivac, a computer so large that when the two men want a little privacy they can hide in one of its underground chambers. They have been drinking. Five dollars are at stake.</p>
        <p>For a week now the whole Earth has been running on sunlight. Adell thinks humanity has enough energy to last forever. Lupov wants to know what his friend means by <i>forever</i>. The sun, too, is burning through its fuel. Eventually Adell puts the matter to the computer. Is there a way to reverse the increase in the entropy of the universe on a grand scale?</p>
        ${tape}
        <p>Seventy years later we can put the same question to a language model. It can explain the second law of thermodynamics, describe the likely fate of the sun and perhaps even recognise the story. It’s a good way to appreciate how far we’ve come in the art of talking to computers. To get a sense of the distance still to go, it helps to follow what happens after the two men leave.</p>`},
      {id:'machine',title:'Who translates the question?',html:`
        <p>Asimov sets the wager in 2061. Even then, Adell has to convert a drinking argument into symbols and operations the machine will accept. The technicians also do the work in reverse, translating Multivac’s answers for the rest of humanity.</p>
        <p>In 2026 much of that work can take place in the conversation itself. Try asking an assistant how much sun we have left. An astronomer and someone about to hang out the washing might type precisely the same words. The choice between billions of years and forty minutes depends on what the system knows about you, or what it’s prepared to ask before it answers.</p>
        <p>Even before it <a href="../una-voce/#ear">lends us a word</a>, the machine may have decided which of our questions to answer.</p>
        <details id="power" class="power-note"><summary>Illustrated note · The physical cost of an answer</summary>
        ${grid}
        <p>In Asimov’s second scene, a father takes pride in having a computer aboard his ship more complex than the old Multivac. From an armchair at home, our computers seem to have shrunk too. The view from an electrical substation is rather different.</p>
        <p>The <a href="${iea}">International Energy Agency</a> estimates that data centres used 485 terawatt-hours in 2025. Its central projection for 2030 is 950, about 3% of global electricity demand. These figures include services besides AI. The cost of keeping one question open depends, among other things, on how often the system goes back to the data to try to answer it.</p>
        </details>`},
      {id:'bet',title:'The five dollars',html:`
        <p>Successive generations of computers acquire extraordinary abilities in the story. Their answer about entropy hardly changes. If we measured progress by the number of times the machine got that question right, the score would stand at zero for trillions of years.</p>
        <p>How do we score an admission of uncertainty today? In 2025 OpenAI published a <a href="${report}">comparison on SimpleQA</a>, a test of short factual questions. The models answered without web access. Each question had a reference answer, making it possible to distinguish correct responses, errors and occasions when a model declined to give a specific answer.</p>
        <p>Let’s put Adell and Lupov’s five dollars back on the table. The machine earns five dollars for a correct answer. An abstention leaves its balance untouched. How much would you charge for a mistake?</p>
        ${wager(false)}
        <p>Per hundred questions, using the rounded rates in the table, o4-mini gets two more right and 49 more wrong. At twenty cents a mistake it finishes twenty cents ahead. At twenty-one it falls twenty-nine cents behind.</p>
        <p>A researcher hunting for leads in an archive might happily check dozens of names for the sake of two extra leads. For someone about to have a name cut into stone, a single error might exhaust the budget.</p>`},
      {id:'scope',title:'A planet in the archive',html:`
        <p>In our table, the machine’s work ends the moment it says it doesn’t know. In Asimov’s story, that’s where the work begins.</p>
        <p>In SimpleQA somebody already knows the answer. How do you search for something nobody knows is there?</p>
        <p>In 1956 the <a href="${ibm}">IBM 305 RAMAC</a> could retrieve an inventory record without going through all the entries that came before it. It was an extraordinarily quick way to reach a piece of information somebody had taken the trouble to keep.</p>
        <p>What was Multivac missing? Perhaps it needed to observe the universe a little longer. Perhaps the answer was already in the records, waiting for somebody who knew what to look for.</p>
        <p>In 2017 Christopher Shallue and Andrew Vanderburg went back to measurements of starlight made by the Kepler space telescope. When a planet passes in front of a star as seen from Earth, the light reaching us dims a little. In the telescope’s records a slight dip can be hard to distinguish from noise.</p>
        <p>The researchers trained a neural network to recognise the signals of planetary transits. They looked for faint signals in <a href="${nasa}">670 systems</a> already known to have several planets. Among the candidates the network singled out, the authors <a href="${kepler}">statistically validated two new planets</a>. One was the eighth known planet around the star Kepler-90.</p>
        <p>The telescope had already recorded the passage of that planet. On the RAMAC inventory record somebody had written down the name of the thing we wanted. In the Kepler archive the eighth planet was filed away as a little missing light.</p>
        <p>Between observation and discovery, someone kept the measurements, someone thought to look again and someone took responsibility for checking the result. Asimov entrusts those duties to a single line of machines. Here they pass among institutions, research groups and generations of instruments.</p>`},
      {id:'child',title:'The lifetime of a question',html:`
        <p>There is a brief exchange near the end of <i>The Last Question</i>. Humanity wants to know when AC will have enough data. Even that estimate is beyond the machine. Then they ask whether it will keep working on the problem. This time it has an answer. It will.</p>
        <p>It’s easy to lose sight of that promise in the light of what follows. AC finds the solution when there is nobody left to tell. The creation of a new universe is Asimov’s way of letting the machine demonstrate its answer.</p>
        <p>For anyone designing an assistant today, the earlier promise is quite a challenge in itself. Suppose you had asked in 2016 whether Kepler-90 had an eighth planet. We knew of seven. In December 2017 somebody could finally have told you yes. To let you know, the system would need to know you still cared, recognise the significance of the new paper and have your permission to keep the query. Perhaps you were just trying to finish your homework.</p>
        <p>In science we may want a question to outlive the person who asked it. In a private conversation we may have good reason to want it gone the moment we close the window. As we entrust computers with longer investigations, deciding what they should forget becomes as important as deciding what deserves to be kept.</p>
        <p>Adell and Lupov could afford to forget the bet by morning. Asimov gave them the privilege of living in a universe where someone would go on thinking about it.</p>`},
    ],
  };
}

export function questionBody(p, related, sections, chevron) {
  const pt = p.lang==='pt-BR';
  const menu = p.sections.map(({id,title},i)=>`<li><a href="#${id}"><span class="n">0${i+1}</span><span>${title}</span></a></li>`).join('');
  const contents = pt?'Neste ensaio':'In this essay';
  return `<main id="content"><article class="first">
    <header class="r-head">
      <div class="edition">${pt?'Ensaio de pesquisa · 20 dez. 2026':'Research essay · 20 Dec 2026'}
      <a class="essay-language" href="../../${pt?'essays':'ensaios'}/${p.slug}/index.html?lang=${pt?'en':'pt-BR'}" hreflang="${pt?'en':'pt-BR'}">${pt?'English':'Português'}</a></div>
      <h1>${p.title}</h1>
      <p>${p.summary.replace(pt?'A última pergunta':'The Last Question','<i>$&</i>')}</p>
      <img src="../../assets/covers/${p.cover}" width="1672" height="941" fetchpriority="high" alt="${pt?'Dois homens diante de um Multivac monumental. A tira de filme chega até o leitor.':'Two men at the foot of a monumental Multivac. A strip of paper reaches the reader.'}">
    </header>
    <nav class="secbar" aria-label="${contents}"><details class="secbar-inner">
      <summary><span class="secbar-num">01</span><span class="secbar-title">${p.sections[0].title}</span>${chevron}</summary>
      <ol>${menu}</ol></details></nav>
    <div class="r-grid">
      <nav class="r-toc" aria-label="${contents}"><ol>${menu}</ol></nav>
      <div class="r-main post">${sections}
        <details class="sources"><summary>${pt?'Autoria, fontes e método':'Authorship, sources &amp; method'}</summary>
        ${pt?`
          <h3>Autoria</h3>
          <p>Matheus Rodrigues propôs o ensaio e a comparação com Asimov e orientou a direção visual. O Codex, da OpenAI, pesquisou as fontes, redigiu as duas versões, fez os cálculos e implementou a página. Ilustrações geradas com a ferramenta de imagens da OpenAI.</p>
          <h3>Fontes e método de análise</h3>
          <p>Isaac Asimov, <a href="${story}">A última pergunta</a> (1956). A aposta e a energia solar estão na primeira cena. O Microvac aparece na segunda. A promessa de AC e a solução estão nas cenas finais. A tradução da mensagem é livre.</p>
          <p><a href="${ibm}">IBM, RAMAC</a>, acesso direto aos registros. <a href="${iea}">AIE, Key Questions on Energy and AI</a> (2026), resumo executivo, projeção central mundial. As imagens são interpretações artísticas.</p>
          <p><a href="${report}">OpenAI, <i>GPT-5 System Card</i></a> (2025), tabela 8, e <a href="${qa}">Why language models hallucinate</a>. Selecionamos a dupla comparada pela OpenAI. Saldo em dólares por cem perguntas = 5 × acertos − multa × erros. O empate ocorre em 10/49 de dólar por erro, cerca de 20,4 centavos. Os valores publicados são arredondados. Um centavo ilustra a regra de pontuação, sem demonstrar uma diferença estatística entre modelos. As frações condicionais usam acertos divididos pela soma de acertos e erros. Os modelos podem responder a perguntas diferentes. Não isolamos calibração, instruções, treinamento ou orçamento de raciocínio. A aposta supõe custo zero para conferir respostas e para ficar sem resposta.</p>
          <p>O Meridian calculou os saldos com base nas taxas publicadas sem executar os modelos. A busca em dados do Kepler é descrita por <a href="${kepler}">Shallue e Vanderburg, <i>Identifying Exoplanets with Deep Learning</i> (preprint, 2017)</a>. O assistente que acompanha a pergunta ao longo dos anos é uma hipótese.</p>
`:`
          <h3>Authorship</h3>
          <p>Matheus Rodrigues proposed the essay and the comparison with Asimov and directed the visual approach. OpenAI Codex researched the sources, wrote both versions, calculated the scores and built the page. Illustrations generated with OpenAI’s image tool.</p>
          <h3>Sources and analytical method</h3>
          <p>Isaac Asimov, <a href="${story}">The Last Question</a> (1956). The wager and solar power appear in the opening scene. Microvac appears in the second. AC’s promise and the solution are in the closing scenes.</p>
          <p><a href="${ibm}">IBM, RAMAC</a>, random access to records. <a href="${iea}">IEA, Key Questions on Energy and AI</a> (2026), executive summary, central global projection. Both illustrations are artistic interpretations.</p>
          <p><a href="${report}">OpenAI, <i>GPT-5 System Card</i></a> (2025), table 8, and <a href="${qa}">Why language models hallucinate</a>. We used the pair OpenAI compared. Balance in dollars per hundred questions = 5 × correct − penalty × errors. The tie falls at 10/49 of a dollar per error, about 20.4 cents. The published rates are rounded. The penny illustrates the scoring rule and cannot establish a statistically significant difference between models. Conditional accuracy divides correct answers by correct answers plus errors. This comparison cannot isolate calibration, prompting, training or reasoning budgets. The wager assumes checking answers and going without an answer are both free.</p>
          <p>Meridian rescored published results without running the models. See <a href="${kepler}">Shallue and Vanderburg, <i>Identifying Exoplanets with Deep Learning</i> (preprint, 2017)</a> for the Kepler search. The assistant following a question over the years is hypothetical.</p>
`}
        </details>
      </div>
      <aside class="r-aside">${related}</aside>
    </div>
  </article></main>`;
}
