export function portugueseEssay(history, vocabulary) {
  return {
    lang: 'pt-BR', title: 'E então nós falávamos igual',
    summary: 'Quando ouvimos as mesmas palavras em duas vozes, como saber quem falou primeiro? Um ensaio a partir de quinze anos de pesquisa biomédica.',
    sections: [
      { id: 'echo', html: `
        <p>Nós nos lembramos do que aconteceu ao rapaz que viu o próprio rosto na água. É fácil esquecer que, pouco antes, no meio da mata, ele ouviu as próprias palavras na boca de outra pessoa.</p>
        <p>No terceiro livro das <i>Metamorfoses</i>, de Ovídio, Narciso perdeu os companheiros de vista. Grita para saber se há alguém ali. Alguém responde. Ele a chama para perto. Ela o chama para perto.</p>
        <p>Seu nome é Eco. Juno lhe deixou uma liberdade curiosa. Em qualquer conversa, Eco pode ter a última palavra. Só não pode ter a primeira.</p>
        <p>Há um instante na mata em que os dois usam a mesma palavra e esperam coisas muito diferentes. Daqui a pouco voltaremos a esse instante. Por ora, imagine que você chegou um segundo atrasado. Entre as árvores, ouve uma voz, nítida e sozinha. O que você precisaria saber para dizer se ouviu um eco?</p>` },
      { id: 'verb', title: 'Um verbo', html: `
        <p>Na internet, quase sempre chegamos um segundo atrasados. A frase está lá. Da conversa que veio antes, nem sinal.</p>
        <p>Tomemos o verbo inglês <i lang="en">delve</i>. Significa cavar. Mesmo quando ganha o sentido de investigar a fundo, ainda se sente nele um pouco do esforço da escavação. Um estudioso se debruça sobre uma coleção de cartas. Uma criança, de colher em punho, faz quase o mesmo diante de um monte de areia molhada. Nos resumos de artigos médicos, onde o espaço é precioso e o leitor tem certa pressa de ir ao fundo da questão, o verbo levava uma vida sossegada.</p>
        <p>Em 2010, apareceu em 21 dos 643.749 resumos daquele ano na base de dados reunida por Dmitry Kobak e seus colegas. Doze anos depois, apareceu em 276. Mesmo descontando o crescimento da base, a palavra já vinha ganhando terreno havia anos quando o ChatGPT chegou ao público.</p>
        ${history}
        <p>Em 2024, a contagem chegou a 2.834. A base também havia crescido. Em 2022, de cada dez mil resumos, pouco mais de dois continham <i>delve</i>. Em 2024, eram quase vinte. A palavra que levara doze anos para chegar a dois levou mais dois para chegar a vinte.</p>
        <p>No Meridian, quisemos saber se era comum uma palavra tão rara crescer tanto. Reunimos os 2.095 termos formados apenas pelas letras de <i>a</i> a <i>z</i> que apareciam em 250 a 300 resumos em 2022. Para cada um, dividimos a frequência relativa de 2024 pela de 2022 e ordenamos os resultados. A mediana foi de 0,995. Com 9,72, <i>delve</i> ficou em primeiro lugar.</p>
        <p>Tivemos o privilégio de escolher os competidores já sabendo em qual deles estávamos de olho. Quando ampliamos a faixa para 200 a 350 resumos, dois termos passaram à frente. Eram <i>showcasing</i> e <i>meticulously</i>. Nesse grupo, <i>delve</i> ficou em terceiro entre 6.366.</p>
        ${vocabulary}
        <p>Em mil resumos de 2024 escolhidos ao acaso, esperaríamos encontrar uns 998 sem <i>delve</i>. Digamos que você abra um dos outros dois. Quanto a presença da palavra aumenta a chance de o autor ter recorrido a um chatbot? Precisaríamos saber quantos autores em condições semelhantes recorreram a um e com que frequência a palavra apareceu com e sem essa ajuda. A tabela não tem uma coluna que diga quem estava na sala.</p>` },
      { id: 'ear', title: 'De ouvido', html: `
        <p>Depois de uma manhã conversando com um chatbot, uma pesquisadora fecha o computador e pega o caminho mais longo de volta ao laboratório. Na escada, um colega pergunta como vai o artigo. Ela responde com uma frase que acabou de inventar. Uma palavra vem fácil. Passou a manhã inteira diante dos seus olhos.</p>
        <p>Hiromu Yakura e seus colegas foram procurar no ar vestígios desse trânsito. Em 824.634 episódios de podcast selecionados por conterem conversas espontâneas, observaram um aumento abrupto no uso de palavras que o ChatGPT emprega com frequência, entre elas <i>delve</i> e <i>meticulous</i>. Claro que um microfone também capta a voz de quem lê o que está na tela.</p>
        <p>Num experimento pré-registrado, 496 pessoas participaram de um jogo. Tinham de descobrir, entre várias imagens, qual delas um chatbot descrevia. Sem que os participantes soubessem, os pesquisadores haviam instruído o chatbot a escolher, entre duas palavras possíveis, uma em particular. Depois de cada palpite, os participantes também descreviam a imagem em voz alta.</p>
        <p>Vieram três minutos de contas e exercícios visuais. Quando o jogo recomeçou, as imagens eram outras. O chatbot havia saído de cena. Agora cabia aos participantes descrever as imagens em voz alta como se outra pessoa fosse tentar reconhecê-las.</p>
        <p>Em 58% das descrições apareceu a palavra que o chatbot tinha usado. A alternativa apareceu em 23%. Era possível usar as duas ou nenhuma delas. Quanto tempo dura o efeito depois daqueles três minutos é uma pergunta em aberto.</p>
        <p>Também pegamos palavras emprestadas uns dos outros. No jogo, um sorteio determinava qual das duas palavras o chatbot usaria. Os pesquisadores não repetiram a partida com um interlocutor humano para comparar a influência dos dois.</p>
        <p>Imagine a pesquisadora à mesa do jantar. Alguém faz uma pergunta à filha e a mãe se adianta para responder. “Eu sei falar por mim”, diz a menina, com a entonação exata da mãe.</p>
        <p>Voltemos à pesquisadora na escada. Como ela poderia saber se aprendeu aquela palavra de manhã ou se já a usava muito antes de abrir a conversa?</p>` },
      { id: 'draft', title: 'A segunda versão', html: `
        <p>Às vezes é possível consultar o passado. Dos resumos de 2010 que examinamos, 21 já continham o verbo <i>delve</i>. Imagine que um deles seja o primeiro artigo da nossa pesquisadora.</p>
        <p>De volta à mesa, ela abre o arquivo de 2010 ao lado do texto que está escrevendo hoje. A mesma palavra nas duas janelas. Na da esquerda, ela reconhece o próprio jeito de escrever. Na da direita, tem receio de que o editor reconheça o jeito do ChatGPT.</p>
        <p>Apaga a palavra da janela da direita.</p>
        <p>Se contássemos os dois textos, registraríamos uma ocorrência de <i>delve</i> em 2010 e nenhuma hoje. A influência da máquina, nessa história, estaria justamente no texto em que não encontramos a palavra.</p>` },
      { id: 'we', title: 'Duas letras', html: `
        <p>Há uma palavra que deixamos de fora da tabela. Em 2022, ela apareceu em 694.665 resumos. Em 2024, em 701.916. São 7.251 resumos a mais. Quando levamos em conta o tamanho da coleção de cada ano, a proporção cai de 50,87% para 48,66%.</p>
        <p>A palavra é <i lang="en">we</i>. Em português, <i>nós</i>. A contagem pouco nos diz sobre a razão da queda. Menos ainda sobre quem estava incluído.</p>
        <p>Repare como é fácil mudar o tamanho de um <i>nós</i>. <i>Nós recrutamos sessenta pacientes.</i> Talvez haja seis nomes no alto da página. <i>Nós ainda sabemos muito pouco sobre a doença.</i> Antes que o parágrafo termine, já cabe no mesmo pronome a classe médica inteira.</p>
        <p>Ou pense nas três primeiras palavras deste ensaio.</p>
        <blockquote>Nós nos lembramos.</blockquote>
        <p>Poderíamos ter escrito apenas <i>lembramos</i>. Nas últimas três letras desse verbo já cabíamos todos.</p>
        <p>Por que, então, fizemos questão de escrever <i>nós</i>?</p>
        <p>Ao ler a primeira palavra deste ensaio, quem você imaginou que se lembrava junto com você?</p>` },
      { id: 'last-word', title: 'A última palavra', html: `
        <p>Na mata, Narciso tem uma ideia. <i lang="la">Huc coeamus</i>, grita ele. Vamos nos encontrar aqui. Eco lhe devolve a palavra pela qual tanto esperou.</p>
        <blockquote lang="la">Coeamus.</blockquote>
        <p>Vamos nos encontrar. Em latim, os dois cabem na terminação de um verbo. Narciso deu a Eco um <i>nós</i> que ela pode devolver a ele. Ela sai da mata e abre os braços. Ele foge.</p>
        <p>Sabemos quem falou primeiro porque Ovídio teve a gentileza de nos deixar as duas falas.</p>
        <p>Durante muito tempo, também tivemos as duas falas. Tínhamos os livros, as cartas, as velhas mensagens na internet. Tínhamos as datas. Quando uma máquina começou a falar como nós, achávamos que sabíamos em que direção as palavras haviam viajado.</p>
        <p>Até que uma pesquisadora fechou o computador e, na volta, pegou o caminho mais longo.</p>
        <p>E então nós falávamos igual.</p>
        <blockquote class="author-question">Depois de tudo o que vimos, quem é o eco agora?</blockquote>
        <div class="coda"><p>Eu sei falar por mim.</p>
        <p>A narração deste ensaio foi escrita por um modelo de IA.</p></div>` },
    ],
  };
}

