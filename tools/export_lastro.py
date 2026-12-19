"""Exporta para data/lastro.json os dados agregados do Lastro usados nos gráficos do site.

Uso: python3 tools/export_lastro.py ../Lastro

Lê as perguntas da rodada 2 e a revisão de pares (runs/round-2/review-assistant.csv) e grava só
contagens de rótulos por pergunta e idioma. Não exporta respostas, frases, URLs nem cópias de páginas.
Os números do piloto, da extensão em chinês e da pontuação retrospectiva vêm das tabelas do paper.
"""
import csv
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

LABELS = ("supported", "partial", "unsupported", "unverifiable")
LANGS = ("en", "es", "pt")


def stratum(pid):
    n = int(pid.removeprefix("r2-"))
    return "global" if n <= 8 else ("brazil" if n % 2 else "spain")


def main(lastro: Path, out: Path):
    questions = {}
    for lang in LANGS:
        for line in (lastro / "benchmarks/round-2/langs" / lang / "questions.jsonl").read_text().splitlines():
            q = json.loads(line)
            item = questions.setdefault(q["parallel_id"], {"id": q["parallel_id"], "topic": q["topic"], "stratum": stratum(q["parallel_id"])})
            item[lang] = q["text"]

    counts = defaultdict(Counter)
    seen = set()
    with (lastro / "runs/round-2/review-assistant.csv").open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            key = (row["language"], row["parallel_id"], row["sentence_index"], row["citation_index"])
            if key in seen or row["label"] not in LABELS:
                raise ValueError(f"par inválido: {key}")
            seen.add(key)
            counts[row["parallel_id"], row["language"]][row["label"]] += 1

    pairs = [
        {"question": pid, "lang": lang, **{label: counts[pid, lang][label] for label in LABELS}}
        for pid in sorted(questions) for lang in LANGS
    ]
    data = {
        "source": "Lastro, rodadas exploratórias de 18 dez 2026 (gpt-6-luna com busca na web, uma revisão por IA)",
        "questions": [questions[k] for k in sorted(questions)],
        "round2": pairs,
        "pilot": [
            {"lang": "en", "supported": 3, "partial": 2, "unsupported": 3, "unverifiable": 0},
            {"lang": "es", "supported": 6, "partial": 0, "unsupported": 2, "unverifiable": 1},
            {"lang": "pt", "supported": 10, "partial": 1, "unsupported": 1, "unverifiable": 0},
        ],
        "chinese": [
            {"lang": "en", "supported": 4, "verifiable": 8},
            {"lang": "es", "supported": 9, "verifiable": 12},
            {"lang": "pt", "supported": 11, "verifiable": 13},
            {"lang": "zh", "supported": 12, "verifiable": 14},
        ],
        "bootstrap": [
            {"lang": "es", "diff": -8.0, "low": -22.1, "high": 6.8},
            {"lang": "pt", "diff": -3.8, "low": -16.7, "high": 9.6},
        ],
        "bounds": [
            {"lang": "en", "low": 63.6, "high": 75.0, "strict": 71.8},
            {"lang": "es", "low": 63.8, "high": 63.8, "strict": 63.8},
            {"lang": "pt", "low": 65.4, "high": 69.2, "strict": 68.0},
        ],
        "retrospective": [
            {"collection": "Piloto (4)", "en": 1.7, "es": 12.5, "pt": 23.3},
            {"collection": "Rodada 2 (24)", "en": 37.7, "es": 31.3, "pt": 30.4},
            {"collection": "Extensão pareada (6)", "en": 22.5, "es": 21.0, "pt": 21.0, "zh": 52.0},
        ],
        "coverage": [
            {"lang": "en", "cited": 44, "sentences": 114, "answers": 24},
            {"lang": "es", "cited": 47, "sentences": 126, "answers": 24},
            {"lang": "pt", "cited": 52, "sentences": 140, "answers": 24},
        ],
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    total = Counter()
    for p in pairs:
        total.update({k: p[k] for k in LABELS})
    print(out, len(data["questions"]), "perguntas", dict(total))


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    main(Path(sys.argv[1] if len(sys.argv) > 1 else root.parent / "Lastro"), root / "data" / "lastro.json")
