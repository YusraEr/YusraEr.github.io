import type { ReactNode } from "react";

/** Teks yang tintanya mengisi dari pudar ke penuh saat digulir masuk. Isinya teks biasa, jadi tanpa gerak dan bagi pembaca layar tidak ada bedanya. */
export const Ungkap = ({ children }: { children: ReactNode }) => <span className="ungkap">{children}</span>;
