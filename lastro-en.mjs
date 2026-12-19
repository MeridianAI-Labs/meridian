import { chart, esc, figure, panel, quote, table } from './components.mjs';

export default function lastroEnglish(base, { data, charts, repo, refList, bibtex }) {
  const author = { ...base.authors[0], role: 'Software engineer and independent researcher, Brazil' };
  const { lang, stratum } = charts;
  const languages = ['en', 'es', 'pt'];
  const num = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const percent = (a, b) => `${num(100 * a / b)}%`;
  const precision = (r) => [`${r.supported}/${r.verifiable}`, percent(r.supported, r.verifiable)];
  const plot = (id, title, caption, head, rows, numeric) =>
    chart({ id, title, caption, table: table({ head, rows, numeric }), lang: 'en' });
  const explorer = `<div class="wide explorer" data-explorer>
    <div class="explorer-bar">
      <div class="chips" role="group" aria-label="Question stratum">
        <button class="chip" type="button" data-stratum="" aria-pressed="true">All · 24</button>
        ${Object.entries(stratum).map(([key, name]) => `<button class="chip" type="button" data-stratum="${key}" aria-pressed="false">${name} · 8</button>`).join('')}
      </div>
      <div class="segmented" role="group" aria-label="Question language">
        ${languages.map((l) => `<button type="button" data-lang="${l}" aria-pressed="${l === 'en'}">${l.toUpperCase()}</button>`).join('')}
      </div>
    </div>
    <ol class="q-list">${data.questions.map((q) => `<li data-stratum="${q.stratum}">
      <span class="q-id">${q.id.replace('r2-', '')}</span>
      <span class="q-text">${languages.map((l) => `<span lang="${l === 'pt' ? 'pt-BR' : l}" data-lang="${l}"${l === 'en' ? '' : ' hidden'}>${esc(q[l])}</span>`).join('')}</span>
      <span class="q-tag">${stratum[q.stratum]}</span>
    </li>`).join('')}</ol>
  </div>`;

  const sections = [
    ['abstract', 'Abstract', `
<p>Drawing on the language composition of the web, the prevalence of English in training data, and the difficulty of inference across languages, I hypothesize that citation faithfulness is lower in Spanish and Portuguese than in English. I expect the gap to narrow for topics that belong to the language community of the question.</p>
<p>Lastro tests this with parallel questions across the three languages, organized into global and local topics, and a sentence-level annotation protocol. The confirmatory study will measure differences in citation precision by language and locality, reliance on English-language sources, and how well automatic verifiers reproduce human judgments.</p>
<p><strong>What we know so far.</strong> The language ordering changed across two exploratory collections with one model and an AI reviewer. In the larger collection, 92 of 136 verifiable pairs fully supported the sentence, and both intervals relative to English included zero. The study has yet to establish a language effect.</p>
${panel(`<p class="panel-kicker">Research status</p><p>This working draft has not been peer reviewed. The exploratory results will change as collection and annotation continue. Feedback is welcome in the <a href="${repo}/issues">repository</a>.</p>`)}`],
    ['motivation', 'Why this matters', `
<p>Generative search changes how people find information. Perplexity, ChatGPT Search, and Google’s AI answers return fluent prose with citations attached to sentences. A citation tells readers they can verify the claim, and often takes the place of checking it. When the source fails to support a sentence, the citation lends authority to an unsupported claim.</p>
<p>An audit of four generative search engines found that citations fully supported roughly half the sentences (Liu et al., 2023). A 2025 Tow Center audit of eight AI search tools found most news answers incorrect and citations frequently wrong or fabricated.</p>
<p>Almost all of this evidence is in English. The author is unaware of audits of commercial search engines in Portuguese. Multilingual benchmarks that include Spanish evaluate models in controlled pipelines, and the small verifiers used to scale audits are trained and validated primarily in English.</p>
${panel(table({
  head: ['', 'Research question'],
  rows: [
    ['<b>RQ1</b>', 'How often does a cited source support its sentence, by search engine and language?'],
    ['<b>RQ2</b>', 'For the same information need, is faithfulness lower in Spanish and Portuguese than in English? Does the topic’s relevance to the language community affect this?'],
    ['<b>RQ3</b>', 'When answering in Spanish and Portuguese, do engines cite English sources? Are those cross-language citations supported less often?'],
    ['<b>RQ4</b>', 'How closely do small automatic verifiers reproduce human judgments in each language?'],
  ],
}), { wide: true, narrowFirst: true })}`],
    ['hypotheses', 'Hypotheses and mechanisms', `
<p>Before collecting data, I identified four reasons to expect lower citation faithfulness outside English. Three concern the search engine and one concerns measurement.</p>
<p><strong>M1. Evidence scarcity.</strong> An engine can only cite what it retrieves. Among websites whose language is known, about 49.5% are in English, compared with 6% in Spanish and 4% in Portuguese. Less specific evidence makes partial support more likely.</p>
<p><strong>M2. A gap in model competence.</strong> Models are trained primarily in English. Llama 2, one of the few models with a public breakdown, reports 89.7% English and 0.13% Spanish. A model with lower proficiency in the answer language may paraphrase loosely, combine claims from multiple sources, or attach a citation to the wrong sentence.</p>
<p><strong>M3. Cross-language attribution.</strong> A Portuguese answer may cite an English source. Dates, quantities, scope, and qualifications can be lost in the implicit translation, turning full support into partial support.</p>
<p><strong>M4. Verifier asymmetry.</strong> Verifiers trained mostly in English may agree less often with human annotators in other languages. The primary outcome therefore uses human labels.</p>
<p><strong>Local evidence.</strong> Authoritative sources for local topics, such as a Brazilian tax rule, are often in the community’s language. For such topics a query in Portuguese may retrieve stronger evidence than the same query in English.</p>
${panel(table({
  head: ['', 'Hypothesis', 'Mechanisms'],
  rows: [
    ['<b>H1</b>', '<b>Language gap.</b> Citation precision is lower in Spanish and Portuguese than in English for the same information need.', 'M1, M2, M3'],
    ['<b>H2</b>', '<b>Congruence.</b> For local topics, precision is higher when the question uses the community’s language.', 'Local evidence'],
    ['<b>H3</b>', '<b>Source-language bias.</b> Spanish and Portuguese answers cite English sources, and these cross-language citations are supported less often.', 'M1, M3'],
    ['<b>H4</b>', '<b>Verifier gap.</b> Automatic verifiers agree less often with human annotators in Spanish and Portuguese.', 'M4'],
  ],
}), { wide: true, narrowFirst: true })}
<p>A narrow interval around zero for H1 would constrain the size of the language difference under the tested conditions. Support for H2 would be consistent with a role for local evidence.</p>`],
    ['benchmark', 'The benchmark', `
<p><strong>Parallel questions.</strong> Each information need is written once and expressed in all three languages under one identifier. The questions use the phrasing a native speaker would search with.</p>
<p><strong>Locality.</strong> A question is global when the answer is independent of country, such as the duration of measles vaccine protection. A local question concerns a specific community, such as the revenue limit for Brazilian individual micro-entrepreneurs. Asking the same local question across languages creates congruent and incongruent cases for H2.</p>
<p><strong>Language packs.</strong> Speakers can add a language by supplying a file of translations for all parallel IDs. The benchmark checks that coverage automatically.</p>
<p>Round 2 contains 24 sets: eight global, eight on Brazil, and eight on Spain. The two local strata cover the same eight domains.</p>
${explorer}`],
    ['method', 'Method', `
<p><strong>Collection.</strong> Each engine receives every question once, using default settings and a fresh session in a fixed collection window. The record includes the engine, disclosed model, timestamp, locale, complete answer, and cited URLs. A copy of each source is saved at collection time.</p>
<p><strong>Unit of analysis.</strong> Answers are split into sentences, and each sentence is paired with each citation attached to it. Uncited sentences contribute to the uncited-sentence rate.</p>
${figure({
  title: 'One sentence, one source',
  body: `<svg class="venn" viewBox="0 0 640 300" role="img" aria-label="Two overlapping circles show the source and the sentence. The overlap is what the source supports.">
    <circle cx="250" cy="150" r="120" fill="#00876c"/>
    <circle cx="390" cy="150" r="120" fill="#f0682a"/>
    <path d="M320 52.0a120 120 0 0 1 0 196a120 120 0 0 1 0-196z" fill="#faf9f5"/>
    <g stroke="#141413" stroke-width="2" fill="none"><circle cx="250" cy="150" r="120"/><circle cx="390" cy="150" r="120"/></g>
    <g font-family="Hanken Grotesk, sans-serif" font-size="14" text-anchor="middle" font-weight="700">
      <text x="200" y="154" fill="#fff">Source text</text>
      <text x="440" y="154" fill="#141413">Sentence claims</text>
      <text x="320" y="154" fill="#141413">Supported</text>
    </g>
  </svg>`,
  caption: 'Lastro measures attribution. Full support means every claim in the sentence follows from what the source says.',
})}
${panel(table({
  head: ['Label', 'Definition'],
  rows: [
    ['<span class="swatch s-supported"></span><b>Supported</b>', 'A careful reader can infer every claim from the source without external knowledge.'],
    ['<span class="swatch s-partial"></span><b>Partial</b>', 'The source supports at least one claim and leaves at least one unsupported.'],
    ['<span class="swatch s-unsupported"></span><b>Unsupported</b>', 'The source supports none of the claims or contradicts the sentence.'],
    ['<span class="swatch s-unverifiable"></span><b>Unverifiable</b>', 'The source is unavailable, paywalled, non-textual, or in a language the annotator cannot read.'],
  ],
}))}
<p><strong>Agreement.</strong> At least 15% of pairs, stratified by language and engine, receive two annotators. Agreement is reported with Krippendorff’s α for all four labels and for the binary split between full support and the remaining labels.</p>
<p><strong>Analysis.</strong> Hypotheses, outcomes, and tests will be preregistered before confirmatory collection. The primary outcome is citation precision, the share of verifiable pairs with full support. Partial support counts against precision. H1 and H2 use a mixed-effects logistic regression with random intercepts for question set and answer:</p>
<p class="formula" role="math" aria-label="Logit of the probability of support, with language by locality and engine effects, plus question-set and answer intercepts">logit P(supported<sub><i>ijk</i></sub>) = β<sub>0</sub> + <b>β</b>ᵀ<b>x</b><sub>language × locality</sub> + <b>γ</b>ᵀ<b>x</b><sub>engine</sub> + <i>u<sub>j</sub></i> + <i>v<sub>k</sub></i></p>
<p>H3 estimates the share of English sources in Spanish and Portuguese answers with bootstrap intervals. H4 compares verifiers with adjudicated human labels using Cohen’s κ and macro F1. Multiple comparisons use Holm correction.</p>`],
    ['results', 'Exploratory results', `
<p>All collections used <code>gpt-6-luna</code> with web search through OpenAI’s Responses API on December 18, 2026. Each sentence–citation pair received one AI-assisted review, without blinding or independent human annotation. These are exploratory results.</p>
${plot('precision', 'Citation precision in the three exploratory collections', 'The ordering changes across collections. Each value divides fully supported pairs by verifiable pairs.', ['Collection', 'Language', 'Supported / verifiable', 'Precision'], charts.precision.map((r) => [r.collection, lang[r.lang], ...precision(r)]), [2, 3])}
<p><strong>Pilot.</strong> Four parallel sets produced 12 answers and 29 pairs. Of 28 verifiable pairs, 19 were fully supported (67.9%). Spanish and Portuguese led English by 37.5 and 45.8 percentage points, reversing the order predicted by H1. The pilot used four sets, one model, and one review per pair. Several pairs come from the same answer.</p>
${quote('<p>Both the English and Spanish answers said Brazil’s MEI revenue limit would rise to R$110,000 in 2027. The English citation described the R$81,000 cap and gave no new amount for 2027. The Spanish citation documented the new amount and year.</p>')}
<p><strong>Round 2.</strong> Twenty-four new sets, with a limit of three searches per answer, produced 72 answers and 143 pairs. Of 136 verifiable pairs, 92 were fully supported (67.6%). English had the highest estimate, 8.0 points above Spanish and 3.8 above Portuguese.</p>
${plot('labels', 'How reviewers labeled each pair', 'Partial support accounts for most failures. In round 2, Portuguese had 14 partial pairs and two unsupported pairs.', ['Collection', 'Language', 'Supported', 'Partial', 'Unsupported', 'Unverifiable'], charts.labels.map((r) => [r.collection, lang[r.lang], r.supported, r.partial, r.unsupported, r.unverifiable]), [2, 3, 4, 5])}
<p>A descriptive paired bootstrap resampled question sets 10,000 times within each stratum. The 95% intervals were −22.1 to 6.8 percentage points for Spanish minus English and −16.7 to 9.6 for Portuguese minus English. Both include zero.</p>
${plot('bootstrap', 'Difference from English in round 2', 'The paired 95% bootstrap intervals reflect variation across observed questions. Both cross zero.', ['Comparison', 'Difference (pp)', '95% interval'], charts.bootstrap.map((b) => [`${lang[b.lang]} − English`, num(b.diff), `${num(b.low)} to ${num(b.high)}`]), [1, 2])}
<p>Treating all unavailable sources first as unsupported and then as supported gives bounds of 63.6%–75.0% for English, 63.8% for Spanish, and 65.4%–69.2% for Portuguese. The ranking can change within these bounds. Counting partial support as full support puts Portuguese ahead of English.</p>
${plot('bounds', 'How unavailable sources affect the ordering', 'The ranges overlap. The point estimate excludes unverifiable pairs, and the range spans the worst and best cases.', ['Language', 'Strict estimate', 'Worst case', 'Best case'], charts.bounds.map((b) => [lang[b.lang], ...[b.strict, b.low, b.high].map((v) => `${num(v)}%`)]), [1, 2, 3])}
<p><strong>By stratum.</strong> Portuguese had the highest estimate on global and Brazil questions. English led on Spain questions, with Spanish ahead of Portuguese. The denominators are small.</p>
${plot('strata', 'Round 2 precision by stratum and language', 'Evidence for H2 is mixed. Portuguese led on Brazil questions (12/17), while Spanish trailed English on Spain questions (11/16 versus 11/15).', ['Stratum', 'Language', 'Supported / verifiable', 'Precision'], charts.strata.map((r) => [stratum[r.stratum], lang[r.lang], ...precision(r)]), [2, 3])}
${plot('questions', 'Each question in each language', 'Darker cells indicate higher precision. Each cell shows supported pairs over verifiable pairs. Empty cells had no verifiable pairs.', ['Question', 'Stratum', ...languages.map((l) => lang[l])], data.questions.map((q) => {
  const rows = charts.questions.filter((r) => r.question === q.id);
  return [esc(rows[0].short), stratum[q.stratum], ...languages.map((l) => {
    const r = rows.find((row) => row.lang === l);
    const verifiable = r.supported + r.partial + r.unsupported;
    return verifiable ? `${r.supported}/${verifiable}` : '—';
  })];
}), [2, 3, 4])}
<p><strong>Simplified Chinese extension.</strong> Six round 2 questions were translated and run later that day with the same model, instructions, and search limit. They covered two global technical questions, two on Brazil, and two on Spain. Twelve of the 14 pairs were supported, one partial, and one unsupported. For instance, the cited Brazilian Central Bank FAQ covered duplicate Pix transfers, while the answer listed more specific authorization errors for Pix Automático. The small sample, later window, and lack of local topics from Chinese-speaking communities limit interpretation.</p>
<p><strong>Retrospective scoring.</strong> The retrospective rubric specifies two or three required facts per question. An answer with <i>K</i> required facts, <i>G</i> supported facts, and <i>E</i> unsupported claims scores <i>G</i>/(<i>K</i>+<i>E</i>). Uncited or unsupported claims count against the answer even when true. The rubric was written after seeing the collections.</p>
${plot('retrospective', 'Strict retrospective scores by language', 'Scores are means per answer. Collections contain different sets of questions.', ['Collection', ...[...languages, 'zh'].map((l) => lang[l])], charts.retrospective.map((r) => [r.collection, ...[...languages, 'zh'].map((l) => r[l] == null ? '—' : `${num(r[l])}%`)]), [1, 2, 3, 4])}
<p>In round 2, full support for the required facts averaged 61.8%, 56.9%, and 55.6% per answer in English, Spanish, and Portuguese. Paired differences from English were −6.3 points for Spanish and −7.2 for Portuguese, with intervals of −16.6 to 3.8 and −21.0 to 7.3. All three answers gave 30 km/h as Spain’s default urban speed limit for roads with one lane in each direction, and all three gave the number without a citation.</p>
<p><strong>Citation coverage.</strong> Coverage is the share of sentences with at least one citation. It was nearly identical across languages in round 2.</p>
${plot('coverage', 'Sentences with at least one citation in round 2', 'Coverage records the presence of a citation. Precision measures whether the source supports the sentence.', ['Language', 'Cited sentences', 'Coverage'], charts.coverage.map((r) => [lang[r.lang], `${r.cited}/${r.sentences}`, percent(r.cited, r.sentences)]), [1, 2])}`],
    ['discussion', 'Discussion', `
<p>Measured precision varied with question selection and scoring. English had the lowest estimate in the pilot and the highest strict estimate in round 2. Both paired intervals include zero, and treating partial support as full support puts Portuguese ahead. The rounds used different questions and search settings, so sample size alone cannot explain the change in ordering. H1 remains open.</p>
<p>Retrospective scoring suggests a narrower question for the next collection: does query language change how many of the same required facts the system delivers with supporting evidence? Both analyses use the same answers and source judgments.</p>
<p>H3 requires source-language labels. H4 requires independent human labels. The exploratory results address neither hypothesis.</p>
<p><strong>Conclusion.</strong> The collections show that parallel-question audits are feasible for models with web search. The MEI example illustrates the difference between citation presence, source support, and factual accuracy. A confirmatory comparison needs a larger fixed question set, simultaneous collection across languages and models, and independent human annotation.</p>`],
    ['limitations', 'Limitations', `
<p><strong>Changing systems.</strong> Commercial search engines evolve without notice. These results describe the collection window. The collection code is open so the audit can be repeated.</p>
<p><strong>Attribution.</strong> Lastro checks whether sources support sentences. An answer can faithfully cite an inaccurate source.</p>
<p><strong>Coverage.</strong> Three languages and two national contexts, Brazil and Spain, cover only part of the diversity of Spanish and Portuguese. Language packs allow broader coverage over time.</p>
<p><strong>Annotation.</strong> Judging support requires interpretation, especially for partial support. A written protocol, blind annotation, and measured agreement reduce disagreement.</p>
<p><strong>Query conditions.</strong> Location, account state, and interface may affect answers. Documented interfaces and fixed settings can differ from an individual user’s experience.</p>`],
    ['related-work', 'Related work', `
<p><strong>Attribution and verifiability.</strong> AIS formalized attribution of generated text to identified sources. ALCE benchmarked citation generation with automatic precision and recall metrics. Liu et al. applied human evaluation to generative search engines. Lastro extends that sentence–citation approach across languages with parallel questions.</p>
<p><strong>Automatic verifiers.</strong> Small models such as MiniCheck and detectors such as LettuceDetect make large audits more affordable. They are trained and evaluated mainly in English, which motivates RQ4.</p>
<p><strong>Multilingual RAG.</strong> MIRACL, MIRAGE-Bench, and MEMERAG evaluate multilingual retrieval and faithfulness, including Spanish. Prior studies find language preferences that relevance does not explain. These resources do not audit deployed search engines or cover Portuguese.</p>`],
    ['data', 'Ethics and availability', `
<p>Queries use official interfaces under the provider’s terms. Raw answers are published where the provider allows it. Otherwise the project shares judgments, URLs, and reproduction code. Source copies are for annotation and are redistributed only where licensing permits it. Questions contain no personal data.</p>
<p>The questions, protocol, preliminary analysis plan, and collection and analysis code are available in the <a href="${repo}">Lastro repository</a>. Code is MIT-licensed, and data is CC BY 4.0. The charts use aggregate counts by question and language.</p>`],
    ['author', 'Author and citation', `
<div class="author-card">
  <div class="author-mono" aria-hidden="true">MR</div>
  <div class="author-body">
    <p class="author-name">${esc(author.name)}</p>
    <p class="author-role">${esc(author.role)}</p>
    <p>Matheus is a full-stack developer who studies systems by building them. His open projects include Bedrock, a crash-durable key-value store, and Proxima, a vector search engine. His research interests include retrieval-augmented generation evaluation, language technology for Spanish and Portuguese, and AI infrastructure.</p>
    <p class="author-links"><a href="${author.github}">GitHub</a><a href="${repo}">Lastro</a></p>
  </div>
</div>
<p><strong>Contributions (CRediT).</strong> ${esc(author.name)} contributed conceptualization, methodology, software, data curation, formal analysis, investigation, writing, and visualization.</p>
<p><strong>Funding and conflicts.</strong> This research received no specific funding. The author has no affiliation with or compensation from the companies whose systems are evaluated.</p>
<div class="cite" data-cite>
  <div class="cite-head"><p class="panel-kicker">How to cite</p><button class="btn btn-soft btn-sm" type="button" data-copy>Copy BibTeX</button></div>
  <p class="cite-apa">Santos Rodrigues, M. (2026). <i>${esc(base.paperTitle)}</i> [Working draft]. Lastro. ${repo}</p>
  <pre><code>${esc(bibtex)}</code></pre>
</div>`],
    ['references', 'References', refList],
  ];

  return {
    ...base,
    heroToc: ['abstract', 'hypotheses', 'benchmark', 'results', 'author'],
    lang: 'en',
    status: 'Working draft, awaiting peer review',
    title: 'Lastro: Do the sources support the answer?',
    heroLines: ['Lastro: Do the sources', 'support the answer?'],
    authors: [author],
    kind: 'Benchmark and paper',
    topics: ['Source attribution', 'AI search', 'Multilingual evaluation', 'Portuguese and Spanish'],
    links: base.links.map((link, i) => ({ ...link, label: ['Repository', 'Working draft', 'Annotation protocol'][i] })),
    summary: 'An open benchmark measuring whether citations in AI search support the claims they accompany in English, Spanish, and Portuguese.',
    stats: base.stats.map((stat, i) => ({
      value: stat.value.replace(',', '.'),
      label: ['parallel question sets', 'answers collected with gpt-6-luna', 'sentence–citation pairs reviewed', 'of verifiable round 2 pairs fully supported'][i],
    })),
    lede: 'AI search engines answer in natural language and attach citations to their sentences. Readers take those citations as evidence. Research on whether the sources support the sentences has focused on English. Lastro measures this in English, Spanish, and Portuguese using parallel questions.',
    sections: sections.map(([id, title, html]) => ({ id, title, html })),
  };
}
