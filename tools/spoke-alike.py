"""Run python3 tools/spoke-alike.py yearly-counts.csv.gz > assets/spoke-alike.json
Source https://github.com/berenslab/llm-excess-vocab/blob/main/results/yearly-counts.csv.gz
"""
import csv
import gzip
import hashlib
import json
import re
import sys
from statistics import median
from pathlib import Path

source = Path(sys.argv[1])
digest = hashlib.sha256(source.read_bytes()).hexdigest()
if digest != 'e42e37c9ad5abc4e098e0ea02558399b8557d85332bf350942c6cb9bda9d9d93':
    sys.exit('Source differs from the study snapshot')
words = 'delve intricate tapestry underscore pivotal meticulous multifaceted realm navigate foster we'.split()
with gzip.open(source, 'rt') as f:
    rows = csv.reader(f)
    years = list(map(int, next(rows)[1:]))
    counts = {w: list(map(int, row)) for w, *row in rows if w in words or not w}
totals = counts.pop('')

# Post hoc frequency bands around delve (276 abstracts in 2022).
with gzip.open(source, 'rt') as f:
    rows = csv.reader(f)
    next(rows)
    peers = [(w, int(a), int(b)) for w, *_, a, mid, b in rows
             if re.fullmatch('[a-z]+', w) and 200 <= int(a) <= 350]

bands = []
for lo, hi in [(250, 300), (200, 350), (270, 280)]:
    group = [(w, a, b) for w, a, b in peers if lo <= a <= hi]
    ratios = {w: b * totals[-3] / (a * totals[-1]) for w, a, b in group}
    bands.append(dict(low=lo, high=hi, size=len(group), median=median(ratios.values()),
                      rank=1 + sum(r > ratios['delve'] for r in ratios.values())))
    if (lo, hi) == (200, 350):
        bands[-1]['ahead'] = sorted((w for w in ratios if ratios[w] > ratios['delve']),
                                     key=ratios.get, reverse=True)

# Scenarios use the endpoints of each window, not a fitted causal effect.
rates = {y: n * 10000 / total for y, n, total in zip(years, counts['delve'], totals)}
scenarios = []
for start in (2010, 2015, 2018, 2019):
    growth = (rates[2022] / rates[start]) ** (1 / (2022 - start))
    projected = rates[2022] * growth ** 2
    scenarios.append(dict(start=start, annual=growth - 1, projected=projected,
                          ratio=rates[2024] / projected))
print(json.dumps(dict(years=years, totals=totals, counts={w: counts[w] for w in words},
                      bands=bands, scenarios=scenarios), indent=2))
