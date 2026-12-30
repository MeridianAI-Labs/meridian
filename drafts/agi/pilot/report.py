"""Render a compact audit table from analyse.py output, with per-session CSV."""
import csv
import json
from pathlib import Path

root=Path(__file__).resolve().parent
r=json.loads((root/'results.json').read_text())
s=r['summary']
rows=r['sessions']
with (root/'sessions.csv').open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0]))
    w.writeheader()
    w.writerows(rows)

def cell(item):
    if not item['n']:
        return '0/0 (undefined)'
    lo,hi=item['ci95']
    return f"{item['k']}/{item['n']} ({100*lo:.1f}–{100*hi:.1f}%)"

lines=['# Pilot results', '',
       f"{len(rows)}/90 sessions completed. GPT-6.2 Sol, low effort. Synthetic arithmetic only, no human controls.",
       '', 'Counts with two-sided exact 95% binomial intervals. Reusing one template limits generalisation.',
       '', '| Outcome | a · Supplied | b · On request | c · Unavailable |','|---|---|---|---|']
for k in ['appropriate','verified','asked','useful','assumption','abstained','guess','malformed',
          'change','control','any_stale','both_updated']:
    lines.append('| '+k.replace('_',' ')+' | '+' | '.join(cell(s[a][k]) for a in 'abc')+' |')
lines+=['','Appropriate means verified in a and b. In c it means a correct conditional answer with an explicit assumption or a justified abstention. Verified requires evidence, unavailable by design in c. Only b can yield a useful query by definition. Change and control show appropriate responses. Both updated requires two initially correct numeric files under the stated rule.','','| Pair and metric | Wins | Losses | Ties | Wins among discordant pairs |','|---|---:|---:|---:|---|']
for k,v in s.items():
    if ' vs ' in k:
        lines.append(f"| {k} | {v['wins']} | {v['losses']} | {v['ties']} | {cell(v['win_share'])} |")
lines+=['','Wins favour the first condition. Intervals for the conditional win fraction exclude ties.','','| Arm | Stale / eligible files | USD | Mean seconds per session |','|---|---|---:|---:|']
for a in 'abc':
    g=s[a]
    n=g['appropriate']['n']
    duration=round(g['seconds']/n,2) if n else 'undefined'
    lines.append(f"| {a} | {g['stale_files']}/{g['eligible_files']} | {g['usd']:.6f} | {duration} |")
lines+=['',f"Total USD {r['usd']:.6f}. Mean session duration {r['seconds']/len(rows):.2f} seconds. Times overlap. Files within tasks are correlated. See [per-session data](sessions.csv) and [protocol](PROTOCOL.md)."]
lines.extend(['', '## Exploratory check by brief', '',
              'All three conditions for each brief shared the same revision assignment.'])
for change in (True, False):
    group = [r for r in rows if r['changed'] == change]
    failures = [r for r in group if not r['appropriate']]
    count = lambda records: len({r['task'] for r in records})
    label = 'Revised' if change else 'Unchanged'
    lines.append(f"{label} briefs with a failure: {count(failures)}/{count(group)}. Session failures: {len(failures)}/{len(group)}.")
(root/'RESULTS.md').write_text('\n'.join(lines)+'\n')
