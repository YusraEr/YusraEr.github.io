import { Pindah } from "@/halaman/pindah";
import "@/gaya/umum.css";

export default function Kerangka({ children }: { children: React.ReactNode }) {
  return <html lang="id"><Pindah /><body>{children}</body></html>;
}
