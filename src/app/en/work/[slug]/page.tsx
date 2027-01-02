import { RinciKarya, metaRinci, slugKarya } from "@/halaman/karya";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = slugKarya;
export const generateMetadata = async ({ params }: P) => metaRinci("en", (await params).slug);
export default async function Halaman({ params }: P) {
  return <RinciKarya bahasa="en" slug={(await params).slug} />;
}
