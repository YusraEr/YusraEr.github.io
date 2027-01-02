"use client";
import { useEffect } from "react";

// Skrip gerak diambil setelah halaman tampil; HTML dan gambar diamnya sudah lengkap tanpa ini.
export function Gerak() {
  useEffect(() => {
    let henti: (() => void) | undefined, batal = false;
    import("@/sinematik/beranda").then(({ mulai }) => { if (!batal) henti = mulai(); }).catch(() => {
      // halaman lama yang masih tersimpan mencari berkas yang sudah diganti terbitan baru: muat ulang, sekali saja
      try { if (sessionStorage.ulang) return; sessionStorage.ulang = "1"; location.reload(); } catch { /* tetap tampil dengan gambar diam */ }
    });
    return () => { batal = true; henti?.(); };
  }, []);
  return null;
}
