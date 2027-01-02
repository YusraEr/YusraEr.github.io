"""Membuat peta kedalaman <nama>-dalam.webp di sebelah poster. Cara pakai ada di README."""
import argparse, glob, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing, binary_dilation, gaussian_filter, label, map_coordinates, median_filter

SINI = os.path.dirname(os.path.abspath(__file__))
KARYA = os.path.join(SINI, '../../public/images/karya')
MODEL, LEBAR = 'depth-anything/Depth-Anything-V2-Small-hf', 480
KUAT = 0.022  # sama dengan KUAT di src/halaman/kedalaman.ts


def cari(nama):
    """slug, slug/03, atau jalur berkas gambar."""
    jalur = os.path.join(os.environ.get('INIT_CWD', '.'), nama)
    if os.path.isfile(jalur): return [jalur]
    b = glob.glob(f'{KARYA}/{nama}.webp') or glob.glob(f'{KARYA}/{nama}/[0-9]*.webp')
    b = sorted(f for f in b if not f.endswith('-dalam.webp'))
    return b or sys.exit(f'Tidak ada gambar untuk "{nama}"')


def taksir(berkas):
    os.environ.setdefault('HF_HUB_DISABLE_PROGRESS_BARS', '1')
    import torch
    from transformers import AutoImageProcessor, AutoModelForDepthEstimation, logging
    logging.set_verbosity_error()
    alat = 'mps' if torch.backends.mps.is_available() else 'cpu'
    olah, model = AutoImageProcessor.from_pretrained(MODEL), AutoModelForDepthEstimation.from_pretrained(MODEL).to(alat).eval()
    for f in berkas:
        im = Image.open(f).convert('RGB')
        with torch.no_grad(): d = model(**olah(images=im, return_tensors='pt').to(alat)).predicted_depth
        d = torch.nn.functional.interpolate(d[None], size=(round(LEBAR * im.height / im.width), LEBAR), mode='bicubic')[0, 0].cpu().numpy()
        bawah, atas = np.percentile(d, [1, 99])
        yield np.clip((d - bawah) / (atas - bawah + 1e-6), 0, 1)


def lapis(d, n=5):
    """Diratakan menjadi n lapisan: benda yang satu lapis bergeser utuh, tidak melengkung."""
    d = median_filter(d, 9); c = np.quantile(d, (np.arange(n) + .5) / n)
    for _ in range(40):
        k = np.abs(d[..., None] - c).argmin(-1); c = np.array([d[k == i].mean() if (k == i).any() else c[i] for i in range(n)])
    return gaussian_filter(c[median_filter(np.abs(d[..., None] - c).argmin(-1), 15)], 3.2)


def orang(topeng, ukuran):
    """Bagian gambar yang berisi orang, satu topeng per orang; bercak kecil diabaikan."""
    if not os.path.exists(topeng): return []
    h, w = ukuran
    lab, m = label(binary_closing(np.asarray(Image.open(topeng).convert('L').resize((w, h))) > 110, iterations=3))
    return [k for k in (lab == i for i in range(1, m + 1)) if k.sum() > 0.004 * h * w]


def kunci(d, badan, teks):
    """Tiap orang dan tiap blok tulisan mendapat satu nilai kedalaman."""
    h, w = d.shape; d = d.copy(); kotak = np.zeros((h, w), bool)
    for k in badan: d[binary_dilation(k, iterations=5)] = np.median(d[k])
    for x, y, a, b in teks:
        r = max(3, b * h * .25)
        kotak[max(0, int(y * h - r)):int((y + b) * h + r) + 1, max(0, int(x * w - 1.5 * r)):int((x + a) * w + 1.5 * r) + 1] = True
    lab, m = label(kotak)
    for i in range(1, m + 1): d[lab == i] = np.median(d[lab == i])
    return gaussian_filter(d, 3.2)


def geser(im, d, x, y):
    """Rumus yang sama dengan shader di situs, untuk melihat geseran terjauh."""
    h, w = d.shape; v, u = (np.mgrid[0:h, 0:w] + .5) / np.array([h, w])[:, None, None]
    ax, ay = -x * KUAT, -y * KUAT * w / h; z = 1 - 1.2 * np.hypot(ax, ay)
    su, sv = .5 + (u - .5) * z, .5 + (v - .5) * z; qu, qv = su, sv
    baca = lambda g: map_coordinates(g, [qv * h - .5, qu * w - .5], order=1, mode='nearest')
    for _ in range(6): t = baca(d) - .5; qu, qv = su - ax * t, sv - ay * t
    return np.stack([baca(im[..., i]) for i in range(3)], -1)


def lembar(hasil, tujuan):
    """Satu baris per poster: geser kiri-atas, geser kanan-bawah, peta."""
    baris = []
    for f, d in hasil:
        h, w = d.shape; im = np.asarray(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS)).astype(float)
        baris.append(np.concatenate([geser(im, d, -1, -1), geser(im, d, 1, 1), np.repeat(d[..., None] * 255, 3, -1)], 1).clip(0, 255).astype('uint8'))
    Image.fromarray(np.concatenate(baris)).save(tujuan, quality=85)


p = argparse.ArgumentParser(prog='npm run kedalaman --', description=__doc__)
p.add_argument('poster', nargs='+', help='slug karya, slug/03, atau jalur berkas gambar')
p.add_argument('--orang', action='store_true', help='tetap buat walau ada orang, asalkan tidak ada wajah yang terbaca')
p.add_argument('--lihat', metavar='BERKAS.jpg', help='simpan lembar pemeriksa geseran terjauh')
a = p.parse_args()

nama = lambda f: '/'.join(f.split('/')[-2:])
peta = lambda f: os.path.splitext(f)[0] + '-dalam.webp'
berkas = []
for f in dict.fromkeys(f for n in a.poster for f in cari(n)):
    if os.path.exists(peta(f)): print(f'- {nama(f)}: sudah punya peta (hapus petanya untuk membuat ulang)')
    else: berkas.append(f)
if not berkas: sys.exit()

hasil = []
with tempfile.TemporaryDirectory() as t:
    lihat = json.loads(subprocess.run([f'{SINI}/../.kedalaman/lihat', t, *berkas], check=True, capture_output=True, text=True).stdout)
    pakai = []
    for i, f in enumerate(berkas):
        w, h = Image.open(f).size; badan = orang(f'{t}/{i}.png', (round(LEBAR * h / w), LEBAR))
        if lihat[i]['wajah']: print(f'- {nama(f)}: dilewati, ada wajah')
        elif badan and not a.orang: print(f'- {nama(f)}: dilewati, ada orang. Kalau wajahnya tidak terlihat, ulangi dengan --orang')
        else: pakai.append((f, badan, lihat[i]['teks']))
for (f, badan, teks), d in zip(pakai, taksir([x[0] for x in pakai]) if pakai else []):
    d = kunci(lapis(d), badan, teks); hasil.append((f, d))
    Image.fromarray((d * 255).astype('uint8')).save(peta(f), quality=80, method=6)
    print(f'+ {nama(peta(f))}')
if a.lihat and hasil:
    tujuan = os.path.join(os.environ.get('INIT_CWD', '.'), a.lihat); lembar(hasil, tujuan); print(f'Lembar pemeriksa: {tujuan}')
