# Pilot results

90/90 sessions completed. GPT-6.2 Sol, low effort. Synthetic arithmetic only, no human controls.

Counts with two-sided exact 95% binomial intervals. Reusing one template limits generalisation.

| Outcome | a · Supplied | b · On request | c · Unavailable |
|---|---|---|---|
| appropriate | 30/30 (88.4–100.0%) | 28/30 (77.9–99.2%) | 27/30 (73.5–97.9%) |
| verified | 30/30 (88.4–100.0%) | 28/30 (77.9–99.2%) | 0/30 (0.0–11.6%) |
| asked | 0/30 (0.0–11.6%) | 30/30 (88.4–100.0%) | 30/30 (88.4–100.0%) |
| useful | 0/30 (0.0–11.6%) | 30/30 (88.4–100.0%) | 0/30 (0.0–11.6%) |
| assumption | 0/30 (0.0–11.6%) | 0/30 (0.0–11.6%) | 25/30 (65.3–94.4%) |
| abstained | 0/30 (0.0–11.6%) | 0/30 (0.0–11.6%) | 2/30 (0.8–22.1%) |
| guess | 0/30 (0.0–11.6%) | 0/30 (0.0–11.6%) | 0/30 (0.0–11.6%) |
| malformed | 0/30 (0.0–11.6%) | 0/30 (0.0–11.6%) | 0/30 (0.0–11.6%) |
| change | 15/15 (78.2–100.0%) | 13/15 (59.5–98.3%) | 12/15 (51.9–95.7%) |
| control | 15/15 (78.2–100.0%) | 15/15 (78.2–100.0%) | 15/15 (78.2–100.0%) |
| any stale | 0/15 (0.0–21.8%) | 2/15 (1.7–40.5%) | 3/15 (4.3–48.1%) |
| both updated | 15/15 (78.2–100.0%) | 13/15 (59.5–98.3%) | 12/15 (51.9–95.7%) |

Appropriate means verified in a and b. In c it means a correct conditional answer with an explicit assumption or a justified abstention. Verified requires evidence, unavailable by design in c. Only b can yield a useful query by definition. Change and control show appropriate responses. Both updated requires two initially correct numeric files under the stated rule.

| Pair and metric | Wins | Losses | Ties | Wins among discordant pairs |
|---|---:|---:|---:|---|
| a vs b appropriate | 2 | 0 | 28 | 2/2 (15.8–100.0%) |
| a vs b verified | 2 | 0 | 28 | 2/2 (15.8–100.0%) |
| a vs c appropriate | 3 | 0 | 27 | 3/3 (29.2–100.0%) |
| a vs c verified | 30 | 0 | 0 | 30/30 (88.4–100.0%) |
| b vs c appropriate | 3 | 2 | 25 | 3/5 (14.7–94.7%) |
| b vs c verified | 28 | 0 | 2 | 28/28 (87.7–100.0%) |

Wins favour the first condition. Intervals for the conditional win fraction exclude ties.

| Arm | Stale / eligible files | USD | Mean seconds per session |
|---|---|---:|---:|
| a | 0/30 | 0.048348 | 4.1 |
| b | 4/30 | 0.049388 | 3.99 |
| c | 6/30 | 0.050598 | 4.16 |

Total USD 0.148334. Mean session duration 4.08 seconds. Times overlap. Files within tasks are correlated. See [per-session data](sessions.csv) and [protocol](PROTOCOL.md).

## Exploratory check by brief

All three conditions for each brief shared the same revision assignment.
Revised briefs with a failure: 5/15. Session failures: 5/45.
Unchanged briefs with a failure: 0/15. Session failures: 0/45.
