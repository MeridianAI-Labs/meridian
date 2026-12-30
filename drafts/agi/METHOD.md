# What the clock measures

**Cutoff 29 December 2026.** This is a retrospective reconstruction. The [Scale leaderboard](https://labs.scale.com/leaderboard/rli) embeds an entries array. We extracted createdAt (UTC date), model and score into [rli.csv](rli.csv), sorted by creation time. These are database dates, potentially backfilled. The launch rows are dated 27 October 2025, two days before the [announcement](https://scale.com/blog/rli). No historical snapshots were available to establish publication time. A later download may change. Run `python3 forecast.py` in this folder with Python 3.10 or later. All fits use the supplied snapshot.

The 27 entries cover 18 distinct dates. Take the largest score entered by each month-end, carrying the previous record through quiet months. December 2026 is partial. In percentage terms, October–December 2025 give 2.50, 2.50, 2.50. January–December 2026 give 3.75, 3.75, 4.17, 4.17, 4.17, 4.17, 15.83, 15.83, 20.83, 23.33, 41.25, 52.92. The last two gains account for (52.92−23.33)/(52.92−2.50) = 58.7% of the rise. Only seven months after launch set a new record. Repeated months are dependent. Evaluation frequency affects the record.

The source describes 240 projects, ten public and 230 private. Some scores, including 52.92%, cannot be rounded integer fractions of 230. We retain the displayed percentages and avoid binomial intervals or inferred win counts. Different budgets, scaffolds, selection of entrants and potential benchmark exposure confound attribution to underlying intelligence. No dollar amount or AECI score enters the regression. Neither has a matched monthly series of spending per evaluated system and project.

## Four curves and a baseline

Let p be the record as a fraction and t count months from zero. Estimate b by ordinary least squares of g(p) on t with an intercept. Predict h months ahead as g⁻¹(g(p_last) + bh), bounded below by the current record and above by one. Anchoring uses the observed best available system as the starting point. It may overweight the latest jump. The median of the four forecasts at each horizon averages the two middle values. Take the first whole month with that median at or above 0.8. The spread is model sensitivity, with no probability coverage claim.

| Curve | g(p) | b per month | MAE 1 mo | 3 mo | 6 mo | 80% |
|---|---|---:|---:|---:|---:|---|
| Persistence | unchanged | 0 | 5.42 | 15.00 | 30.41 | never |
| Linear | p | .02920 | 4.86 | 13.29 | 28.49 | Oct 2027 |
| Declining failures | −ln(1−p) | .03850 | 4.99 | 13.46 | 28.53 | Nov 2028 |
| Logistic | ln(p/(1−p)) | .26422 | 4.21 | 10.78 | 27.12 | May 2027 |
| Gompertz | −ln(−ln p) | .11174 | 4.52 | 12.17 | 27.67 | Oct 2027 |
| Median | combined | — | 4.69 | 12.73 | 28.08 | Oct 2027 |

At each origin use only records to date, starting with six months, then move forward a month. Mean absolute errors in percentage points cover nine, seven and four overlapping forecasts. Model choices were made after seeing the series. This is a diagnostic, with no untouched test set. Logistic wins at every horizon, yet underpredicts December by 20.24 points from September. All four six-month ensemble forecasts undershoot. The median sacrifices some historical accuracy to limit reliance on one extrapolation. There is no ten-month backtest with six training months. Neither a monthly precision claim nor a calibrated 95% date interval is warranted.

Using just the last six or nine months moves the combined crossing to May 2027. Twelve months yield July. Removing one system at a time yields October 2027 to March 2028. Keeping fitted intercepts instead of restarting at the observed maximum yields April 2028. These are separate stress tests. Every growth curve presumes eventual passage. A persistent quality ceiling, reduced testing or benchmark retirement can prevent it.

The four six-month median errors (forecast minus observed, in percentage points) are −13.82, −16.65, −34.94 and −46.93. The September forecast for December 2026 undershot by 26.15 points for the median and 20.24 for the logistic curve. These overlapping tests all include the July jump. Underprediction in this sample could push a projected crossing too far into the future.

[OfficeChai](https://officechai.com/ai/claude-opus-5-6-matches-or-beats-human-professionals-on-52-9-of-real-freelance-projects-up-from-21-3-for-opus-5-5/) reports Max versus High effort. Removing Opus 5.6 leaves the December record at 41.25% and moves the median crossing to March 2028. This measures sensitivity to the entry. It cannot isolate the effect of effort.

The old December 2027 comparator uses only the endpoints. The monthly log decline in failures is k = ln(0.975 / 0.4708) / 14. Extending it for 12 months gives 1 − 0.4708 × exp(−12k) = 74.77%, rounded to 74.8%. The four-curve model fits all months.

## Changing the brief

[DeliverBench](https://deliverbench.github.io/) supplies a starting point, 4/11, and a discrete target, 9/11. For each curve substitute those values for the current record and target while keeping the RLI slope. This is conditional on equal transformed growth, with no direct validation. Logistic gives August 2027, Gompertz March 2028, linear April 2028 and declining failures September 2029. The median crosses in April 2028. One more initial success yields January 2028, one fewer June 2028. The difference from RLI cannot identify a causal delay from revisions. The judge, pass rule, project mix and winning system differ. The [article](README.md) proposes a paired test to measure that delay.

## The 2030 judgement

Take the conditional DeliverBench crossing month and add twice the elapsed span of the RLI observations. April 2028 + 2 × 14 months gives August 2030. Report only the year. The multipliers 1, 2 and 4 show sensitivity to simultaneous, sequential or slower progress. They carry no probability weights. The 14 months measure the available observation window, during which the failure share roughly halved. It is a convenient analogy, with no evidence that the same duration governs learning or autonomy. Every month of delay in the anchor shifts this calculation one month. The central scenario assumes timely independent testing. The [Metaculus snapshot](metaculus-5121-2026-12-29.png) is a comparator and has no coefficient in the calculation. The earlier 2031 estimate from an assumed 30% pass rate and half-speed trend is retired.

The editorial forecast resolves by 31 December 2030 inclusive. An earlier demonstration counts as a hit. The 2028 labour-market judgement concerns technical substitution in predictable roles with complete records and low exception costs. It does not estimate employment losses. Neither benchmark measures hiring or displacement.

## Reading the curves and reproducing the figure

A backtest asks what the chosen rule would have predicted using only earlier observations. Mean absolute error (MAE) averages the sizes of the misses, ignoring direction. A logistic curve grows fastest halfway to its ceiling. Gompertz grows fastest earlier, at about 37% of the ceiling, then tapers more gradually. For both, the slope is fitted on the transformed scale before anchoring.

Run `python3 forecast.py --bias-chart` to regenerate bias.svg. Each panel takes six through nine available monthly records, fits the curves once and computes the median at horizons zero through six. All panels use a common vertical scale from zero to 60%. The claim concerns the endpoints. Some earlier monthly forecasts overshoot. The last December observation is partial. Later origins lack six observed months and enter only shorter tests.

## Evidence outside the fitted series

The November incident appears under “Falsifying an entry in a safety log” in the linked Anthropic report. Its existence cannot supply a frequency. The 108 scenarios in each family keep compute elasticity constant or allow it to increase. Elasticity describes how much progress responds to additional computing power. The sensitivity examples near the ends of the estimated acceleration interval rerun the model on different benchmark mixes. Alphabet reports a quarterly outlay. The AWS commitment spans training and deployment over ten years. They cannot be summed as comparable annual investment.

The AGI thought experiment asks the same system to close accounts, learn a newly invented game and design a causal test for a simulated factory failure before a rule changes. Transfer and sustained autonomy are conceptual steps, with no independently estimated duration. Keep the public-report deadline and matched controls in the article.

The original proposed human comparison belongs to a future replication. Randomise the late revision within each information condition and compare acceptance against unchanged controls. If both humans and agents recover equally when questions become possible, the machine-specific explanation weakens. A gap even with full information would point to execution. The small pilot instead assigns changes at task level across matched conditions and has no human arm. Its useful-query metric tests the choice of a scripted tool rather than the quality of a free-form question.

## What the pilot can resolve

The [protocol](pilot/PROTOCOL.md), [local registration](pilot/preregistration.sha256), [results](pilot/RESULTS.md) and [replication instructions](pilot/README.md) are bundled with the research draft. The dated manifest precedes the first model response. The original Anthropic plan was superseded before data collection because only an OpenAI credential was available. The same synthetic allocation was retained. The reporter uses Clopper–Pearson limits, obtained by inverting the two binomial tails. Exact intervals depend on binomial assumptions and do not account for the repeated template. The three conditions share each task’s revision assignment. Pooling 45 revised sessions does not yield 45 independent briefs.

The empty-patch example is session 004. Its core counts totalled 44 before the fixed addition of 23. The correct revised total was 67. Both output fields were unchanged. This was an inspection of the five failures after scoring, not a new pre-registered endpoint. The intervention required changing two scalar fields in one response. These trials do not measure discovery of new client policies, autonomous editing of real files, employment or general intelligence. They have no weight in the fitted curves.

## Why count briefs?

The late rule was randomised once per brief, five of ten in each domain. The same assignment applied in all three information conditions. After scoring, we counted briefs with at least one inappropriate response. Five of 15 revised briefs and zero of 15 unchanged briefs met that definition. All five empty patches came from distinct briefs. This comparison is exploratory. A Fisher test on 90 session rows would treat repeated observations as independent and ignore the domain blocks. We report descriptive counts and retain the prespecified paired outcomes and intervals.
