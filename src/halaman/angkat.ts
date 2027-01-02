import { hidupkan } from "./kedalaman";

const LAMA = 520;

/** Foto yang diklik terangkat dari tempatnya lalu mendekat, sementara halaman di belakangnya menggelap. Klik, Esc, atau tombol tutup mengembalikannya. */
export function angkat(tombol: HTMLElement) {
  const asal = tombol.querySelector("img")!, tenang = matchMedia("(prefers-reduced-motion: reduce)").matches, dalam = tombol.dataset.dalam;
  const d = document.createElement("dialog"), bawa = document.createElement("div"), cetak = document.createElement("div"), teks = document.createElement("p"), silang = document.createElement("button");
  const nisbah = asal.naturalWidth / asal.naturalHeight, lebar = Math.min(innerWidth * 0.92 - 14, (innerHeight * 0.86 - 50) * nisbah, asal.naturalWidth * 1.4);
  d.className = "diangkat"; d.ariaLabel = asal.alt; d.autofocus = true; bawa.style.width = `${lebar}px`; cetak.className = "cetak"; teks.textContent = asal.alt; teks.ariaHidden = "true";
  silang.type = "button"; silang.ariaLabel = document.documentElement.lang === "en" ? "Close" : "Tutup"; silang.textContent = "×";
  const gambar = Object.assign(new Image(), { src: asal.currentSrc || asal.src, alt: asal.alt }); gambar.style.aspectRatio = String(nisbah);
  cetak.append(gambar); bawa.append(cetak); d.append(bawa, teks, silang); document.body.append(d);

  let lepas: (() => void) | undefined, menutup = false;
  if (dalam && !tenang) { const k = document.createElement("canvas"); cetak.append(k); lepas = hidupkan(k, gambar, dalam, true); }
  /** Perjalanan dari tempat fotonya di halaman ke tengah layar; arah "reverse" mengembalikannya. */
  function jalan(direction: PlaybackDirection) {
    const a = asal.getBoundingClientRect(), b = gambar.getBoundingClientRect(), x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2, s = asal.offsetWidth / b.width;
    const pilihan = { duration: LAMA, direction, easing: "cubic-bezier(.3, .1, .15, 1)", fill: "both" } as const;
    d.animate([{ backgroundColor: "#12080300" }, { backgroundColor: "#120803e8" }], pilihan);
    for (const el of [teks, silang]) el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], pilihan);
    const gerak = bawa.animate([{ transform: `translate(${x}px, ${y}px) scale(${s})`, filter: "drop-shadow(0 2px 3px #0006)" }, { transform: `translate(${x * 0.86}px, ${y * 0.86 - 16}px) rotate(-1.4deg) scale(${s * 1.05})`, filter: "drop-shadow(0 22px 20px #0008)", offset: 0.28 }, { transform: "none", filter: "drop-shadow(0 34px 44px #000a)" }], pilihan);
    return gerak.finished.catch(() => {});
  }
  async function tutup() {
    if (menutup) return; menutup = true;
    cetak.style.cssText = "--mx: 0; --my: 0";
    if (!tenang) await jalan("reverse");
    d.close();
  }
  d.addEventListener("close", () => { lepas?.(); delete tombol.dataset.diangkat; d.remove(); tombol.focus({ preventScroll: true }); });
  d.addEventListener("cancel", (e) => { e.preventDefault(); tutup(); });
  d.addEventListener("click", tutup);
  d.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
  if (!tenang) d.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || menutup) return; cetak.style.setProperty("--mx", String((e.clientX / innerWidth) * 2 - 1)); cetak.style.setProperty("--my", String((e.clientY / innerHeight) * 2 - 1)); });
  d.showModal(); tombol.dataset.diangkat = "";
  if (!tenang) jalan("normal");
}
