"""Measure whether silent GRID video can recover the timing labels.

python3 video.py s26.mpg_vcd.zip alignments.zip > video-results.json

The script never reads the audio track. It estimates speech span and six
word spans from mouth-region motion, then scores the same lookup tables
used in analyze.py.
"""
import collections
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import zipfile

import numpy as np


FPS = 25
SAMPLE_RATE = 25000
SAMPLES_PER_FRAME = SAMPLE_RATE // FPS
CMD = {"b": "bin", "l": "lay", "p": "place", "s": "set"}
COL = {"b": "blue", "g": "green", "r": "red", "w": "white"}
PRE = {"a": "at", "b": "by", "i": "in", "w": "with"}
ADV = {"a": "again", "n": "now", "p": "please", "s": "soon"}
DIG = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
    "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "z": "zero",
}


def mode(counts):
    return min(counts, key=lambda w: (-counts[w], w))


def decode_stem(stem):
    if len(stem) != 6:
        return None
    try:
        return (CMD[stem[0]], COL[stem[1]], PRE[stem[2]], stem[3], DIG[stem[4]], ADV[stem[5]])
    except KeyError:
        return None


def match_alignment_folder(samples, stems):
    video_stems = set(stems)
    ranked = []
    for speaker, rows in samples.items():
        overlap = video_stems & set(rows)
        transcript_ok = sum(decode_stem(stem) == rows[stem]["words"] for stem in overlap)
        ranked.append((len(overlap), transcript_ok, speaker))
    ranked.sort(reverse=True)
    overlap, transcript_ok, speaker = ranked[0]
    if overlap != len(video_stems) or transcript_ok != overlap:
        raise ValueError(
            f"Could not match videos to one alignment folder: {ranked[:3]}"
        )
    return speaker, ranked[:3]


def load_alignments(path):
    samples = collections.defaultdict(dict)
    with zipfile.ZipFile(path) as archive:
        for name in archive.namelist():
            match = re.fullmatch(r"alignments/s(\d+)/([^/]+)\.align", name)
            if not match:
                continue
            words, times, spans = [], [], []
            for line in archive.read(name).decode().splitlines():
                start, end, word = line.split()
                if word not in ("sil", "sp"):
                    words.append(word)
                    times.append(int(end) - int(start))
                    spans.append((int(start), int(end)))
            if len(words) != 6 or min(times) <= 0:
                continue
            samples[int(match[1])][match[2]] = {
                "words": tuple(words),
                "times": tuple(times),
                "spans": spans,
                "speech": (spans[0][0], spans[-1][1]),
            }
    return samples


def train_lookup(samples):
    counts = collections.defaultdict(collections.Counter)
    for speaker, rows in samples.items():
        if speaker > 24:
            continue
        for row in rows.values():
            words, times = row["words"], row["times"]
            for i, word in enumerate(words):
                counts[i, None][word] += 1
                counts[i, times[i]][word] += 1
                counts[i, ("total", sum(times))][word] += 1
    lookup = {key: mode(c) for key, c in counts.items()}
    prior = [lookup[i, None] for i in range(6)]
    return lookup, prior


def predict(lookup, prior, times):
    return [lookup.get((i, t), prior[i]) for i, t in enumerate(times)]


def decode_frames(video_bytes):
    with tempfile.NamedTemporaryFile(suffix=".mpg") as handle:
        handle.write(video_bytes)
        handle.flush()
        proc = subprocess.run(
            [
                "ffmpeg", "-v", "error", "-i", handle.name,
                "-an", "-vf", "scale=80:60,format=gray",
                "-f", "rawvideo", "pipe:1",
            ],
            check=True,
            stdout=subprocess.PIPE,
        )
    raw = np.frombuffer(proc.stdout, dtype=np.uint8)
    if raw.size == 0 or raw.size % (80 * 60):
        raise ValueError("ffmpeg produced no frames")
    return raw.reshape(-1, 60, 80)


def motion_curve(frames):
    # GRID clips are frontal faces. The mouth sits in the lower-middle band.
    mouth = frames[:, 32:56, 18:62].astype(np.int16)
    delta = np.abs(np.diff(mouth, axis=0)).mean(axis=(1, 2))
    curve = np.concatenate([[0.0], delta])
    if curve.size >= 5:
        kernel = np.array([1, 2, 3, 2, 1], dtype=np.float64)
        kernel /= kernel.sum()
        curve = np.convolve(curve, kernel, mode="same")
    return curve


