import { Beranda, metaBeranda } from "@/halaman/beranda";

export const metadata = metaBeranda("en");
export default function Halaman() {
  return <Beranda bahasa="en" />;
}
