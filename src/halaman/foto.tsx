/** Gambar yang bisa diklik untuk didekatkan, lihat angkat.ts. */
export const Foto = ({ kelas = "", alt, ...gambar }: { kelas?: string; src: string; alt: string; width?: number; height?: number; loading?: "lazy" }) => (
  <button type="button" className={`angkat ${kelas}`} aria-haspopup="dialog"><img alt={alt} {...gambar} /></button>
);
