"""Converte paper/references.bib do Lastro em data/references.json (autores, ano, título, onde, link)."""
import json, re, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
bib = Path(sys.argv[1] if len(sys.argv) > 1 else root.parent / "Lastro/paper/references.bib").read_text()

ACCENTS = {"'": "\u0301", "`": "\u0300", "~": "\u0303", "^": "\u0302", '"': "\u0308", "c": "\u0327"}

def clean(text):
    import unicodedata
    text = re.sub(r"\\([\'`~^\"c])\s*\{?([A-Za-z])\}?", lambda m: m.group(2) + ACCENTS[m.group(1)], text)
    text = re.sub(r"\\[a-zA-Z]+\s*|[{}]", "", text)
    return unicodedata.normalize("NFC", re.sub(r"\s+", " ", text)).strip()

def field(body, name):
    m = re.search(r"\b" + name + r"\s*=\s*(\{(?:[^{}]|\{[^{}]*\})*\}|\"[^\"]*\"|\d+)", body, re.S | re.I)
    return clean(m.group(1).strip('{}"')) if m else ""

refs = []
for key, body in re.findall(r"@\w+\{([^,]+),(.*?)\n\}", bib, re.S):
    authors = [a.strip() for a in field(body, "author").split(" and ") if a.strip()]
    def short(a):
        return a.split(",")[0].strip() if "," in a else a.split()[-1]
    authors = [a for a in authors if a.lower() != "others"] + (["others"] if "others" in field(body, "author").lower() else [])
    if not authors or authors[0].upper().startswith("TODO"):
        names = ""
    elif len(authors) > 2 or authors[-1] == "others":
        names = short(authors[0]) + " et al."
    else:
        names = " e ".join(short(a) for a in authors)
    refs.append({
        "key": key.strip(), "authors": names, "year": field(body, "year"), "title": field(body, "title"),
        "venue": field(body, "journal") or field(body, "booktitle") or field(body, "publisher") or field(body, "howpublished") or (f"arXiv:{field(body, 'eprint')}" if field(body, "eprint") else ""),
        "url": field(body, "url") or (f"https://doi.org/{field(body, 'doi')}" if field(body, "doi") else "") or (f"https://arxiv.org/abs/{field(body, 'eprint')}" if field(body, "eprint") else ""),
    })
refs.sort(key=lambda r: ((r["authors"] or r["title"]).lower(), r["year"]))
(root / "data/references.json").write_text(json.dumps(refs, ensure_ascii=False, indent=1))
for r in refs: print(r["authors"], r["year"], "|", r["title"][:60], "|", r["venue"][:30], "|", r["url"][:50])
