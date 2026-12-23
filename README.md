# Meridian

Meridian é um laboratório independente de pesquisa em inteligência artificial, fundado por Matheus Santos Rodrigues. Este repositório contém o site estático do laboratório, com páginas e endereços em inglês. O visual usa títulos em sans, texto em serifa e figuras emolduradas.

## Abrir localmente

Com Node.js e Python 3, execute na pasta do repositório:

```sh
node build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abra http://127.0.0.1:8000. `node build.mjs` apaga e recria `dist/`. Publique essa pasta em qualquer hospedagem estática; os links são relativos.

## GitHub Pages

Em **Settings → Pages → Source**, selecione **GitHub Actions**. O workflow [.github/workflows/pages.yml](.github/workflows/pages.yml) gera e publica `dist/` quando há um push para `main`. Depois de configurar a origem, também é possível executar **Deploy Meridian to GitHub Pages** manualmente na aba **Actions**.

O site publicado fica em [meridianpapers.com](https://meridianpapers.com/). Para compartilhar o artigo, use [Skyfall vs. Skydive](https://meridianpapers.com/research/skyfall/). O build também gera `robots.txt`, `sitemap.xml` e o arquivo `CNAME` do domínio.

## Páginas

| Endereço | O que mostra |
|---|---|
| `/` | Missão, animação do método de pesquisa, apresentação do laboratório e até cinco pesquisas recentes e os ensaios |
| `/about/` | Por que o nome Meridian, como o laboratório trabalha e como ler os selos de evidência |
| `/projects/` | Projetos, repositórios e pesquisas relacionadas |
| `/projects/skyfall/` | Skyfall, código, resultados por teste do benchmark offline e artigo |
| `/essays/` | Essays, coleção de ensaios com busca e filtros próprios |
| `/research/` | Studies. Busca por título, resumo, tema e autor, filtros de tipo, tema e ano, ordenação e exibição em grade ou lista |
| `/research/<slug>/` | O artigo: abertura de lançamento ou de nota, números de destaque, sumário, texto, metadados, citação e referências |

O build gera redirecionamentos de `/pt-br/`, `/pesquisas/` e `/pt-br/pesquisas/` para as páginas correspondentes em inglês. As exceções são os ensaios *And Then We Spoke Alike* e *The First Question*. Para ambos, a entrada em `/essays/una-voce/` ou `/essays/prima-quaestio/` abre a tradução em `/ensaios/<slug>/` se o idioma preferencial do navegador for português. A escolha manual tem prioridade e fica salva no navegador quando possível. O link direto em português funciona sem JavaScript. As demais publicações continuam em inglês.

O arquivo de pesquisa usa os metadados das publicações para montar os filtros. Com JavaScript ativo, mostra 12 resultados por página e mantém a busca no endereço. Sem JavaScript, todos os artigos continuam acessíveis.

## Busca

O botão Search, a tecla `/` e Ctrl/Cmd+K abrem a busca em qualquer página (`assets/search.js`). O build gera o índice em `assets/search.json` a partir das publicações e dos projetos. Sem JavaScript, o botão leva ao arquivo de pesquisas.

## Publicar uma pesquisa

Adicione uma entrada em `publications.mjs`. Use `layout: 'paper'` para a abertura clara com gravura larga ou `layout: 'note'` para a nota com fundo preto e capa na abertura. O build exige `authors`, um `slug` válido e IDs de seção únicos. Campos principais:

- `heroLines` (só em notas), `paperTitle`, `opening` (imagem larga de abertura, só em `paper`), `status`, `kind`, `topics`, `links`, `cover` e `summary`.
- `stats`: até quatro números de destaque, mostrados logo abaixo da abertura.
- O resumo de cada estudo fica em `briefs`, em `editorial.mjs`: pergunta, achado, evidência, limite, estágio e tamanho da amostra. Ele alimenta o quadro "In brief", os cartões do índice e a página inicial. O build falha se faltar.
- `sections`: lista de `{ id, title, html }`. O sumário lateral e a barra de seção vêm daqui.

Rascunhos ficam na lista `drafts`, em `publications.mjs`, e só entram no build com `MERIDIAN_DRAFTS=1 node build.mjs`. Para publicar, mova a entrada para a lista principal.

O ensaio em `drafts/everything-that-listens/` sai em `/draft/` (português) e `/draft/en.html` (inglês), com `noindex` e sem link em nenhuma página. Edite `gerar.py` e rode `python3 gerar.py` antes do build.

Cadastre projetos em `projects.mjs`. Use `research` para associar o slug de um artigo. Preserve os endereços publicados ao atualizar um projeto.

## Dados e gráficos

Os gráficos usam Observable Plot 0.6.16 e D3 7.9.0, copiados em `assets/vendor/`, e são desenhados no navegador por `assets/charts.js`. Os dados de cada pesquisa ficam em `data/` e são exportados do repositório da pesquisa:

```sh
python3 tools/export_lastro.py ../Lastro
python3 tools/export_references.py ../Lastro/paper/references.bib
```

O site guarda só contagens agregadas: nenhuma resposta, trecho ou URL dos buscadores avaliados é copiado.

O benchmark Skyfall usa a cópia do [baseline v1](data/skyfall-benchmark-v1.json) gerado pelo repositório SkyfallOS. A página calcula a contagem de cada categoria a partir do JSON e oferece o arquivo para download.

Para um gráfico novo:

1. Inclua os dados em `chartData`, em `publications.mjs`.
2. Coloque `chart({ id, title, caption, table })` no HTML da seção.
3. Escreva a função `DRAW[id]` em `assets/charts.js`.

Cada gráfico tem tooltip e uma tabela com os dados logo abaixo. As cores foram validadas para daltonismo. Para idiomas: EN `#257de0`, ES `#f47230`, PT `#00b894` e ZH `#6a4ce2`. Para rótulos: sustentada `#00876c`, parcial `#4cc49d`, não sustentada `#f0682a` e não verificável `#b0aea5`.

