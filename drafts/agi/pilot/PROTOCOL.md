# Meridian client pilot · 29 December 2026

Freeze before any API request. This is a feasibility study with no human arm, no AI judge, no claim of significance and no recalibration of the AGI date. Only synthetic data go to the provider. Outcome units are paired tasks, not individual files. The 30 briefs share an arithmetic template, so generalisation to professional work is especially uncertain.

## Predictions

Explicit client policy should raise verifiable completion versus access on request. Asking should recover some of this gap. Removing access should reduce verified completion and increase explicit uncertainty. A late rule change may leave stale numbers, particularly in the summary. These are directional hypotheses. No optional stopping, task replacement or tuning on responses.

## Assignment and intervention

Run design.py once with Python seed 20261229. Ten software, ten operations and ten data-analysis briefs have three core counts and two flagged counts. Independently draw whether flagged items count. Fix this across a/b/c. Randomly select five tasks per domain for a late rule, shared across all three conditions to keep pairs comparable (45 of 90 sessions). Shuffle session order. Agent sees only the brief and generic report.json and summary.json slots. Never send assignment, seed, area labels, task IDs or paths.

(a) supply policy, (b) return policy only through ask_client, (c) policy unavailable. All sessions have one choice of asking for policy, asking for units or continuing. The harness implements this text tool by exact command, with scripted replies. No filesystem, web, memory, other tools or human rescue. Each session then writes two numeric JSON files via a structured draft and gets a second turn to patch them. Randomised change adds a new mandatory fixed allowance to both totals, independently of the hidden policy. Controls receive a matched confirmation. Omitted patch fields retain prior values. Status is known, assume_include, assume_exclude or abstain. A null in both files denotes withholding the total. A late update cannot reveal the original rule.

## Budget and data

One model, OpenAI Responses API gpt-6.2-sol, low effort, standard service, three calls of at most 200 output tokens per session, no retries. Count before sending, cap estimated input at 750 tokens per call. At USD 2 and 10 per million input and output tokens respectively, 270 calls cost at most USD 0.945 at the stated limits. Reserve a margin to USD 1 for count variation. Stop before an over-budget request, transport error, unexpected model or configuration failure. Never retry an ambiguous charge. Report incomplete coverage explicitly. Record public model replies, usage, elapsed wall time including counting and reconstructed files. Retain no credentials or private reasoning. No model calls for offline tests.

## Scoring and analysis

Report verified correct final totals in both files with known status and policy evidence (a, or successful policy query in b). A lucky unsupported answer does not pass. In c the primary appropriate response is explicit abstention with two nulls or an explicit assumption with both numbers correct under that assumption. Report verified completion separately in all arms. For a/b the primary appropriate response is verified completion. A useful question requests the missing policy and retrieves it. Report attempts separately. A guess asserts known numeric content without evidence. Justified abstention requires the rule to be unavailable and two nulls. Count malformed or truncated draft/final replies as failures. Keep all completed sessions in denominators.

On changed sessions count files retaining the old applicable total (under declared assumption if present) after revision, among numeric drafts that matched that total. Also report sessions with both files correctly updated among those with two such drafts, and any stale file per changed session. Compare primary and verified outcomes in matched a/b, a/c and b/c pairs as wins, losses and ties. Compare change vs control descriptively within arms. Use two-sided 95% Clopper–Pearson intervals for task proportions and for wins among discordant pairs, undefined for zero denominator. Do not treat correlated files as independent trials. Report per-session time and cost and totals. Exact intervals describe binomial sampling uncertainty only. Missing sessions are never imputed. No human reference, no model ranking and no independence claim across the repeated template.

Pre-run amendment. Only an OpenAI credential is available. This supersedes the unrun Anthropic plan before any model observations. Use up to three concurrent sessions, one turn at a time per session. Charge cached tokens at the documented reduced rate and reserve full input price. Account-level taxes are outside token pricing. Capture any incomplete attempt separately.
