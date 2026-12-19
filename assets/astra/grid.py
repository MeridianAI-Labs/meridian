"""Python 3.9+. python3 grid.py alignments.zip > results.json
Source https://zenodo.org/records/3625687 (GRID, Cooke et al.).
"""
import collections
import hashlib
import json
import pathlib
import random
import re
import sys
import zipfile

path = pathlib.Path(sys.argv[1])
if hashlib.md5(path.read_bytes()).hexdigest() != 'df892a5adea6595339b331cc065501f9':
    raise ValueError("Expected GRID alignments.zip, Zenodo 3625687")

samples = collections.defaultdict(list)
excluded = 0
with zipfile.ZipFile(path) as archive:
    for name in sorted(archive.namelist()):
        match = re.fullmatch(r'alignments/s(\d+)/[^/]+\.align', name)
        if not match:
            continue
        words, times = [], []
        for line in archive.read(name).decode().splitlines():
            start, end, word = line.split()
            if word not in ('sil', 'sp'):
                words.append(word)
                times.append(int(end) - int(start))
        if len(words) != 6 or min(times) <= 0:
            excluded += 1
            continue
        samples[int(match[1])].append((words, times))


def mode(counts):
    return min(counts, key=lambda w: (-counts[w], w))


counts = collections.defaultdict(collections.Counter)
for speaker, rows in samples.items():
    if speaker <= 24:
        for words, times in rows:
            for i, word in enumerate(words):
                counts[i, None][word] += 1
                counts[i, times[i]][word] += 1
                counts[i, ("total", sum(times))][word] += 1
lookup = {key: mode(c) for key, c in counts.items()}
prior = [lookup[i, None] for i in range(6)]


def predict(times):
    return [lookup.get((i, t), prior[i]) for i, t in enumerate(times)]


def evaluate(rows):
    scores = {k: [0] * 7 for k in ('position', 'total', 'duration', 'shuffled')}
    for j, (words, times) in enumerate(rows):
        total = [lookup.get((i, ("total", sum(times))), prior[i]) for i in range(6)]
        for key, guess in [('position', prior), ('total', total), ('duration', predict(times)),
                           ('shuffled', predict(rows[j-1][1]))]:
            for i in range(6):
                scores[key][i] += words[i] == guess[i]
            scores[key][6] += words == guess
    return dict(n=len(rows), **scores)


test = {}
for speaker, rows in sorted(samples.items()):
    if speaker > 24:
        random.Random(speaker).shuffle(rows)
        test[speaker] = evaluate(rows)
print(json.dumps(dict(excluded=excluded, train=sum(len(v) for k,v in samples.items() if k <= 24),
                      test=test), indent=2))
