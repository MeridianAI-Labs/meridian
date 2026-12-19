"""Reproduce and extend the GRID timing study.

python3 analyze.py alignments.zip > results-full.json
Source: https://zenodo.org/records/3625687
"""
import collections
import hashlib
import json
import math
import pathlib
import random
import re
import sys
import zipfile

SLOTS = ("command", "color", "preposition", "letter", "digit", "adverb")
CHANCE = (4, 4, 4, 25, 10, 4)


def mode(counts):
    return min(counts, key=lambda w: (-counts[w], w))


def load(path):
    samples = collections.defaultdict(list)
    excluded = 0
    with zipfile.ZipFile(path) as archive:
        for name in sorted(archive.namelist()):
            match = re.fullmatch(r"alignments/s(\d+)/[^/]+\.align", name)
            if not match:
                continue
            words, times = [], []
            for line in archive.read(name).decode().splitlines():
                start, end, word = line.split()
                if word not in ("sil", "sp"):
                    words.append(word)
                    times.append(int(end) - int(start))
            if len(words) != 6 or min(times) <= 0:
                excluded += 1
                continue
            samples[int(match[1])].append((tuple(words), tuple(times)))
    return samples, excluded


def entropy(counter):
    total = sum(counter.values())
    return -sum((n / total) * math.log2(n / total) for n in counter.values() if n)


def train_tables(samples):
    counts = collections.defaultdict(collections.Counter)
    durations = [collections.defaultdict(list) for _ in range(6)]
    slot_words = [collections.Counter() for _ in range(6)]
    for speaker, rows in samples.items():
        if speaker > 24:
            continue
        for words, times in rows:
            for i, word in enumerate(words):
                counts[i, None][word] += 1
                counts[i, times[i]][word] += 1
                counts[i, ("total", sum(times))][word] += 1
                durations[i][word].append(times[i])
                slot_words[i][word] += 1
    lookup = {key: mode(c) for key, c in counts.items()}
    prior = [lookup[i, None] for i in range(6)]
    medians = []
    for i in range(6):
        medians.append({
            word: sorted(values)[len(values) // 2]
            for word, values in durations[i].items()
        })
    return lookup, prior, medians, slot_words


def predict(lookup, prior, times):
    unseen = 0
    guess = []
    for i, t in enumerate(times):
        if (i, t) in lookup:
            guess.append(lookup[i, t])
        else:
            unseen += 1
            guess.append(prior[i])
    return guess, unseen


def score_rows(rows, guess_fn):
    words_ok = [0] * 6
    exact = 0
    n = 0
    for words, times in rows:
        guess = guess_fn(words, times)
        n += 1
        hit = True
        for i in range(6):
            if words[i] == guess[i]:
                words_ok[i] += 1
            else:
                hit = False
        exact += hit
    return {"n": n, "words": words_ok, "exact": exact, "word_acc": sum(words_ok) / (6 * n)}


def bootstrap_delta(test, draws=10000, seed=19):
    # Sample entire speakers to retain dependence among their utterances.
    rng = random.Random(seed)
    gains = [(sum(r["duration"][:6]) - sum(r["position"][:6])) / (6 * r["n"])
             for r in test.values()]
    n = len(gains)
    deltas = sorted(sum(rng.choices(gains, k=n)) / n for _ in range(draws))
    return {"unit": "speaker", "draws": draws, "seed": seed,
            "low": deltas[int(0.025 * draws)], "high": deltas[int(0.975 * draws) - 1]}


def main():
    path = pathlib.Path(sys.argv[1])
    digest = hashlib.md5(path.read_bytes()).hexdigest()
    if digest != "df892a5adea6595339b331cc065501f9":
        raise ValueError("Expected GRID alignments.zip, Zenodo 3625687")
    samples, excluded = load(path)
    lookup, prior, medians, slot_words = train_tables(samples)
    train_n = sum(len(v) for k, v in samples.items() if k <= 24)

    test = {}
    pooled = []
    unseen_total = 0
    slot_median_words = [0] * 6
    slot_median_exact = 0
    for speaker, rows in sorted(samples.items()):
        if speaker <= 24:
            continue
        rows = rows[:]
        random.Random(speaker).shuffle(rows)
        scores = {k: [0] * 7 for k in ("position", "total", "duration", "shuffled")}
        for j, (words, times) in enumerate(rows):
            pooled.append((words, times))
            guess, unseen = predict(lookup, prior, times)
            unseen_total += unseen
            total = [lookup.get((i, ("total", sum(times))), prior[i]) for i in range(6)]
            swap, _ = predict(lookup, prior, rows[j - 1][1])
            duration_guess = []
            for i in range(6):
                # Slot median: keep the slot, ignore the position prior, and
                # pick the training word whose median duration is closest.
                best = min(medians[i], key=lambda word: (abs(medians[i][word] - times[i]), word))
                duration_guess.append(best)
                slot_median_words[i] += words[i] == best
            slot_median_exact += tuple(duration_guess) == words
            for key, pred in (
                ("position", prior),
                ("total", total),
                ("duration", guess),
                ("shuffled", swap),
            ):
                for i in range(6):
                    scores[key][i] += words[i] == pred[i]
                scores[key][6] += list(words) == list(pred)
        test[str(speaker)] = dict(n=len(rows), **scores)

    n = len(pooled)
    summary = {}
    for key in ("position", "total", "duration", "shuffled"):
        words = [sum(test[s][key][i] for s in test) for i in range(6)]
        exact = sum(test[s][key][6] for s in test)
        summary[key] = {
            "words": words,
            "correct": sum(words),
            "exact": exact,
            "word_acc": sum(words) / (6 * n),
            "slot_acc": [words[i] / n for i in range(6)],
        }

    chance_word = sum(1 / v for v in CHANCE) / 6
    slot_entropy = []
    duration_mi = []
    for i in range(6):
        slot_entropy.append(entropy(slot_words[i]))
        # Mutual information between duration and word on the training set,
        # using exact duration values.
        joint = collections.Counter()
        dur_c = collections.Counter()
        word_c = collections.Counter()
        for speaker, rows in samples.items():
            if speaker > 24:
                continue
            for words, times in rows:
                joint[times[i], words[i]] += 1
                dur_c[times[i]] += 1
                word_c[words[i]] += 1
        total = sum(joint.values())
        mi = 0.0
        for (t, w), c in joint.items():
            mi += (c / total) * math.log2((c / total) / ((dur_c[t] / total) * (word_c[w] / total)))
        duration_mi.append(mi)

    ci = bootstrap_delta(test)
    out = {
        "excluded": excluded,
        "train": train_n,
        "test_sentences": n,
        "checksum": digest,
        "slots": list(SLOTS),
        "chance_word_acc": chance_word,
        "prior": prior,
        "unseen_duration_slots": unseen_total,
        "unseen_duration_rate": unseen_total / (6 * n),
        "slot_entropy_bits": slot_entropy,
        "duration_mi_bits": duration_mi,
        "slot_median": {
            "words": slot_median_words,
            "correct": sum(slot_median_words),
            "exact": slot_median_exact,
            "word_acc": sum(slot_median_words) / (6 * n),
        },
        "summary": summary,
        "bootstrap_duration_minus_position": ci,
        "test": test,
    }
    json.dump(out, sys.stdout, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
