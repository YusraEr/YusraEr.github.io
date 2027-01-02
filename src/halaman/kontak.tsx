import { FaGithub, FaInstagram, FaLinkedinIn, FaThreads, FaWhatsapp } from "react-icons/fa6";
import { KONTAK } from "@/konten/situs";

const LOGO = { LinkedIn: FaLinkedinIn, WhatsApp: FaWhatsapp, Instagram: FaInstagram, Threads: FaThreads, GitHub: FaGithub };
/** Alamat email sebagai tulisan, media sosial sebagai logo. */
export const DaftarKontak = () => KONTAK.map(([nama, url, isi]) => {
  const Logo = nama === "Email" ? null : LOGO[nama];
  return <li key={nama}>{Logo ? <a className="logo" href={url} aria-label={nama} title={nama}><Logo aria-hidden="true" /></a> : <a href={url}>{isi}</a>}</li>;
});
