"""Monta stg/: só os arquivos que a página usa, com noindex e sem links locais. Rode depois de gerar.py."""
import re, shutil
from pathlib import Path
aqui = Path(__file__).parent
raiz = aqui.parent.parent
saida = aqui / 'stg'
shutil.rmtree(saida, ignore_errors=True)
saida.mkdir()
usados = set()

def copiar(origem, rel):
    destino = saida / rel
    if destino in usados: return
    usados.add(destino)
    destino.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(origem, destino)
    if origem.suffix == '.css':
        for u in re.findall(r'url\(["\']?([^"\')]+)', origem.read_text()):
            u = u.split('?')[0].split('#')[0]
            if u and not u.startswith(('data:', 'http', '%23')):
                alvo = (origem.parent / u).resolve()
                base = raiz if alvo.is_relative_to(raiz / 'assets') else aqui
                copiar(alvo, alvo.relative_to(base))

for nome in ('index.html', 'en.html'):
    h = (aqui / nome).read_text()
    h = h.replace('../../dist/', 'https://meridianpapers.com/')
    h = h.replace('../../assets/', 'assets/')
    h = h.replace('../../', 'https://meridianpapers.com/')
    h = re.sub(r'<meta name="robots"[^>]*>', '', h)
    h = h.replace('</head>', '<meta name="robots" content="noindex, nofollow, noarchive">\n</head>', 1)
    assert '../../' not in h and h.count('noindex') == 1
    for u in re.findall(r'(?:src|href)="([^"#?]+)', h):
        if u.startswith(('http', 'mailto:', 'data:')) or u.endswith('.html'): continue
        copiar(raiz / u if u.startswith('assets/') else aqui / u, u)
    (saida / nome).write_text(h)
print(*sorted(str(p.relative_to(saida)) for p in saida.rglob('*') if p.is_file()), sep='\n')
