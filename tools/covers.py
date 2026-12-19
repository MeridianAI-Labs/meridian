"""Gera capas em assets/covers/<slug>.webp. Composições abstratas com textura de papel.

Uso: python3 tools/covers.py
Estilos: 'citations' (grade e pontos), 'verdict' (duas metades), 'horizon' (recorte da arte do topo).
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1264, 712
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'covers'


def paper(color, seed, grain=0.06):
    rng = np.random.default_rng(seed)
    base = np.ones((H, W, 3)) * np.array(color) / 255
    fibers = rng.normal(0, 1, (H // 4, W // 4))
    fibers = np.array(Image.fromarray(((fibers - fibers.min()) / np.ptp(fibers) * 255).astype(np.uint8))
                      .resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))) / 255 - .5
    streak = np.sin(np.linspace(0, 40, H))[:, None] * 0.01
    noise = rng.normal(0, grain, (H, W))
    img = base * (1 + fibers[..., None] * 0.22 + streak[..., None] + noise[..., None] * 0.6)
    return np.clip(img, 0, 1)


def to_img(arr):
    return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))


def roughen(img, seed):
    """Tinta de impressão: borda levemente irregular e grão sobre tudo."""
    rng = np.random.default_rng(seed)
    a = np.asarray(img).astype(np.float32) / 255
    a *= 1 + rng.normal(0, 0.035, a.shape[:2])[..., None]
    return to_img(a)


def citations(seed=3):
    """Grade de frases; pontos cheios são citações que sustentam, vazados as que não sustentam."""
    img = to_img(paper((58, 86, 120), seed))
    lower = to_img(paper((22, 30, 38), seed + 1))
    img.paste(lower.crop((0, int(H * .52), W, H)), (0, int(H * .52)))
    d = ImageDraw.Draw(img, 'RGBA')
    x0, x1, y0, y1, step = 120, W - 120, 90, int(H * .82), 52
    for x in range(x0, x1 + 1, step):
        d.line((x, y0, x, y1), fill=(12, 14, 16, 200), width=3)
    for y in range(y0, y1 + 1, step):
        d.line((x0 - 20, y, x1 + 20, y), fill=(12, 14, 16, 200), width=3)
    rng = np.random.default_rng(seed)
    cols = list(range(x0 + step // 2, x1, step * 2))
    for i, x in enumerate(cols):
        y = int(H * .66) + int(rng.integers(-2, 2)) * step // 2
        r = 30
        if i in (2, 6, 9):
            d.ellipse((x - r, y - r, x + r, y + r), outline=(250, 249, 245, 235), width=6)
        else:
            d.ellipse((x - r, y - r, x + r, y + r), fill=(48, 190, 92, 245))
            d.ellipse((x - r + 7, y - r + 5, x + r - 14, y + r - 16), fill=(120, 230, 150, 60))
    return roughen(img, seed)


def verdict(seed=11):
    """Venn: o que a fonte diz (verde) e o que a resposta afirma (rosa). A interseção quadriculada é o que se sustenta."""
    img = to_img(paper((205, 170, 110), seed, grain=0.04))
    r, cy = 230, H // 2
    a_box = (W // 2 - 140 - r, cy - r, W // 2 - 140 + r, cy + r)
    b_box = (W // 2 + 140 - r, cy - r, W // 2 + 140 + r, cy + r)
    mask_a = Image.new('L', (W, H)); ImageDraw.Draw(mask_a).ellipse(a_box, fill=255)
    mask_b = Image.new('L', (W, H)); ImageDraw.Draw(mask_b).ellipse(b_box, fill=255)
    img.paste(to_img(paper((52, 128, 78), seed + 2)), (0, 0), mask_a)
    img.paste(to_img(paper((222, 150, 168), seed + 3)), (0, 0), mask_b)
    both = Image.fromarray(np.minimum(np.asarray(mask_a), np.asarray(mask_b)))
    img.paste(to_img(paper((240, 236, 222), seed + 4)), (0, 0), both)
    grid = Image.new('RGBA', (W, H)); g = ImageDraw.Draw(grid)
    for x in range(0, W, 14):
        g.line((x, 0, x, H), fill=(30, 40, 34, 150), width=2)
    for y in range(0, H, 14):
        g.line((0, y, W, y), fill=(30, 40, 34, 150), width=2)
    img.paste(grid, (0, 0), Image.fromarray(np.minimum(np.asarray(grid.split()[3]), np.asarray(both))))
    d = ImageDraw.Draw(img)
    d.ellipse(a_box, outline=(24, 26, 24), width=4)
    d.ellipse(b_box, outline=(24, 26, 24), width=4)
    return roughen(img, seed)


def horizon(seed=5):
    src = Image.open(ROOT / 'assets' / 'horizon.webp').convert('RGB')
    w, h = src.size
    box_w = int(w * 0.62)
    box_h = int(box_w * H / W)
    left = int(w * 0.30 - box_w * 0.45)
    top = int(h * 0.46 - box_h * 0.55)
    return src.crop((left, top, left + box_w, top + box_h)).resize((W, H), Image.LANCZOS)


STYLES = {'citations': citations, 'verdict': verdict, 'horizon': horizon}
COVERS = {
    'lastro': 'horizon',
    # Estilos disponíveis para as próximas pesquisas: 'citations' (grade de pontos) e 'verdict' (diagrama de Venn)
}

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, style in COVERS.items():
        path = OUT / f'{slug}.webp'
        STYLES[style]().save(path, quality=84, method=6)
        print(path.relative_to(ROOT), path.stat().st_size // 1024, 'KiB')
