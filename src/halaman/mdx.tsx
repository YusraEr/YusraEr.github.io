// Pengganti komponen Once UI yang dipakai di berkas MDX, dengan nama yang sama supaya tulisan tidak disunting.
import { Foto } from "./foto";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import {
  HiOutlineBeaker, HiOutlineCheckCircle, HiOutlineChevronRight, HiOutlineCircleStack, HiOutlineCodeBracket, HiOutlineCpuChip,
  HiOutlineExclamationTriangle, HiOutlineInformationCircle, HiOutlineMagnifyingGlass, HiOutlineRocketLaunch, HiOutlineShieldCheck, HiOutlineUser, HiOutlineXCircle,
} from "react-icons/hi2";
import { Ungkap } from "./ungkap";

type Anak = { children?: ReactNode };
const IKON = {
  check: HiOutlineCheckCircle, rocket: HiOutlineRocketLaunch, search: HiOutlineMagnifyingGlass, code: HiOutlineCodeBracket, warning: HiOutlineExclamationTriangle,
  shield: HiOutlineShieldCheck, info: HiOutlineInformationCircle, chevronRight: HiOutlineChevronRight, robot: HiOutlineCpuChip, person: HiOutlineUser,
  database: HiOutlineCircleStack, close: HiOutlineXCircle, danger: HiOutlineXCircle, success: HiOutlineCheckCircle,
};
const teks = (n: ReactNode): string => (Array.isArray(n) ? n.map(teks).join("") : typeof n === "string" || typeof n === "number" ? String(n) : n && typeof n === "object" && "props" in n ? teks((n.props as Anak).children) : "");
const keId = (n: ReactNode) => teks(n).toLowerCase().replace(/&/g, "-and-").replace(/\s+/g, "-").replace(/[^\w-]+/g, "").replace(/-{2,}/g, "-");
/** Judul bagian di sebuah tulisan, dengan id yang sama seperti di halamannya. Baris di dalam blok kode dilewati. */
export const daftarIsi = (sumber: string) =>
  sumber.replace(/```[\s\S]*?```|(?:code:|=\{)\s*`[\s\S]*?`/g, "").split("\n").flatMap((baris) => {
    const [, pagar, mentah] = /^(#{1,3}) (.+)$/.exec(baris) ?? [];
    if (!pagar) return [];
    const nama = mentah.replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim();
    return [{ id: keId(nama), nama, dalam: pagar.length > 2 }];
  });
const judul = (T: "h2" | "h3" | "h4") => function Judul({ children }: Anak) { return <T id={keId(children)}><Ungkap>{children}</Ungkap></T>; };

function Icon({ name }: { name: string }) {
  const I = IKON[name as keyof typeof IKON] ?? HiOutlineBeaker;
  return <I className="ikon" aria-hidden />;
}
// span, bukan div: di MDX komponen ini bisa berada di dalam paragraf
function Text({ variant = "", children }: Anak & { variant?: string }) {
  return <span className={`teks ${/strong/.test(variant) ? "tebal" : ""} ${/heading/.test(variant) ? "judul" : ""}`}>{children}</span>;
}
function Kotak({ border, padding, children, arah }: Anak & { border?: string; padding?: string; arah: string }) {
  return <div className={`${arah} ${border && padding ? "kotak" : ""}`}>{children}</div>;
}
const Column = (p: ComponentProps<typeof Kotak>) => <Kotak {...p} arah="kolom" />;
const Row = ({ mobileDirection, ...p }: ComponentProps<typeof Kotak> & { mobileDirection?: string }) => <Kotak {...p} arah={mobileDirection ? "baris lipat" : "baris"} />;
const Card = ({ children }: Anak) => <div className="kolom kotak">{children}</div>;
const Grid = ({ columns = "1", children }: Anak & { columns?: string }) => <div className="petak" style={{ "--kolom": columns } as CSSProperties}>{children}</div>;
function Feedback({ variant = "info", title, description, children }: Anak & { variant?: string; title?: string; description?: ReactNode }) {
  return (
    <aside className={`catatan ${variant}`}>
      <Icon name={variant} />
      <div>{title && <strong>{title}</strong>}{description && <p>{description}</p>}{children}</div>
    </aside>
  );
}
function Table({ data }: { data: { headers: { content: ReactNode; key: string }[]; rows: ReactNode[][] } }) {
  return (
    <div className="gulir" tabIndex={0} role="region" aria-label={data.headers.map((h) => teks(h.content)).join(", ")}>
      <table>
        <thead><tr>{data.headers.map((h) => <th key={h.key} scope="col">{h.content}</th>)}</tr></thead>
        <tbody>{data.rows.map((b, i) => <tr key={i}>{b.map((s, j) => <td key={j}>{s}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
function CodeBlock({ codes, preview }: { codes: { code: string; language?: string; label?: string }[]; preview?: ReactNode }) {
  return (
    <>
      {preview}
      {codes.map(({ code, label, language }, i) => (
        <figure className="kode" key={i}>
          {(label || language) && <figcaption>{label ?? language}</figcaption>}
          <pre tabIndex={0}><code>{code}</code></pre>
        </figure>
      ))}
    </>
  );
}
const AccordionGroup = ({ items }: { items: { title: ReactNode; content: ReactNode }[] }) => (
  <div className="akordeon">{items.map((a, i) => <details key={i}><summary>{a.title}</summary><div>{a.content}</div></details>)}</div>
);
function Media({ src, alt = "" }: { src: string; alt?: string }) {
  return <Foto kelas="media" src={src} alt={alt} loading="lazy" />;
}
function Tautan({ href = "", children }: ComponentProps<"a">) {
  return <a href={href} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
}
const Pre = ({ children }: Anak) => <figure className="kode"><pre tabIndex={0}>{children}</pre></figure>;

const komponen = {
  h1: judul("h2"), h2: judul("h2"), h3: judul("h3"), h4: judul("h4"), a: Tautan, img: Media, pre: Pre,
  Text, Column, Row, Card, Grid, Feedback, Table, CodeBlock, AccordionGroup, Media, Icon, SmartLink: Tautan,
};
export const Isi = ({ sumber }: { sumber: string }) => <div className="isi"><MDXRemote source={sumber} components={komponen} /></div>;
