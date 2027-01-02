"""Membuat ulang suara alam di public/suara/. Jalankan: python3 render/suara-alam.py (perlu ffmpeg dan numpy).
Sumbernya rekaman National Park Service, domain publik. Lama tiap putaran harus sama dengan ALAM di src/sinematik/suara.js."""
import subprocess, tempfile, urllib.request
from pathlib import Path
import numpy as np

SUMBER = "https://www.nps.gov/nps-audiovideo/legacy/mp3/"
TUJUAN = Path(__file__).parent.parent / "public/suara"
LAJU, SAMBUNG, BANTAL = 44100, 2.0, 0.25  # BANTAL: putaran dilanjutkan sedikit di kedua ujung, karena MP3 menambah jeda di awal berkas
# nama: (sumber, kanal, awal, lama putaran, penyaring, laju bit)
DAFTAR = {
    "burung": ("imr/avElement/yell-YELLDawnChorus.mp3", 1, 1, 48, "highpass=f=500,acompressor=threshold=-34dB:ratio=5:attack=40:release=900:makeup=4", "64k"),
    "jangkrik": ("nri/avElement/nri-Cricket.mp3", 2, 5, 17, "highpass=f=900:p=2,highpass=f=700:p=2,afftdn=nr=8", "96k"),
    "air": ("nri/avElement/nri-StreamMUWO.mp3", 1, 0.3, 12, "highpass=f=120,lowpass=f=5200", "56k"),
}

def baca(berkas, kanal, saring):
    isi = subprocess.run(["ffmpeg", "-v", "error", "-i", berkas, "-af", saring, "-ac", str(kanal), "-ar", str(LAJU), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(isi, np.float32).reshape(-1, kanal)

def sambung(a, b, n):
    """Menyambung b ke ujung a dengan pudar-silang berdaya tetap."""
    u = np.linspace(0, np.pi / 2, n)[:, None]
    return np.concatenate([a[:-n], a[-n:] * np.cos(u) + b[:n] * np.sin(u), b[n:]])

TUJUAN.mkdir(exist_ok=True)
for nama, (sumber, kanal, awal, lama, saring, laju) in DAFTAR.items():
    with tempfile.TemporaryDirectory() as t:
        with urllib.request.urlopen(urllib.request.Request(SUMBER + sumber, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as r: Path(t, "a.mp3").write_bytes(r.read())
        x = baca(f"{t}/a.mp3", kanal, saring)[int(awal * LAJU):]
        n, perlu = int(SAMBUNG * LAJU), int((lama + SAMBUNG) * LAJU)
        if len(x) < perlu:  # rekaman pendek: potongan dari tempat berbeda disambung supaya ulangannya tidak terdengar
            x, acak, n = x[: int(4.3 * LAJU)], np.random.default_rng(7), LAJU
            y = x
            while len(y) < perlu: y = sambung(y, x[acak.integers(0, LAJU):], n)
            x = y
        n = int(SAMBUNG * LAJU); x = x[:perlu]
        putar = sambung(x[n:], x[:n], n)  # ujungnya larut ke bagian tepat sebelum awalnya
        b = int(BANTAL * LAJU)
        np.concatenate([putar[-b:], putar, putar[:b]]).astype(np.float32).tofile(f"{t}/b.raw")
        masuk = ["-f", "f32le", "-ar", str(LAJU), "-ac", str(kanal), "-i", f"{t}/b.raw"]
        keras = subprocess.run(["ffmpeg", "-hide_banner", *masuk, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Integrated loudness")[-1]
        naik = -24 - float(keras.split("I:")[1].split()[0])
        subprocess.run(["ffmpeg", "-v", "error", "-y", *masuk, "-af", f"volume={naik}dB,alimiter=limit=0.5:level=0", "-c:a", "libmp3lame", "-b:a", laju, "-map_metadata", "-1", TUJUAN / f"{nama}.mp3"], check=True)
        print(nama, f"{len(putar) / LAJU:.2f} dtk, naik {naik:.1f} dB, {(TUJUAN / f'{nama}.mp3').stat().st_size // 1024} KB")
