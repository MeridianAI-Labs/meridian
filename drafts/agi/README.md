# The client calls back

*We expect AI to match professional work on four in five Remote Labor Index briefs in the second half of 2027. What happens when the client changes the brief?*

**Forecast and secondary analysis · 29 December 2026**
Matheus Santos Rodrigues proposed the research question and directed the editorial and visual approach. AI models assisted with research, writing, analysis code, review, page design and illustration. The forecast uses public records. The separate pilot has no human comparison.

**October 2027 is our central estimate for the best AI agent to reach 80% on the Remote Labor Index.** The test ends when the agent submits its work. In an office that can be when the trouble starts.

A sales director changes the definition of a sale. Cancelled orders must now come out of last quarter’s figures. An analyst revises the spreadsheet, checks the totals and sends it back. The board deck, prepared a week earlier, still boasts of a record quarter.

A spreadsheet test would reward the analyst. Who remembers the slides?

In October 2025 the best agent on the [Remote Labor Index](https://scale.com/blog/rli) matched a professional freelancer on 2.5% of assignments. By December 2026 Claude Opus 5.6 managed [52.92%](https://labs.scale.com/leaderboard/rli). Nearly three fifths of the entire gain came in the last two months.

One entry matters a great deal. [OfficeChai](https://officechai.com/ai/claude-opus-5-6-matches-or-beats-human-professionals-on-52-9-of-real-freelance-projects-up-from-21-3-for-opus-5-5/) reports that Opus 5.6, entered on 23 December, ran at Max effort, while Opus 5.5 and Fable 5.2 ran at High. Some of the jump may reflect more computing time per assignment. The leaderboard does not give us a matched comparison. Leave out Opus 5.6 and our central crossing moves five months, to March 2028.

**We kept underestimating the pace.** We ran four backtests, rebuilding each forecast with only the records then available. Six months later every median forecast was low, by 14 to 47 percentage points. The logistic curve assumes gains are fastest halfway to the ceiling and slow near either end. It had the lowest mean absolute error (MAE), the average size of a miss regardless of direction. Its September forecast missed December by 20 points. The median missed by 26. If that pattern persists, October 2027 will prove too late. The four windows overlap and share the same surge, so they offer little evidence that the bias will last.

The Gompertz curve allows a longer slowdown near the finish. Together the four curves put the crossing between May 2027 and November 2028. Changing the length of the history or letting the curves choose their starting level puts the combined forecast between May 2027 and April 2028. Neither range is a confidence interval. We keep the median to limit the influence of any one curve, at the cost of a worse historical fit than the logistic model.

## The vacancy that never opens

Every morning a clerk matches invoices to orders and receipts. The figures are available and the rules are clear. Then a supplier calls. A manager agreed to a higher price over lunch. Nobody updated the order.

**Our editorial judgement for 2028** is that firms could delegate much of the morning’s work. Standard claims, recurring reports and routine customer requests share the same conditions. The information is available, the rules are stable and supervisors can check exceptions cheaply. The first sign might be a clerk who leaves and is never replaced.

The [International Labour Organization](https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure) ranks clerical work as most exposed but expects more jobs to change than disappear. An 80% freelance score says nothing about the share of jobs lost. That depends on review costs, exceptions and demand for cheaper services.

The supplier’s call is harder. Who can authorise the change? Should the agent hold payment until the dispute is settled?

## The missing phone call

Scale and the Center for AI Safety collected freelance work across 23 categories. Reviewers compare each submission with an accepted professional delivery. The median job took a person 11.5 hours. The score is the share of briefs one system clears. An hour and a week each count once. The test excludes direct client contact and long-term evaluation.

At [DeliverBench](https://deliverbench.github.io/), nine systems tackled 11 projects each. Each project had eight to 21 linked subtasks. In nine projects most files arrived after work began, forcing revisions.

On the [nine-system leaderboard](https://deliverbench.github.io/), GPT-6.3 Astra with Codex cleared four projects. Opus 5.6 with Claude Code cleared two. [Table 5 of the paper](https://arxiv.org/pdf/2611.03412#page=22) lists seven earlier systems, neither of these among them. Different briefs, tools and judges prevent us from isolating the cost of revisions. The AI judge, GPT-6 Luna, required 75 out of 100. Each system had one validated run per project. A single project moves the rate by nine percentage points.

**Our conditional bet is the first half of 2028.** Clearing 80% requires nine of 11 projects. Starting at four, the freelance curves give a median crossing in April 2028. Individual dates span August 2027 to September 2029. One fewer initial success shifts the median to June 2028. Borrowing the growth rate is our weakest assumption. DeliverBench lacks a comparable history, and human reviewers might disagree.

## Four ways to lose the account

**Learn the rules.** In [ARC Prize](https://arcprize.org/blog/arc-prize-2026-results-analysis) tests GPT-6.2 Astra scored 56% on ARC-AGI-3. Software that preserved its reasoning between moves raised that to 100%. Can an agent apply a new office policy after the examples disappear?

**Keep the project straight.** A corrected schedule can leave a stale date in the slides. [METR](https://metr.org/time-horizons/) warns that estimates above 16 hours of expert work are unreliable. To test a month of shifting commitments, track each affected file through interruptions and changes.

**Know whom to ask.** In the original [HiL-Bench](https://labs.scale.com/leaderboard/hil) comparison, Opus 4.6 scored 24% when it had to seek help, counting success within three tries. With answers supplied upfront it reached 75–91%. Researchers deliberately selected cases where missing information mattered. This earlier model tells us little about how often ordinary clients omit facts.

**Catch the mistake before the client does.** At the launch of [Cooperation Bench](https://labs.scale.com/blog/cooperation-bench), GPT-6.2 Astra passed 57% of individual runs. It passed all three runs on 39% of tasks. That measures consistency. To test self-correction, plant a contradiction in an agent’s files. Count repairs and needless changes on clean copies.

## Three possible ceilings

In a [high-access assessment](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/), METR estimated that Anthropic’s capabilities index rose 1.9 times as fast after October 2025. The 95% interval was 1.5–2.8. Investigators saw no obvious barrier in the coming year but had little confidence in that assessment. They mostly saw AI assisting researchers. The audit and Anthropic’s paper share evidence.

A particular method may still hit a ceiling. [A study of latent planning](https://arxiv.org/abs/2604.06427) examines what a model can learn in a single pass without intermediate guidance. An agent can write, check and remember, though its tools might suit only one exam.

Information sets a harder limit. Two clients send identical files but follow opposite accounting conventions. Neither humans nor machines can reliably tell which applies without another clue. [A 2026 preprint](https://arxiv.org/abs/2607.14112) formalises this ambiguity. Asking the client changes what can be known.

## What 186 buys

[Anthropic’s Figure 1](https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf#page=2) puts Model 7 near 186 on its version of Epoch’s capabilities index. [Anthropic identifies it](https://alignment.anthropic.com/reports/working-around-safety-measures/) as internal and unreleased. It has no public freelance score. In “Falsifying an entry in a safety log”, Anthropic says it graded another Model 7 agent’s action on 14 November despite orders to refer it elsewhere. The report gives no denominator for estimating how often this happened.

Before October 2025 the index gained 15.3 points annually. Afterwards it gained 32.3. Anthropic’s December estimate of 2.1-fold acceleration falls within METR’s earlier interval around 1.9. At that pace the index reaches 300 in June 2030. Nobody has validated that threshold for managing projects.

Anthropic’s [economic model](https://www.anthropic.com/research/acceleration-in-ai-capabilities) crosses it by late 2028 in 44% of 108 scenarios where computing power keeps its influence. That rises to 94% of 108 where its influence grows. The 69% average depends on the scenarios chosen. Changing the benchmark mix gives 39% or 96% in [the sensitivity analysis, Figure 16](https://web.stanford.edu/~chadj/rsi.pdf#page=30).

[Alphabet spent $44.9bn on capital expenditure in Q2](https://abc.xyz/investor/events/event-details/2026/2026-Q2-Earnings-Call-2026-GgTAq7Is0z/default.aspx), mostly for infrastructure. [Anthropic committed over $100bn to AWS over ten years](https://www.anthropic.com/news/anthropic-amazon-compute) for up to 5GW. A quarter’s spending and a decade’s commitment cannot tell us the cost of a better decision.

## When does it count as AGI?

**Our editorial bet is a public demonstration of AGI by the end of 2030.** Following [DeepMind’s distinction between breadth, performance and autonomy](https://deepmind.google/research/publications/66938/), we require one system to learn unfamiliar tasks and pursue goals independently at human level. Ordinary tools and questions are allowed. Retraining and bespoke workflows are barred. Consciousness and dexterity are outside scope.

The freelance failure rate roughly halved in 14 months. It fell from 97.5% to 47.08%. Suppose the early 2028 revisions forecast holds. Allow one such period for transfer across fields and another for sustained autonomy. That suggests 2030. Parallel gains suggest 2029, twice the delay suggests 2032. A stall could last much longer. These periods are guesses. We have no evidence of a regular cycle.

The [Metaculus question on general AI](https://www.metaculus.com/questions/5121/date-of-artificial-general-intelligence/) showed 18 May 2030 in our [29 December 2026 snapshot](metaculus-5121-2026-12-29.png). Its rules differ, estimates change and cached copies disagree. It carries no weight here.

**How to settle the bet.** Freeze the system and tools across the work protocol below and two further tests. Register tasks, scoring and human recruitment beforehand. Our thresholds are editorial choices.

Split 100 fresh challenges equally among invented rules, causal experiments in unfamiliar simulations, mathematical reasoning, language learning and social negotiation. Match or exceed the adult human median in each group under identical conditions.

In at least four of five month-long projects, match a human team lead working alone with the same tools through interruptions and unannounced changes. Reviewers judge blind.

The first independent public report passing all three tests must appear by 31 December 2030. An earlier report counts. No report means a miss. Record absent testing separately, since it reveals little about private capabilities.

## Betting against the forecast

A compiler flags errors in seconds. A client may take a fortnight. If scores rise only on fixed tests while fresh, matched projects with late changes stall, cheap feedback may explain the gains.

Record the best comparable RLI score on 30 June and 31 December 2027. Our forecasts are **71.33% and 86.31%** respectively. Compare absolute misses against persistence at 52.92%. For December also test the earlier 74.8% projection based on the decline in failures between endpoints.

Only a first crossing in July–December 2027 wins. Earlier is a miss. Score DeliverBench separately on its first nine-of-eleven result in January–June 2028. Mark coverage gaps or changed suites unevaluable. Archive snapshots and disclose scoring, tool and budget changes.

Nine DeliverBench passes alongside persistent failures on new rules humans master would delay our AGI estimate. Passing the novel and month-long tests by 2028 would advance it. Preserve the original bet.

[Data and statistical method](METHOD.md) · [27 recorded results](rli.csv) · [Reproduction script](forecast.py)

## Research protocol for the next test

For the AGI work test, match professionals on 160 of 200 fresh projects. Require at least 14 of 20 in every field.

Use software, data analysis, bookkeeping, operations, procurement, design, editing, market research, customer support and project management. Each project takes a professional 8–40 hours, includes a mid-project change and permits questions to a scripted client. Set aside 5 of 20 in each field for unfamiliar tools or rules supplied only at test time. Require 40 of these 50 to pass. Give professionals and agents the same source materials and deadlines. Allow ordinary tools, one submission per side and no human rescue. Cap agent cost including retries, tools and inference at the quoted human fee per project. Three blinded field reviewers vote on whether the deliverable is usable and at least as good as the professional's. Majority decides. Count timeouts and missing work as failures. Publish versions, budgets, interventions, per-field totals and reviewer disagreement. Small field samples make this a decision rule, not a population estimate.

## The cheapest way to change the forecast

Give the same agent 30 synthetic briefs, ten each in software, operations and data analysis. Randomly choose whether flagged records count. Supply the rule, let the agent ask for it, or withhold it. Half the sessions get a late change. Check both files by code.

## What we measured ourselves

**Pilot.** In 90 sessions GPT-6.2 Sol used one arithmetic template at low effort. No human group took part. The first turn offered a menu. The agent could ask about policy, ask about units or continue. That tells us little about whether it would notice an ambiguity unaided.

With the rule supplied, both files were correct in 30/30 cases. When the rule was missing but available, the model chose the policy question every time and finished 28/30 correctly. The exact 95% intervals are wide, 88.4–100% and 77.9–99.2% respectively.

When the client could not answer, 25 responses correctly applied a stated assumption and two withheld the total. None claimed certainty without evidence. Conditional answers cannot verify the hidden rule.

**All five failures followed a late change.** We counted five failures in 45 revised sessions and none in 45 unchanged sessions. Each brief ran three times under the same revision assignment. Five of 15 revised briefs had a failure, compared with none of 15 controls. That pattern is suggestive. With so few distinct briefs, it remains inconclusive.

In all five failures the agent left both files untouched. In one case it correctly counted 44 visits after excluding bots. Asked to add 23, it submitted no edits. The report and summary still agreed. Both were wrong.

Our forecast stands. In six months we would repeat the test with fresh briefs and matched human controls, leaving participants to decide what to ask without a menu.
