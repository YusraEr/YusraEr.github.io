import { Beranda, metaBeranda } from "@/halaman/beranda";

export const metadata = metaBeranda("id");
export default function Halaman() {
  return <Beranda bahasa="id" />;
}
