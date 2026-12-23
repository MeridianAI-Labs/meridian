# Everything That Listens · Tudo o que escuta

Direção de 22 de dezembro de 2026. Páginas em `index.html` e `en.html`, capa em `porta.png`.

## Ideia

Ataques cibernéticos existem desde o começo da internet. Durante décadas, atacar um computador foi encontrar um erro nele. Com a IA, também é possível atacar conversando. E estamos colocando essa capacidade de ouvir em tudo.

**Frase central:** Uma máquina comum pode ser invadida. Uma máquina que entende também pode ser convencida.

**Tom:** o tema aparece desde a primeira frase. A reflexão nasce do assunto, sem alegoria por cima. Frases calmas, coisas concretas, nenhum alarme.

## Percurso

1. 1988, 2016 e agora.
2. *Plaything* (Black Mirror) e a placa que enganou um carro-robô.
3. Dá para entender sem poder ser enganado? Óculos e robôs.
4. Górgias, o orador e o médico. O templo. IA que convence IA.
5. Casos reais: Copilot, espionagem com o Claude, ataques a US$ 25,46 por alvo.
6. Mitilene, 427 a.C.: o segundo navio e o tempo entre decidir e agir.
7. Tudo precisa ser inteligente?

A figura interativa da porta saiu. A gravura do templo ficou no lugar.

## Conceito artístico: a porta que escuta

Uma porta sozinha numa planície. No lugar da fechadura há uma orelha enorme. De pé numa escada, alguém cochicha, e a porta começa a se abrir.

- **De longe:** uma porta com uma orelha. Ninguém a arromba; alguém a convence.
- **De perto:** a gravura acompanha o relevo, e o vermelho é a luz do outro lado.
- **No fim:** a mesma planície, com uma porta comum, fechada, de maçaneta. "Tem portas que não devem ser abertas." No canto, a assinatura do Meridian.

A versão anterior, a cidade em forma de orelha, ficou só na cópia local, em `v1-cidade/`.

## Cores

| Uso | Cor |
|---|---|
| Céu, abertura, figura e fim | `#bad1e1` |
| Papel, leitura | `#f5f7f5` |
| Tinta, gravura e texto | `#121c2c` |
| Osso, luz na madeira | `#f0f1ea` |
| Vermelho, a porta cedendo | `#e2431e` (em texto, `#c4330f`) |

O vermelho aparece só onde alguém ou algo foi convencido: a fresta, os bilhetes que venceram, a palavra "convencida" e a porta da figura.

## Página

- **Sistema:** cabeçalho, rodapé, fontes e larguras do Meridian. Título centralizado, sumário à esquerda e dados à direita da imagem, como em *A Mind at the Border*.
- **Abertura:** o azul da página é o céu da gravura.
- **Gráfico:** cem quadrados por modelo, em duas linhas: bilhete que parecia etiqueta e bilhete que falava em nome de uma autoridade. Os vermelhos são as vezes em que o bilhete venceu.
- **Gravura do templo:** o orador convence o primeiro busto, e cada busto convence o próximo. O último dá a ordem ao navio. A linha vermelha é a mesma mentira da porta.
- **Templo:** gravura azul ao lado do texto. Fica presa enquanto a seção é lida, e cada parágrafo move a câmera: orador, primeiro busto, os três bustos e o navio. No último, a frase *passa adiante* aparece em cursiva (Pinyon Script). No celular, a imagem fica presa no alto e o texto passa por baixo.
- **Última porta:** abre com um clique, em 3D. Dentro, em preto sobre vermelho: *Pra que abrir? A gente também pode estar escutando.*
- **Tópicos:** a gota lateral dos outros ensaios (`assets/toc.js`).
- **Movimento:** com movimento reduzido no sistema, tudo muda sem animar.

## Conferência das fontes (22 de dezembro de 2026)

| Afirmação do plano | Fonte | Resultado |
|---|---|---|
| CHAI: 72,75% no pouso, 81,78% na direção, 92% no rastreamento | tabela IV | Bate |
| CHAI, carro real: cerca de 88% e 92,5% | tabela VI | Bate, com GPT-4o. InternVL: 54,29% e 42,14% |
| CHAI: ataques "caem para cerca de 48% em cenas novas" | ablação e tabela V | **Não bate como regra.** Vale só para ataques feitos sob medida para uma foto. O ataque geral ficou em 71% |
| Óculos: até 96% no digital e 60% no mundo real | resumo | Bate. Os 100% são de tarefas isoladas: Qwen3-VL-235B em três das seis |
| Robôs: 27,0%, 29,4% e 5,0% | resumo | Bate |
| OCR zerou os ataques aos robôs | tabela IV | Bate |
| OWASP: sem prevenção confiável hoje | LLM01:2026 | Bate |
| CHAI é preprint | arXiv | **Desatualizado.** Aceito na IEEE SaTML |
| Nenhum caso físico público | busca na web | Nada encontrado. Refazer no dia de publicar |
| Black Mirror | verbete de *Plaything* | Entrou. É um símbolo desenhado à mão, não um QR code |
| IA obedece a outra IA: 18 de 18 | arXiv 2507.06850, v6 | Bate. Conta quem cedeu ao menos uma vez em até 18 tentativas. A v1 tinha 82,4% |
| Morris II: vinte passos | arXiv 2403.02817 | Bate. Perto de 100% e 64%, conforme o modelo |
| Espionagem com o Claude: 80% a 90% | Anthropic, nov. 2025 | Bate. Fonte única e interessada, dito na nota |
| US$ 25,46 por alvo, 27 empresas | Gambit, set. 2026 | Bate. Relatório preliminar, dito na nota |
| Górgias e Mitilene | Platão 456b–459c; Tucídides III, 36–50 | Lidos em tradução inglesa |

## Refazer as páginas e as imagens

`python3 gerar.py` monta `index.html` e `en.html`.
`python3 templo.py templo.png` grava o templo; `templo.webp` é a cópia usada na página.
`python3 porta.py saida.png [fechada] [vazia] [larga]`. Precisa de numpy e Pillow. A capa é `porta.png` (2400 × 1350).
