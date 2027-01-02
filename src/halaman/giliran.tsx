"use client";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import type { Bahasa } from "@/konten/karya";
import { TEKS } from "@/konten/situs";
import { Ungkap } from "./ungkap";

const BANYAK = 300, BESAR = 2.6, TAHAN = 700, MENYERAH_SEMBUNYI = 7000, TINTA = "#16191f", MERAH = "#c8431b";
type Titik = { x: number; y: number };

/** Titik merah menyamar di antara titik biasa dan hanya terlihat lewat lensa. Pinggiran lensa memerah saat mendekat; kalau lama tidak ketemu, titiknya melompat sendiri. */
export function Giliran({ bahasa }: { bahasa: Bahasa }) {
  const t = TEKS[bahasa].beranda.giliran;
  const kertas = useRef<HTMLDivElement>(null), latar = useRef<HTMLCanvasElement>(null), kaca = useRef<HTMLCanvasElement>(null), lup = useRef<HTMLDivElement>(null);
  const isi = useRef({ titik: [] as Titik[], aneh: 0, x: 0, y: 0, mulai: 0, meleset: 0, pegang: -1, lompat: 0, tahan: 0, intip: 0, bingkai: 0 });
  const [siap, aturSiap] = useState(false), [pesan, aturPesan] = useState(""), [selesai, aturSelesai] = useState(false), [dekat, aturDekat] = useState(0);

  function lukis(c: HTMLCanvasElement, skala: number, geserX: number, geserY: number, merah: boolean) {
    const g = c.getContext("2d")!, r = devicePixelRatio, { titik, aneh, lompat } = isi.current;
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    const w = c.clientWidth + 20, h = c.clientHeight + 20;
    titik.forEach(({ x, y }, i) => {
      const px = (x - geserX) * skala, py = (y - geserY - (i === aneh ? lompat : 0)) * skala;
      if (px < -20 || py < -20 || px > w || py > h) return;
      g.fillStyle = merah && i === aneh ? MERAH : TINTA;
      g.beginPath(); g.arc(px, py, 3.2 * skala, 0, 7); g.fill();
    });
    if (merah && selesaiRef.current) {
      const { x, y } = titik[aneh];
      g.font = "26px Tangan"; g.textAlign = "center"; g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#f6f0e2"; g.fillStyle = MERAH;
      const di = [t.catatan, (x - geserX) * skala, (y - geserY) * skala + 36] as const;
      g.strokeText(...di); g.fillText(...di);
    }
  }
  const selesaiRef = useRef(false);
  const jarak = () => { const s = isi.current, a = s.titik[s.aneh]; return Math.hypot(a.x - s.x, a.y - s.y); };
  const diLensa = () => jarak() < kaca.current!.clientWidth / 2 / BESAR;
  const detik = () => Math.max(1, Math.round((performance.now() - isi.current.mulai) / 1000));
  function berhenti() { const s = isi.current; clearTimeout(s.tahan); clearTimeout(s.intip); cancelAnimationFrame(s.bingkai); s.tahan = s.intip = s.lompat = 0; }
  /** Dimulai pada gerakan pertama: kalau belum ketemu, titiknya tidak tahan dan melompat, berulang kali. */
  function mulaiCari() {
    const s = isi.current;
    if (s.mulai || selesaiRef.current) return;
    s.mulai = performance.now();
    const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lagi = () => { s.intip = window.setTimeout(() => {
      aturPesan(t.gelisah);
      if (tenang) { const g = latar.current!.getContext("2d")!, { x, y } = s.titik[s.aneh]; g.strokeStyle = MERAH; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 62, 50, -0.3, 0, 7); g.stroke(); return; }
      const awal = performance.now(), langkah = () => {
        const u = (performance.now() - awal) / 1100;
        s.lompat = u < 1 ? Math.abs(Math.sin(u * Math.PI * 2)) * 30 * (1 - u) : 0; // dua pantulan yang mengecil
        lukis(latar.current!, 1, 0, 0, false); pindah(s.x, s.y);
        if (u < 1) s.bingkai = requestAnimationFrame(langkah); else { aturPesan(""); lagi(); }
      };
      langkah();
    }, s.intip ? MENYERAH_SEMBUNYI / 2 : MENYERAH_SEMBUNYI); };
    lagi();
  }
  function pindah(x: number, y: number) {
    const k = kertas.current!, c = kaca.current!, s = isi.current, j = c.clientWidth / 2;
    s.x = Math.min(k.clientWidth, Math.max(0, x)); s.y = Math.min(k.clientHeight, Math.max(0, y));
    lup.current!.style.transform = `translate(${s.x}px, ${s.y}px)`;
    c.style.backgroundPosition = `${j - s.x * BESAR}px ${j - s.y * BESAR}px`;
    lukis(c, BESAR, s.x - j / BESAR, s.y - j / BESAR, true);
    const r = j / BESAR, d = jarak(), kena = d < r;
    lup.current!.style.setProperty("--dekat", String(Math.max(0, 1 - Math.max(0, d - r) / (Math.min(k.clientWidth, k.clientHeight) * 0.6))));
    aturDekat(kena ? 3 : d < r + 60 ? 2 : d < r + 190 ? 1 : 0);
    // tidak perlu klik: cukup tahan lensanya di atas titik itu sebentar
    if (!kena || selesaiRef.current) { clearTimeout(s.tahan); s.tahan = 0; }
    else if (s.mulai) s.tahan ||= window.setTimeout(() => tutup(t.ketemu(detik())), TAHAN);
  }
  function sebar() {
    const k = kertas.current!, w = k.clientWidth, h = k.clientHeight, baris = Math.round(Math.sqrt((BANYAK * h) / w)), s = isi.current, goyang = () => 0.5 + 0.7 * (Math.random() - 0.5);
    s.titik = Array.from({ length: BANYAK }, (_, i) => {
      const b = Math.floor((i * baris) / BANYAK), awal = Math.ceil((b * BANYAK) / baris), isiBaris = Math.ceil(((b + 1) * BANYAK) / baris) - awal;
      return { x: ((i - awal + goyang()) * w) / isiBaris, y: ((b + goyang()) * h) / baris };
    });
    const tengah = s.titik.flatMap(({ x, y }, i) => (x > 50 && x < w - 50 && y > 50 && y < h - 50 ? i : [])), calon = tengah.length ? tengah : s.titik.map((_, i) => i);
    s.aneh = calon[Math.floor(Math.random() * calon.length)];
    for (const [c, a, b] of [[latar.current!, w, h], [kaca.current!, kaca.current!.clientWidth, kaca.current!.clientHeight]] as const) { c.width = a * devicePixelRatio; c.height = b * devicePixelRatio; }
    lukis(latar.current!, 1, 0, 0, false);
    berhenti(); s.mulai = s.meleset = 0;
    selesaiRef.current = false; aturSelesai(false); aturPesan("");
    pindah(w * 0.8, h * 0.45);
  }
  useEffect(() => { aturSiap(true); }, []);
  useEffect(() => {
    if (!siap) return;
    let ukuran = "";
    const o = new ResizeObserver(([e]) => { const { width, height } = e.contentRect, baru = `${width}x${height}`; if (width && height && baru !== ukuran) { ukuran = baru; sebar(); } });
    o.observe(kertas.current!);
    return () => { o.disconnect(); berhenti(); };
  }, [siap]); // eslint-disable-line react-hooks/exhaustive-deps

  function tutup(teks: string) {
    const s = isi.current, { x, y } = s.titik[s.aneh];
    berhenti(); selesaiRef.current = true; lukis(latar.current!, 1, 0, 0, false); aturSelesai(true); aturPesan(teks); pindah(x, y);
  }
  function tunjuk() {
    const s = isi.current;
    if (selesai) return;
    mulaiCari();
    if (diLensa()) tutup(t.ketemu(detik()));
    else aturPesan(t.meleset[s.meleset++ % t.meleset.length]);
  }
  const gerak = (x: number, y: number) => { if (!selesai) { mulaiCari(); aturPesan((p) => (p === t.gelisah ? p : "")); pindah(x, y); } };
  function saatTunjuk(e: PointerEvent) {
    const s = isi.current, sentuh = e.pointerType !== "mouse", k = kertas.current!.getBoundingClientRect();
    // di layar sentuh hanya lingkaran lensa yang bisa dipegang; sisanya tetap menggulir halaman
    if (e.type === "pointerdown" && (!sentuh || e.target === kaca.current)) { s.pegang = e.pointerId; if (sentuh) kertas.current!.setPointerCapture(e.pointerId); }
    const dipegang = s.pegang === e.pointerId;
    if (!sentuh || dipegang) gerak(e.clientX - k.left, e.clientY - k.top - (sentuh ? 70 : 0)); // lensa di atas jari, supaya tidak tertutup
    if (e.type === "pointerup" && dipegang) { s.pegang = -1; if (e.clientX > k.left && e.clientX < k.right && e.clientY > k.top && e.clientY < k.bottom) tunjuk(); }
  }
  function saatTombol(e: KeyboardEvent) {
    const arah = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key], s = isi.current;
    if (arah) { e.preventDefault(); gerak(s.x + arah[0] * 22, s.y + arah[1] * 22); }
    if (e.key === "Enter") tunjuk();
  }

  if (!siap) return null;
  return (
    <section id="giliranmu" aria-labelledby="j-giliran" className="giliran">
      <div><h2 id="j-giliran"><Ungkap>{t.judul}</Ungkap></h2><p><Ungkap>{t.isi(BANYAK)}</Ungkap></p></div>
      <div className="titik-titik" ref={kertas} tabIndex={0} role="application" aria-label={t.cara} onKeyDown={saatTombol} onPointerDown={saatTunjuk} onPointerMove={saatTunjuk} onPointerUp={saatTunjuk} onPointerCancel={() => { isi.current.pegang = -1; }}>
        <canvas ref={latar} />
        <div className="lup" ref={lup}><canvas ref={kaca} /><img src="/images/lup.webp" alt="" draggable={false} /></div>
      </div>
      <div className="hasil">
        <p role="status">{pesan || (isi.current.mulai ? t.suhu[dekat] : "")}</p>
        <button type="button" onClick={() => (selesai ? sebar() : tutup(t.menyerah))}>{selesai ? t.lagi : t.tunjukkan}</button>
      </div>
    </section>
  );
}