export function portugueseNotes(bands, total) {
  return `
    <h3>Autoria</h3>
    <p>Matheus Rodrigues concebeu este ensaio para o Meridian. A pergunta que deu origem ao trabalho foi o que ainda podemos reconhecer de humano num texto quando as máquinas aprendem a escrever como nós. Matheus escolheu o título, concebeu a pergunta e o desfecho e dirigiu a narrativa e a composição visual.</p>
    <h3>O método narrativo</h3>
    <p>Em Ovídio, Eco precisa que alguém fale primeiro. Matheus quis que o narrador reivindicasse uma voz própria.</p>
    <p>O desfecho de Isaac Asimov inspirou a ideia de fazer o leitor ouvir uma mesma frase de outra maneira na segunda leitura.</p>
    <h3>Fontes e método de análise</h3>
    <p>O Meridian reanalisou o arquivo <a href="https://github.com/berenslab/llm-excess-vocab">yearly-counts.csv.gz</a> de <a href="https://doi.org/10.1126/sciadv.adt3813">Kobak e colegas, <i>Delving into LLM-assisted writing in biomedical publications through excess vocabulary</i>, Science Advances (2025)</a>. A base reúne ${total.toLocaleString('pt-BR')} resumos biomédicos de 2010 a 2024. Para cada ano, dividimos o número de resumos em que a palavra aparece pelo total de resumos daquele ano. Calculamos as razões antes de arredondar as frequências. Contamos formas exatas, sem agrupar <i>delved</i> ou <i>delving</i> com <i>delve</i>. Não ajustamos os resultados por tema ou perfil demográfico dos autores. As dez palavras em inglês foram escolhidas para ilustrar a discussão sobre o estilo da IA. A seleção não é representativa e não permite identificar a autoria de um texto.</p>
    <p>Ordenamos os termos formados apenas pelas letras minúsculas de a a z, inclusive termos técnicos, pela razão entre as frequências relativas de 2024 e 2022. Escolhemos as faixas de frequência de 2022 de forma exploratória. ${bands.map(b => `Na faixa de ${b.low} a ${b.high} resumos, <i>delve</i> ficou em ${b.rank}º lugar entre ${b.size.toLocaleString('pt-BR')} termos (razão mediana de ${b.median.toFixed(3).replace('.', ',')}).`).join(' ')} Os temas, a edição e as tendências anteriores podem influenciar as comparações. Não é possível isolar o efeito de um modelo específico.</p>
    <p>A análise dos podcasts e o experimento sobre a fala vêm de <a href="https://arxiv.org/html/2409.01754v4#S4.F4">Yakura e colegas, <i>Empirical evidence of Large Language Model’s influence on human spoken communication</i>, preprint no arXiv, julho de 2026, v4, figura 4</a>. As porcentagens de 58% e 23% se referem às descrições das novas imagens. O estudo não estabelece que o efeito seja permanente ou exclusivo da interação com máquinas.</p>
    <p><a href="../../assets/spoke-alike.json" download>Contagens anuais e classificações</a> · <a href="../../assets/spoke-alike.py" download>Código para reproduzir a análise</a></p>
    <h3>Referência literária</h3>
    <p>Ovídio, <a href="https://www.thelatinlibrary.com/ovid/ovid.met3.shtml"><i>Metamorfoses</i>, livro III, versos 356–401</a>. Nos versos 386 e 387, Narciso e Eco dizem <i lang="la">coeamus</i>. A tradução livre neste ensaio preserva a repetição do verbo latino. Veja também a <a href="https://www.poetryintranslation.com/PITBR/Latin/Metamorph3.php">tradução inglesa de A. S. Kline</a>.</p>
    <h3>Produção</h3>
    <p>O Codex, da OpenAI, redigiu a narração, editou a pergunta de Matheus, traduziu o texto, executou a análise e implementou a página. A capa foi gerada com a ferramenta de imagens da OpenAI. A pesquisadora, a família e as falas são fictícias. A contagem de 2010 é real. Os dados não mostram por que alguém retirou uma palavra nem com que frequência isso acontece.</p>
    <h3>O que fica de uma conversa</h3>
    <p>Dois homens fazem uma pergunta ao Multivac. Quando, no fim do conto de Asimov, AC encontra a resposta, já não resta ninguém para ouvi-la. A máquina guardou a pergunta muito depois que se calaram as vozes que a fizeram.</p>
    <p>No jogo de Yakura e seus colegas, bastam três minutos para vermos a cena pelo avesso. A máquina já saiu da conversa. Quem guarda uma palavra dela, às vezes, é a pessoa.</p>
    <h3>Agradecimento</h3>
    <p>A Isaac Asimov, com gratidão pelo conto <a href="https://www.cs.utoronto.ca/~gamvrosi/thelastq.html"><i>A última pergunta</i></a> (1956), que inspirou a estrutura deste ensaio.</p>`;
}
