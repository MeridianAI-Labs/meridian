# Meridian

Meridian é um laboratório independente de pesquisa em inteligência artificial, fundado por Matheus Santos Rodrigues. Este repositório contém o site estático do laboratório, com inglês como idioma principal e versões em português do Brasil. O visual usa títulos em sans, texto em serifa e figuras emolduradas.

## Abrir localmente

Com Node.js e Python 3, execute na pasta do repositório:

```sh
node build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abra http://127.0.0.1:8000. `node build.mjs` apaga e recria `dist/`. Publique essa pasta em qualquer hospedagem estática; os links são relativos.

## GitHub Pages

Em **Settings → Pages → Source**, selecione **GitHub Actions**. O workflow [.github/workflows/pages.yml](.github/workflows/pages.yml) gera e publica `dist/` quando há um push para `main`. Depois de configurar a origem, também é possível executar **Deploy Meridian to GitHub Pages** manualmente na aba **Actions**.

Após a primeira publicação, o endereço do site será [meridianai-labs.github.io/meridian/](https://meridianai-labs.github.io/meridian/). Para compartilhar o artigo, use [Skyfall vs. Skydive](https://meridianai-labs.github.io/meridian/pesquisas/skyfall/).

## Páginas

| Endereço | O que mostra |
|---|---|
| `/` | Apresentação do laboratório, pesquisa em destaque, números, projetos abertos e informações sobre o laboratório |
| `/pesquisas/` | Apresentação do laboratório, ilustração e pesquisas recentes |
| `/pesquisas/<slug>/` | O artigo: abertura de lançamento ou de nota, números de destaque, sumário, texto, metadados, citação e referências |
| `/pt-br/` | Página inicial, índice e artigos em português do Brasil |

A página inicial abre em português quando o idioma principal do navegador é `pt-BR`. O seletor no cabeçalho abre a versão correspondente e salva a preferência. Links diretos aos artigos abrem no idioma do endereço.

## Publicar uma pesquisa

Adicione uma entrada em `publications.mjs`. Use `layout: 'paper'` para a abertura de lançamento ou `layout: 'note'` para a nota com fundo preto e capa na abertura. O build exige `authors`, um `slug` válido e IDs de seção únicos. Campos principais:

- `heroLines`, `paperTitle`, `status`, `kind`, `topics`, `links`, `cover` e `summary`.
- `stats`: até quatro números de destaque, mostrados logo abaixo da abertura.
- `heroToc`: ids das seções que aparecem no índice da abertura.
- `sections`: lista de `{ id, title, html }`. O sumário lateral e a barra de seção vêm daqui.

Os projetos da página inicial ficam na lista `projects`, no topo de `build.mjs`.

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
