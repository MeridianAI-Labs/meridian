import { esc, figure, panel, table } from './components.mjs';

export default function skyfallPortuguese(base, {
  baseline, benchmarkFile, benchmarkRows, costBars, goals, historyReduction, passes, pending, regular, scenarios, sources,
}) {
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD' });
  const number = new Intl.NumberFormat('pt-BR');
  const usd = (value) => money.format(value);
  const title = 'Skyfall vs. Skydive: O preço de entrada de US$ 100';
  const author = { ...base.authors[0], role: 'Engenheiro de software e pesquisador independente, Brasil' };
  const labels = {
    skyfall: 'Código e documentação do Skyfall',
    launch: 'Anúncio e avaliação do Skydive pela OpenAI',
    individual: 'Preços individuais do ChatGPT',
    business: 'Preços do ChatGPT para empresas',
    api: 'Tarifas da API da OpenAI',
    images: 'Como imagens contam para os tokens de entrada',
    voice: 'Preço do GPT-Transcribe',
  };
  const ref = (key) => `<a href="#ref-${key}">${labels[key]}</a>`;
  const areas = {
    Understanding: 'Compreensão',
    'Visual guidance': 'Orientação visual',
    'Desktop control': 'Controle do desktop',
    'Voice and steering': 'Voz e correções',
    'Efficiency and safeguards': 'Eficiência e salvaguardas',
  };
  const use = { Occasional: 'Ocasional', Regular: 'Regular', Heavy: 'Intenso' };
  const reduction = historyReduction.replace('.', ',');
  const sections = [
    ['findings', 'O que o preço oferece', `
<p>O Skydive aceita comandos falados ou digitados, opera aplicativos e desenha sobre a tela. Ele transmite a tela e o áudio continuamente e pode começar a agir enquanto a pessoa ainda fala. O Skyfall espera uma pausa, transcreve o comando e envia uma captura quando precisa executar um passo visual. Abrir a Calculadora ou listar notas roda no Mac sem enviar capturas. Consulte ${ref('launch')} e ${ref('skyfall')}.</p>
<p>A OpenAI relatou cerca de dois minutos por tarefa no OSWorld 2.1, ante onze minutos no sistema anterior da empresa com o mesmo modelo e precisão semelhante. A comparação mede o ganho sobre o sistema anterior da OpenAI. O Skyfall não participou desse teste. ${ref('launch')}.</p>`],
    ['comparison', 'Como os dois aplicativos se comparam', panel(table({
      head: ['Recurso', 'Skyfall', 'Skydive'],
      rows: [
        ['Uso de aplicativos', 'Atalhos locais para comandos comuns. Capturas de tela orientam cliques e digitação quando necessário.', 'Entrada visual contínua para navegar e agir no desktop.'],
        ['Voz e sobreposições', 'Comandos de voz após uma pausa, ditado no TextEdit e indicações na tela.', 'Voz ou texto durante a sessão, com desenhos e anotações.'],
        ['Dados da tela', 'Envia capturas da tela selecionada ao provedor configurado. Registros de tarefas podem ficar no disco.', 'Transmite a tela à OpenAI. A empresa afirma que não retém mídia de tela nem áudio e que sessões sinalizadas podem deixar registros em texto e de ações.'],
        ['Modelos e cobrança', 'Endpoints de visão e transcrição configuráveis separadamente. O provedor cobra pelo uso.', 'Modelos da OpenAI em um plano elegível do ChatGPT. O uso consome o limite compartilhado do plano.'],
      ],
    }), { wide: true })],
    ['benchmark', 'O que o Skyfall demonstrou offline', `
<p>A linha de base do Skyfall v${baseline.version}, de 18 de dezembro, passou em <strong>${passes} de ${goals.length} metas de engenharia</strong>. Houve ${goals.length - passes - pending} falhas e ${pending} testes pendentes. Cada meta vale cinco pontos, totalizando <strong>${baseline.score}/100</strong>. A suíte executa testes locais em TypeScript e Rust com o Cargo em modo offline, sem chamadas ao provedor ou consumo de tokens de API.</p>
${panel(table({ head: ['Área', 'Aprovados', 'Falhas', 'Pendentes'], rows: benchmarkRows.map(([area, ...counts]) => [areas[area], ...counts]), numeric: [1, 2, 3] }), { wide: true })}
<p><strong>Onde o Skyfall se destacou.</strong> Passou nos quatro testes de eficiência e salvaguardas. A suíte verificou recortes para pequenas mudanças na tela, preservação da imagem inteira para mudanças amplas, rejeição de ações inválidas, interrupção de lotes ao chegar a uma resposta e restrições à abertura de aplicativos que não fazem parte da tarefa. O Skyfall também acompanhou destaques durante a rolagem, abriu um aplicativo localmente e reconheceu correções diretas em inglês e português.</p>
<p>Num teste sintético com dez turnos de histórico, a seleção usou ${number.format(baseline.contextBytes)} de ${number.format(baseline.originalBytes)} bytes serializados, uma <strong>redução de ${reduction} no volume de texto do histórico</strong>. O teste exclui instruções, capturas de tela e respostas do modelo.</p>
<p><strong>O que falta.</strong> O Skyfall falhou na paráfrase sobre trilha sonora e na interrupção educada. Faltam cenários reproduzíveis para separar comentários de recomendações, recuperar um alvo redimensionado e verificar uma edição em uma linha do tempo.</p>
<p>O Skydive é uma referência para recursos documentados publicamente, como navegação entre aplicativos, anotações e correções em tempo real. Ele não tem pontuação nesta rubrica. Taxa de conclusão de tarefas reais, qualidade do modelo e tempo de resposta ainda exigem um estudo direto. Consulte o ${ref('launch')}.</p>
<p>Execute <code>pnpm benchmark</code> na cópia do Skyfall que contém o benchmark v${baseline.version}. No macOS, o executador precisa das dependências do projeto e do cache do Cargo. <a href="../../../assets/${benchmarkFile}" download>Baixar a linha de base em JSON</a>.</p>`],
    ['pricing', 'O custo de mudar de plano', `
<p>Em 18 de dezembro de 2026, o preço de tabela nos EUA colocava o Skydive no ChatGPT Pro a partir de <strong>US$ 100 por mês</strong>. O Plus custa US$ 20 e não inclui o Skydive. Quem muda de plano para obter o recurso paga <strong>US$ 80 a mais por mês</strong>. Para clientes novos, a entrada custa US$ 100. O Business Premium custa US$ 100 por assento por mês na cobrança anual ou US$ 125 na mensal. Consulte ${ref('individual')} e ${ref('business')}.</p>
<p>A OpenAI estima cinco horas semanais no Pro 100 se todo o limite compartilhado for usado no Skydive. O ChatGPT e o Codex consomem o mesmo limite, e o Skydive pode usar parte dele enquanto escuta. O lançamento inicial no macOS excluiu assinantes Pro no Espaço Econômico Europeu, no Reino Unido e na Suíça. Em 18 de dezembro, a OpenAI anunciou disponibilidade no Windows. Este artigo compara o uso no Mac. ${ref('launch')}.</p>
<p>Para quem já paga pelo Pro, o acesso não aumenta a assinatura. Para quem precisa do recurso ocasionalmente, a mudança de plano exige comprar um pacote inteiro para ter acesso a uma ferramenta. É nesse caso que considero o preço alto demais.</p>`],
    ['cost-model', 'Quanto o Skyfall pode custar', `
<p>Modelei os gastos mensais pelas tarifas publicadas pela OpenAI, com o mesmo preço de transcrição em todos os cenários. O Skyfall tem licença MIT e não cobra assinatura. As estimativas cobrem o consumo da API em dólares americanos, antes de impostos.</p>
${figure({
  title: 'Custo mensal no cenário de uso regular',
  body: `<dl class="cost-bars">${costBars.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${usd(value)}</dd><dd class="cost-track" aria-hidden="true"><span style="--bar: ${value}%"></span></dd></div>`).join('')}</dl>`,
  caption: 'As barras do Skyfall estimam o gasto de API para 900 minutos de transcrição e 1.500 requisições visuais. A barra do Pro mostra o preço total da assinatura.',
})}
${panel(table({
  head: ['Uso', 'Minutos de áudio', 'Requisições visuais', 'GPT-6 Luna', 'GPT-6.1 Terra'],
  rows: scenarios.map((s) => [use[s.label], number.format(s.minutes), number.format(s.steps), usd(s.luna), usd(s.terra)]),
  numeric: [1, 2, 3, 4],
}), { wide: true })}
<p>A fórmula soma os minutos de áudio × US$ 0,0045 às requisições visuais × [(3.000 × tarifa de entrada + 500 × tarifa de saída) ÷ 1.000.000]. A entrada inclui tokens de captura, instruções e contexto. A saída inclui tokens de raciocínio cobrados. Uma tarefa pode exigir várias requisições. Usei tarifas padrão sem cache para contexto curto: US$ 0,10 por milhão de tokens de entrada e US$ 0,50 por milhão de saída para Luna, e US$ 1 e US$ 5 para Terra. A estimativa exclui a configuração e inclui todas as chamadas cobradas, inclusive tentativas repetidas. Consulte ${ref('api')}, ${ref('images')} e ${ref('voice')}.</p>
<p>No uso regular, o modelo dá ${usd(regular.luna)} com Luna e ${usd(regular.terra)} com Terra. Uma sessão contínua e um aplicativo que trabalha em passos fazem volumes diferentes de trabalho. O cenário Terra testa o efeito de tarifas maiores. Ele não reproduz a infraestrutura nem o desempenho do Skydive.</p>`],
    ['provider-choice', 'Liberdade para trocar de provedor', `
<p>Construí o Skyfall para que a barra de voz continue no seu Mac quando você trocar de modelo ou provedor. É possível configurar endpoints compatíveis separados para visão e transcrição, com credenciais no Chaves do macOS. A visão aceita Chat Completions multimodal e o áudio usa uma interface de transcrição de arquivos. Configuração, confiabilidade, cobrança e retenção dependem do provedor escolhido. Consulte ${ref('skyfall')}.</p>
<p>Em sessões longas, nas quais o retorno contínuo economiza tempo, a velocidade do Skydive pode justificar o Pro. Para alguns comandos, ditado e indicações na tela, prefiro pagar pelas chamadas ao modelo e manter a escolha do provedor. Uma opção avulsa do Skydive, cobrada pelo uso, daria essa escolha dentro do ChatGPT.</p>`],
    ['references', 'Fontes', `
<p>Preços e documentação consultados em 18 de dezembro de 2026.</p>
<ol class="refs">${Object.entries(sources).map(([key, [url]]) => `<li id="ref-${key}"><a href="${esc(url)}">${labels[key]}</a></li>`).join('')}</ol>`],
    ['autoria', 'Autoria e como citar', `
<div class="author-card">
  <div class="author-mono" aria-hidden="true">MR</div>
  <div class="author-body">
    <p class="author-name">${esc(author.name)}</p>
    <p class="author-role">${esc(author.role)}</p>
    <p>Criei o Skyfall e mantenho o Meridian. A comparação reflete meu envolvimento direto no projeto.</p>
    <p class="author-links"><a href="${author.github}">GitHub</a><a href="${sources.skyfall[0]}">Skyfall</a></p>
  </div>
</div>
<div class="cite"><p class="panel-kicker">Como citar</p>
<p class="cite-apa">Santos Rodrigues, M. (18 de dezembro de 2026). <i>${title}</i>. Meridian.</p></div>`],
  ];
  return {
    ...base,
    lang: 'pt-BR',
    status: 'Análise de preços e benchmark offline',
    title,
    paperTitle: title,
    heroLines: ['Skyfall vs. Skydive:', 'O preço de entrada de US$ 100'],
    authors: [author],
    kind: 'Nota de pesquisa',
    topics: ['Automação do desktop', 'Preços', 'Escolha de provedor'],
    links: base.links.map((l, i) => ({ ...l, label: ['Skyfall no GitHub', 'Anúncio da OpenAI'][i] })),
    summary: `O Skyfall passou em ${passes} de ${goals.length} testes offline. Compare o que ele faz no Mac com o Skydive da OpenAI, disponível a partir de US$ 100 por mês.`,
    stats: [
      { value: 'US$ 100', label: 'preço mensal de entrada no ChatGPT Pro' },
      { value: 'US$ 80', label: 'aumento mensal em relação ao ChatGPT Plus' },
      { value: usd(regular.luna), label: 'gasto mensal estimado de API com GPT-6 Luna' },
      { value: `${baseline.score}/100`, label: 'cobertura de engenharia no benchmark offline' },
    ],
    lede: 'Para abrir um aplicativo, ditar uma nota ou perguntar onde clicar, por que eu precisaria pagar US$ 100 por mês pelo ChatGPT? Criei o Skyfall para fazer essas coisas por uma barra de voz no Mac. O Skydive foi feito para um tipo de trabalho mais rápido e contínuo. O preço é mais difícil de justificar quando bastam alguns comandos e uma olhada eventual na tela.',
    sections: sections.map(([id, title, html]) => ({ id, title, html })),
  };
}