## Movimento

O movimento segue a ideia de medir e gravar: cada animação mostra como a figura se lê. O HTML e o CSS já trazem tudo no estado final. Sem JavaScript, sem GSAP ou com movimento reduzido no sistema, nada fica escondido.

- `assets/motion.js`: animações ligadas à rolagem, com GSAP e ScrollTrigger 3.15.1, copiados em `assets/vendor/`. O build só inclui esses arquivos na página inicial, em Projects e nos artigos com figuras animadas.
- `assets/coast.js`: a costa e o levantamento da ilha, que ganha pontos conforme a rolagem. A medida exibida é calculada a partir do traçado.
- `assets/plate.js`: as aberturas de Research (malaquita) e Essays (papel e tinta, como as capas dos ensaios), desenhadas por shader. O texto fica em `plates.mjs`. As imagens `assets/plate-*.webp` são o primeiro quadro de cada shader e aparecem sem WebGL; se mudar o shader, gere-as de novo.
- `assets/cube.js`: o cubo preto no fim de About. No terceiro clique ele abre `curiosity/`, a página de contato (`curiosity.mjs`), que fica fora do menu, da busca e do sitemap.
- `assets/globe.js`: o globo de About. Os três anéis em volta dele se abrem com a rolagem.
- A rolagem com mouse é suavizada (`glide`, em `assets/motion.js`) só na home, em Research, Essays e About. Teclado, toque e movimento reduzido usam a rolagem do navegador.
- `assets/toc.js`: o sumário lateral dos artigos. Durante a leitura os títulos viram pontos e uma gota passa de um ao outro.
- Até 900 px de largura, a troca de página é um único fade de 0,2 s: as capas não viajam, e o shader só começa quando a troca termina. `plate-paper-tall.webp` é a versão em pé da arte de Essays.
- `assets/transitions.js`: leva a capa do cartão para a abertura do artigo, com View Transitions. O build insere o arquivo no `<head>`.
- `assets/archive.js`: move os cartões ao filtrar, ordenar ou trocar a exibição. A busca por texto continua imediata.

Para animar uma figura nova, inclua o seletor e a sequência em `DRAW`, em `motion.js`, a classe em `animated`, em `build.mjs`, e o que deve esperar em `.is-waiting`, no fim de `site.css`.

## Componentes para o texto

O HTML das seções pode usar as funções de `components.mjs`:

- `chart({ id, title, caption, table })`: gráfico interativo com a tabela dos dados recolhida.
- `figure({ title, body, caption })`: figura com moldura e rótulo "FIGURA n", numerado automaticamente.
- `table({ head, rows, focus })`: tabela. `focus` destaca uma coluna.
- `panel(html, { wide, narrowFirst })`: box bege para resumos, definições e protocolos.
- `quote(html)`: trecho em destaque com barra lateral.

## Imagens

A capa e a arte do topo são geradas por scripts que precisam de NumPy e Pillow:

```sh
python3 tools/covers.py      # capas em assets/covers/ (estilos: horizon, citations, verdict)
python3 tools/horizon.py assets/horizon.webp
```

Para uma nova capa, adicione o slug e o estilo em `COVERS`, no fim de `tools/covers.py`, ou coloque qualquer imagem 16:9 em `assets/covers/`.

## Fontes

Literata (texto), Hanken Grotesk (títulos, rótulos e tabelas) e JetBrains Mono (números), carregadas do Google Fonts. As fontes da Anthropic são proprietárias e não são usadas.

## Autoria

Pesquisa, texto e projetos: Matheus Santos Rodrigues ([GitHub](https://github.com/MatheusRodriguesST)).

## Direção editorial

Consulte [The Meridian Principles](PRINCIPLES.md) para revisar textos, referências e interações antes de publicar.
