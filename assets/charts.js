// Meridian: gráficos das pesquisas, desenhados com Observable Plot (assets/vendor).
// Os dados vêm de <script id="chart-data">, gravado pelo build a partir de data/*.json.
// Cada <div class="plot" data-chart="id"> recebe o desenho de DRAW[id] e é redesenhado quando muda de largura.
// Paletas validadas com o script do dataviz (CVD e contraste): idiomas e rótulos de apoio.
(() => {
  const source = document.getElementById('chart-data');
  if (!source || !window.Plot) return;
  const data = JSON.parse(source.textContent);
  const en = document.documentElement.lang === 'en';
  const t = (english, portuguese) => en ? english : portuguese;
  const range = (low, high) => `${fmt(low)} ${t('to', 'a')} ${fmt(high)}`;
  const pairCount = (count, total, value) =>
    t(`${count} of ${total} verifiable pairs supported (${fmt(value)}%)`,
      `${count} de ${total} pares verificáveis sustentados (${fmt(value)}%)`);

  const LANG_COLOR = { en: '#257de0', es: '#f47230', pt: '#00b894', zh: '#6a4ce2' };
  const LANG_SHORT = { ...data.lang, zh: t('Chinese', 'Chinês') };
  const LABELS = [
    { key: 'supported', name: t('Supported', 'Sustentada'), color: '#00876c', text: '#fff' },
    { key: 'partial', name: t('Partial', 'Parcial'), color: '#4cc49d', text: '#141413' },
    { key: 'unsupported', name: t('Unsupported', 'Não sustentada'), color: '#f0682a', text: '#141413' },
    { key: 'unverifiable', name: t('Unverifiable', 'Inverificável'), color: '#b0aea5', text: '#141413' },
  ];
  const INK = '#141413';
  const MUTED = '#5e5d59';
  const GRID = '#e8e6dc';
  const TRACK = '#f0eee6';
  const HEAT = ['#e6f3ee', '#005c48'];

  const fmt = (v, d = 1) => v.toLocaleString(document.documentElement.lang, { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const pct = (a, b) => (b ? (100 * a) / b : null);
  const narrow = (w) => w < 440;
  const langLabel = (l, w) => (narrow(w) ? l.toUpperCase() : LANG_SHORT[l]);
  const group = (rows, key) => [...new Map(rows.map((r) => [r[key], null])).keys()].map((k) => [k, rows.filter((r) => r[key] === k)]);

  const base = (width) => ({
    width,
    style: { fontFamily: '"Hanken Grotesk", system-ui, sans-serif', fontSize: '13px', color: INK, background: 'transparent', overflow: 'visible' },
  });
  const tipStyle = { fontSize: 13, fill: '#fff', stroke: GRID, lineHeight: 1.35, textPadding: 10, maxRadius: 6 };

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const panel = (host, title, svg) => {
    const box = el('div', 'plot-panel');
    if (title) box.append(el('p', 'plot-panel-title', title));
    box.append(svg);
    host.append(box);
  };
  const legend = (host, items) => {
    const list = el('ul', 'plot-legend');
    items.forEach(({ name, color, cls }) => {
      const li = el('li');
      const sw = el('span', `plot-swatch ${cls ?? ''}`);
      if (color) sw.style.background = color;
      li.append(sw, document.createTextNode(name));
      list.append(li);
    });
    host.append(list);
  };

  // Barras horizontais com trilho, ponta arredondada e rótulo direto no fim da barra.
  // rows: [{ y, value, color, text, tip }], valores de 0 a max.
  function bars(rows, width, { max = 100, axis = true } = {}) {
    const small = narrow(width);
    const marginLeft = small ? 40 : 104;
    const marginRight = small ? 58 : 112;
    return Plot.plot({
      ...base(width),
      height: rows.length * 36 + (axis ? 26 : 4),
      marginLeft, marginRight, marginTop: 2, marginBottom: axis ? 24 : 2,
      x: { domain: [0, max], ticks: small ? 2 : 4, tickFormat: (d) => `${d}%`, label: null, tickSize: 0 },
      y: { domain: rows.map((r) => r.y), label: null, tickSize: 0, padding: 0.38 },
      axis: null,
      marks: [
        Plot.ruleX(small ? [0, 50, 100] : [0, 25, 50, 75, 100], { stroke: GRID }),
        Plot.barX(rows, { y: 'y', x1: 0, x2: max, fill: TRACK, rx2: 4 }),
        Plot.barX(rows, { y: 'y', x: 'value', fill: 'color', rx2: 4 }),
        Plot.text(rows, { y: 'y', x: 'value', text: (d) => (small ? d.short ?? d.text : d.text), dx: 8, textAnchor: 'start', fill: INK, fontWeight: 600, fontVariant: 'tabular-nums' }),
        Plot.axisY({ tickSize: 0, tickPadding: 10, fontWeight: 600, fontSize: 14, fill: INK }),
        axis ? Plot.axisX({ tickSize: 0, fill: MUTED, ticks: small ? [0, 50, 100] : [0, 25, 50, 75, 100], tickFormat: (d) => `${d}%` }) : null,
        Plot.tip(rows, Plot.pointerY({ y: 'y', x: 'value', title: 'tip', ...tipStyle })),
      ],
    });
  }

  const DRAW = {
    precision(host, width) {
      group(data.precision, 'collection').forEach(([collection, rows], gi, all) => {
        panel(host, collection, bars(rows.map((r) => {
          const v = pct(r.supported, r.verifiable);
          return {
            y: langLabel(r.lang, width), value: v, color: LANG_COLOR[r.lang],
            text: `${fmt(v)}% · ${r.supported}/${r.verifiable}`, short: `${fmt(v, 0)}%`,
            tip: `${data.lang[r.lang]} · ${collection}\n${pairCount(r.supported, r.verifiable, v)}`,
          };
        }), width, { axis: gi === all.length - 1 }));
      });
    },

    labels(host, width) {
      legend(host, LABELS);
      const small = narrow(width);
      const marginLeft = small ? 40 : 104;
      const inner = width - marginLeft - 8;
      group(data.labels, 'collection').forEach(([collection, rows], gi, all) => {
        const flat = rows.flatMap((r) => {
          const total = LABELS.reduce((t, l) => t + r[l.key], 0);
          return LABELS.map((l) => ({ y: langLabel(r.lang, width), lang: r.lang, label: l, n: r[l.key], total }));
        });
        const axis = gi === all.length - 1;
        const stack = { y: 'y', x: 'n', offset: 'normalize', order: LABELS.map((l) => l.name), z: (d) => d.label.name };
        panel(host, collection, Plot.plot({
          ...base(width),
          height: rows.length * 36 + (axis ? 26 : 4),
          marginLeft, marginRight: 8, marginTop: 2, marginBottom: axis ? 24 : 2,
          x: { domain: [0, 1], label: null },
          y: { domain: rows.map((r) => langLabel(r.lang, width)), label: null, padding: 0.38 },
          axis: null,
          marks: [
            Plot.barX(flat, Plot.stackX({ ...stack, fill: (d) => d.label.color, insetLeft: 1, insetRight: 1,
              title: (d) => `${data.lang[d.lang]} · ${collection}\n${d.label.name}: ${d.n} ${t('of', 'de')} ${d.total} ${t('pairs', 'pares')} (${fmt(pct(d.n, d.total))}%)`,
              tip: { ...tipStyle } })),
            Plot.text(flat, Plot.stackX({ ...stack, text: (d) => ((d.n / d.total) * inner >= 24 ? d.n : ''), fill: (d) => d.label.text, fontWeight: 600, fontVariant: 'tabular-nums' })),
            Plot.axisY({ tickSize: 0, tickPadding: 10, fontWeight: 600, fontSize: 14, fill: INK }),
            axis ? Plot.axisX({ tickSize: 0, fill: MUTED, ticks: small ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1], tickFormat: (d) => `${Math.round(d * 100)}%` }) : null,
          ],
        }));
      });
    },

    bootstrap(host, width) {
      const small = narrow(width);
      const rows = data.bootstrap.map((b) => ({
        ...b, y: `${langLabel(b.lang, width)} − ${small ? 'EN' : data.lang.en}`, color: LANG_COLOR[b.lang],
        tip: `${data.lang[b.lang]} − ${data.lang.en}\n${t('Difference', 'Diferença')}: ${fmt(b.diff)} ${t('pp', 'p.p.')}\n${t('95% interval', 'Intervalo de 95%')}: ${range(b.low, b.high)} ${t('pp', 'p.p.')}`,
      }));
      panel(host, null, Plot.plot({
        ...base(width),
        height: rows.length * 56 + 70,
        marginLeft: small ? 70 : 150, marginRight: small ? 16 : 120, marginTop: 30, marginBottom: 40,
        x: { domain: [-25, 15], label: null },
        y: { domain: rows.map((r) => r.y), label: null, padding: 0.5 },
        axis: null,
        marks: [
          Plot.gridX({ ticks: [-20, -10, 10], stroke: GRID, strokeOpacity: 1 }),
          Plot.ruleX([0], { stroke: INK, strokeWidth: 1.5 }),
          Plot.text([t('← lower than English', '← menor que no inglês')], { x: -1, frameAnchor: 'top', dy: -18, textAnchor: 'end', fill: MUTED }),
          Plot.text([t('higher →', 'maior →')], { x: 1, frameAnchor: 'top', dy: -18, textAnchor: 'start', fill: MUTED }),
          Plot.ruleY(rows, { y: 'y', x1: 'low', x2: 'high', stroke: 'color', strokeWidth: 3, strokeLinecap: 'round' }),
          Plot.tickX(rows, { y: 'y', x: 'low', stroke: 'color', strokeWidth: 2, inset: 8 }),
          Plot.tickX(rows, { y: 'y', x: 'high', stroke: 'color', strokeWidth: 2, inset: 8 }),
          Plot.dot(rows, { y: 'y', x: 'diff', r: 7, fill: 'color', stroke: '#fff', strokeWidth: 2 }),
          small ? Plot.text(rows, { y: 'y', x: 'diff', text: (d) => `${fmt(d.diff)}`, dy: -16, fill: INK, fontWeight: 600 })
            : Plot.text(rows, { y: 'y', x: 'high', text: (d) => `${fmt(d.diff)} ${t('pp', 'p.p.')}`, dx: 14, textAnchor: 'start', fill: INK, fontWeight: 600 }),
          Plot.axisY({ tickSize: 0, tickPadding: 12, fontWeight: 600, fontSize: 14, fill: INK }),
          Plot.axisX({ tickSize: 0, fill: MUTED, ticks: [-20, -10, 0, 10], tickFormat: (d) => (d > 0 ? `+${d}` : `${d}`.replace('-', '−')), label: t('Difference in citation precision (percentage points)', 'Diferença de precisão (pontos percentuais)'), labelAnchor: 'center', labelArrow: 'none', labelOffset: 36 }),
          Plot.tip(rows, Plot.pointerY({ y: 'y', x: 'diff', title: 'tip', ...tipStyle })),
        ],
      }));
    },

    bounds(host, width) {
      const small = narrow(width);
      const rows = data.bounds.map((b) => ({
        ...b, y: langLabel(b.lang, width), color: LANG_COLOR[b.lang],
        tip: `${data.lang[b.lang]}\n${t('Strict estimate', 'Estimativa estrita')}: ${fmt(b.strict)}%\n${t('Worst case', 'Pior caso')}: ${fmt(b.low)}% · ${t('best case', 'melhor caso')}: ${fmt(b.high)}%`,
      }));
      legend(host, [{ name: t('Strict estimate', 'Estimativa estrita'), cls: 'is-dot' }, { name: t('Worst and best cases', 'Pior e melhor caso'), cls: 'is-range' }]);
      panel(host, null, Plot.plot({
        ...base(width),
        height: rows.length * 44 + 46,
        marginLeft: small ? 40 : 104, marginRight: small ? 16 : 130, marginTop: 6, marginBottom: 40,
        x: { domain: [60, 78], label: null },
        y: { domain: rows.map((r) => r.y), label: null, padding: 0.4 },
        axis: null,
        marks: [
          Plot.gridX({ ticks: [60, 65, 70, 75], stroke: GRID, strokeOpacity: 1 }),
          Plot.ruleY(rows, { y: 'y', x1: 'low', x2: 'high', stroke: 'color', strokeOpacity: 0.32, strokeWidth: 14, strokeLinecap: 'round' }),
          Plot.dot(rows, { y: 'y', x: 'strict', r: 6, fill: 'color', stroke: '#fff', strokeWidth: 2 }),
          small ? null : Plot.text(rows, { y: 'y', x: 78, text: (d) => (d.low === d.high ? `${fmt(d.strict)}%` : `${fmt(d.low)}–${fmt(d.high)}%`), dx: 12, textAnchor: 'start', fill: INK, fontWeight: 600 }),
          Plot.axisY({ tickSize: 0, tickPadding: 12, fontWeight: 600, fontSize: 14, fill: INK }),
          Plot.axisX({ tickSize: 0, fill: MUTED, ticks: [60, 65, 70, 75], tickFormat: (d) => `${d}%`, label: t('Round 2 citation precision', 'Precisão de citação, rodada 2'), labelAnchor: 'center', labelArrow: 'none', labelOffset: 36 }),
          Plot.tip(rows, Plot.pointerY({ y: 'y', x: 'strict', title: 'tip', ...tipStyle })),
        ],
      }));
    },

    strata(host, width) {
      group(data.strata, 'stratum').forEach(([stratum, rows], gi, all) => {
        panel(host, data.stratum[stratum], bars(rows.map((r) => {
          const v = pct(r.supported, r.verifiable);
          return {
            y: langLabel(r.lang, width), value: v, color: LANG_COLOR[r.lang],
            text: `${fmt(v)}% · ${r.supported}/${r.verifiable}`, short: `${fmt(v, 0)}%`,
            tip: `${data.lang[r.lang]} · ${data.stratum[stratum]}\n${pairCount(r.supported, r.verifiable, v)}`,
          };
        }), width, { axis: gi === all.length - 1 }));
      });
    },

    questions(host, width) {
      const small = narrow(width);
      const color = Plot.scale({ color: { type: 'linear', domain: [0, 100], range: HEAT, interpolate: 'lab' } });
      const key = el('div', 'plot-legend heat-key');
      key.innerHTML = `<span>0%</span><span class="heat-ramp" style="background:linear-gradient(90deg, ${HEAT[0]}, ${HEAT[1]})"></span><span>100%</span><span class="plot-swatch is-empty"></span><span>${t('no verifiable pairs', 'sem pares verificáveis')}</span>`;
      host.append(key);
      const langs = ['en', 'es', 'pt'];
      const marginLeft = small ? Math.round(width * 0.54) : Math.min(260, Math.max(120, width * 0.42));
      const labelSize = small ? 12.5 : 13.5;
      group(data.questions, 'stratum').forEach(([stratum, rows], gi) => {
        const cells = rows.map((r) => {
          const v = r.supported + r.partial + r.unsupported;
          const value = pct(r.supported, v);
          return {
            ...r, x: small ? r.lang.toUpperCase() : LANG_SHORT[r.lang], v, value,
            fill: value == null ? TRACK : color.apply(value),
            ink: value != null && d3.lab(color.apply(value)).l < 58 ? '#fff' : INK,
            label: v ? `${r.supported}/${v}` : '—',
            tip: `${r.short} · ${data.lang[r.lang]}\n${v ? pairCount(r.supported, v, value) : t('No verifiable pairs', 'Nenhum par verificável')}\n${LABELS.slice(1).map((label) => `${label.name} ${r[label.key]}`).join(' · ')}`,
          };
        });
        const order = [...new Set(rows.map((r) => r.short))];
        const cellW = Math.min(96, (width - marginLeft - 4) / 3);
        panel(host, data.stratum[stratum], Plot.plot({
          ...base(width),
          height: order.length * 34 + (gi === 0 ? 28 : 6),
          marginLeft, marginRight: Math.max(4, width - marginLeft - cellW * 3), marginTop: gi === 0 ? 26 : 4, marginBottom: 2,
          x: { domain: langs.map((l) => (small ? l.toUpperCase() : LANG_SHORT[l])), label: null, padding: 0 },
          y: { domain: order, label: null, padding: 0 },
          axis: null,
          marks: [
            Plot.cell(cells, { x: 'x', y: 'short', fill: 'fill', inset: 1, rx: 3, title: 'tip', tip: { ...tipStyle } }),
            Plot.text(cells, { x: 'x', y: 'short', text: 'label', fill: 'ink', fontWeight: 600, fontVariant: 'tabular-nums' }),
            Plot.axisY({ tickSize: 0, tickPadding: 8, fontSize: labelSize, fill: INK, lineWidth: (marginLeft - 12) / labelSize, textOverflow: 'ellipsis' }),
            gi === 0 ? Plot.axisX({ anchor: 'top', tickSize: 0, fontWeight: 600, fill: INK, fontSize: 13.5 }) : null,
          ],
        }));
      });
    },

    retrospective(host, width) {
      data.retrospective.forEach((r, gi, all) => {
        const langs = ['en', 'es', 'pt', 'zh'].filter((l) => r[l] != null);
        panel(host, en ? r.collection : r.collection.replace('(', '· ').replace(')', ' perguntas'), bars(langs.map((l) => ({
          y: langLabel(l, width), value: r[l], color: LANG_COLOR[l], text: `${fmt(r[l])}%`,
          tip: `${data.lang[l]} · ${r.collection}\n${t('Mean strict score', 'Pontuação estrita média')}: ${fmt(r[l])}%`,
        })), width, { axis: gi === all.length - 1 }));
      });
    },

    coverage(host, width) {
      panel(host, null, bars(data.coverage.map((c) => {
        const v = pct(c.cited, c.sentences);
        return {
          y: langLabel(c.lang, width), value: v, color: LANG_COLOR[c.lang],
          text: `${fmt(v)}% · ${c.cited}/${c.sentences}`, short: `${fmt(v, 0)}%`,
          tip: `${data.lang[c.lang]}\n${t(`${c.cited} of ${c.sentences} sentences with at least one citation (${fmt(v)}%) across ${c.answers} answers`, `${c.cited} de ${c.sentences} frases com pelo menos uma citação (${fmt(v)}%), em ${c.answers} respostas`)}`,
        };
      }), width));
    },
  };

  const render = (host) => {
    const width = Math.floor(host.clientWidth);
    if (!width || Math.abs(width - (host._width ?? 0)) < 4) return;
    host._width = width;
    host.replaceChildren();
    try {
      DRAW[host.dataset.chart]?.(host, width);
      host.classList.add('is-drawn');
    } catch (error) {
      host.replaceChildren();
      console.error(`${t('Chart', 'Gráfico')} ${host.dataset.chart}:`, error);
    }
  };
  const hosts = [...document.querySelectorAll('.plot[data-chart]')];
  const observer = new ResizeObserver((entries) => entries.forEach((e) => render(e.target)));
  hosts.forEach((host) => { render(host); observer.observe(host); });
})();