def speech_span(curve):
    if curve.size < 8:
        return 0, max(curve.size - 1, 0)
    floor = float(np.median(curve))
    peak = float(curve.max())
    thresh = floor + 0.28 * max(peak - floor, 1e-6)
    active = np.where(curve >= thresh)[0]
    if active.size == 0:
        return 0, curve.size - 1
    start = int(active[0])
    end = int(active[-1])
    if end - start < 8:
        start = max(0, start - 2)
        end = min(curve.size - 1, end + 2)
    return start, end


def word_spans(curve, start, end):
    span = curve[start:end + 1]
    n = span.size
    if n < 12:
        edges = np.linspace(0, n, 7)
        cuts = [int(round(x)) for x in edges]
    else:
        # Place five interior cuts near motion valleys, keeping each word
        # at least two frames long.
        cuts = [0]
        remaining = 6
        for k in range(1, 6):
            target = int(round(k * n / 6))
            lo = cuts[-1] + 2
            hi = n - 2 * (remaining - 1)
            lo = min(max(lo, 1), n - 2)
            hi = min(max(hi, lo), n - 1)
            window = span[lo:hi + 1]
            if window.size == 0:
                cut = min(max(target, lo), hi)
            else:
                # Prefer a valley close to the equal-split target.
                idx = np.arange(lo, hi + 1)
                score = window + 0.015 * np.abs(idx - target) * (window.max() + 1e-6)
                cut = int(idx[int(np.argmin(score))])
            cuts.append(cut)
            remaining -= 1
        cuts.append(n)
    times = []
    for i in range(6):
        frames = max(cuts[i + 1] - cuts[i], 1)
        times.append(frames * SAMPLES_PER_FRAME)
    speech = max(end - start + 1, 1) * SAMPLES_PER_FRAME
    return times, speech


def score(rows, guesses):
    words_ok = [0] * 6
    exact = 0
    for row, guess in zip(rows, guesses):
        hit = True
        for i in range(6):
            if row["words"][i] == guess[i]:
                words_ok[i] += 1
            else:
                hit = False
        exact += hit
    n = len(rows)
    return {
        "n": n,
        "words": words_ok,
        "exact": exact,
        "word_acc": sum(words_ok) / (6 * n) if n else 0.0,
        "slot_acc": [w / n for w in words_ok] if n else [0.0] * 6,
    }


def pearson(xs, ys):
    if len(xs) < 3:
        return None
    x = np.asarray(xs, dtype=np.float64)
    y = np.asarray(ys, dtype=np.float64)
    if x.std() == 0 or y.std() == 0:
        return None
    return float(np.corrcoef(x, y)[0, 1])


