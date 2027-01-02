import { DaftarKarya, metaDaftar } from "@/halaman/karya";

export const metadata = metaDaftar("id");
export default function Halaman() {
  return <DaftarKarya bahasa="id" />;
}