def main():
    video_path = pathlib.Path(sys.argv[1])
    align_path = pathlib.Path(sys.argv[2])
    digest = hashlib.md5(align_path.read_bytes()).hexdigest()
    if digest != "df892a5adea6595339b331cc065501f9":
        raise ValueError("Expected GRID alignments.zip, Zenodo 3625687")
    video_digest = hashlib.md5(video_path.read_bytes()).hexdigest()
    if video_digest != "7c3c8b03f4d8f027a5ac9e383a0a67d4":
        raise ValueError("Expected Sheffield GRID s26.mpg_vcd.zip")
    samples = load_alignments(align_path)
    lookup, prior = train_lookup(samples)
    with zipfile.ZipFile(video_path) as preview:
        video_stems = [
            pathlib.Path(name).stem
            for name in preview.namelist()
            if pathlib.Path(name).suffix.lower() in {".mpg", ".mpeg", ".mp4", ".avi"}
        ]
    speaker, match_rank = match_alignment_folder(samples, video_stems)
    aligned = samples[speaker]

    rows = []
    missing = []
    failed = []
    visual_speech = []
    annotated_speech = []
    visual_word = [[] for _ in range(6)]
    annotated_word = [[] for _ in range(6)]
    onset_err = []
    offset_err = []

    with zipfile.ZipFile(video_path) as archive:
        videos = {}
        for name in archive.namelist():
            stem = pathlib.Path(name).stem
            if pathlib.Path(name).suffix.lower() in {".mpg", ".mpeg", ".mp4", ".avi"}:
                videos[stem] = name
        for utt, row in sorted(aligned.items()):
            name = videos.get(utt)
            if not name:
                missing.append(utt)
                continue
            try:
                frames = decode_frames(archive.read(name))
                curve = motion_curve(frames)
                start, end = speech_span(curve)
                times, speech = word_spans(curve, start, end)
            except Exception as exc:
                failed.append({"utt": utt, "error": str(exc)})
                continue
            rec = dict(row)
            rec["utt"] = utt
            rec["visual_times"] = times
            rec["equal_times"] = [
                max(int(round(((end - start + 1) / 6) * SAMPLES_PER_FRAME)), SAMPLES_PER_FRAME)
            ] * 6
            rec["visual_speech"] = speech
            rec["frames"] = int(frames.shape[0])
            rec["visual_span"] = [start, end]
            rows.append(rec)
            visual_speech.append(speech)
            annotated_speech.append(row["speech"][1] - row["speech"][0])
            onset_err.append(abs(start * SAMPLES_PER_FRAME - row["speech"][0]) / SAMPLE_RATE)
            offset_err.append(abs((end + 1) * SAMPLES_PER_FRAME - row["speech"][1]) / SAMPLE_RATE)
            for i in range(6):
                visual_word[i].append(times[i])
                annotated_word[i].append(row["times"][i])

    if missing or failed or len(rows) != 1000:
        raise ValueError(f"Incomplete test: {len(rows)} scored, {len(missing)} missing, {len(failed)} failed")
    prior_guesses = [prior for _ in rows]
    annotated_word_guesses = [predict(lookup, prior, row["times"]) for row in rows]
    visual_word_guesses = [predict(lookup, prior, row["visual_times"]) for row in rows]
    equal_word_guesses = [predict(lookup, prior, row["equal_times"]) for row in rows]
    annotated_total_guesses = [
        [lookup.get((i, ("total", sum(row["times"]))), prior[i]) for i in range(6)]
        for row in rows
    ]
    visual_total_guesses = [
        [lookup.get((i, ("total", row["visual_speech"])), prior[i]) for i in range(6)]
        for row in rows
    ]
    # Nearest seen total duration, because visual totals rarely match a
    # training integer exactly.
    seen_totals = sorted({key[1][1] for key in lookup if isinstance(key[1], tuple) and key[1][0] == "total"})

    def nearest_total(value):
        return min(seen_totals, key=lambda t: (abs(t - value), t))

    visual_nearest_total_guesses = [
        [lookup.get((i, ("total", nearest_total(row["visual_speech"]))), prior[i]) for i in range(6)]
        for row in rows
    ]
    seen_durs = [sorted(k[1] for k in lookup if k[0] == i and isinstance(k[1], int)) for i in range(6)]

    def nearest_words(times):
        return [lookup[i, min(seen_durs[i], key=lambda d: (abs(d - t), d))]
                for i, t in enumerate(times)]

    abs_speech_err = [abs(v - a) / SAMPLE_RATE for v, a in zip(visual_speech, annotated_speech)]
    out = {
        "video_archive": "s26.mpg_vcd.zip",
        "video_md5": video_digest,
        "frame_counts": dict(collections.Counter(r["frames"] for r in rows)),
        "alignment_folder": speaker,
        "alignment_match": [
            {"overlap": overlap, "transcript_ok": ok, "folder": folder}
            for overlap, ok, folder in match_rank
        ],
        "videos": len(rows),
        "missing": missing,
        "failed": failed,
        "alignment_checksum": digest,
        "speech_duration": {
            "pearson": pearson(visual_speech, annotated_speech),
            "mae_seconds": float(np.mean(abs_speech_err)) if abs_speech_err else None,
            "median_ae_seconds": float(np.median(abs_speech_err)) if abs_speech_err else None,
            "onset_mae_seconds": float(np.mean(onset_err)) if onset_err else None,
            "offset_mae_seconds": float(np.mean(offset_err)) if offset_err else None,
        },
        "word_duration_pearson": [pearson(visual_word[i], annotated_word[i]) for i in range(6)],
        "summary": {
            "position": score(rows, prior_guesses),
            "annotated_total": score(rows, annotated_total_guesses),
            "annotated_duration": score(rows, annotated_word_guesses),
            "visual_total_exact": score(rows, visual_total_guesses),
            "visual_total_nearest": score(rows, visual_nearest_total_guesses),
            "visual_duration_exact": score(rows, visual_word_guesses),
            "visual_duration_nearest": score(rows, [nearest_words(r["visual_times"]) for r in rows]),
            "equal_nearest": score(rows, [nearest_words(r["equal_times"]) for r in rows]),
            "annotated_nearest": score(rows, [nearest_words(r["times"]) for r in rows]),
            "visual_equal_split": score(rows, equal_word_guesses),
        },
    }
    json.dump(out, sys.stdout, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
