import type { Metadata } from "next";

/** Lista pessoal (guardada no navegador): não tem o que indexar. */
export const metadata: Metadata = {
  title: "Meus favoritos",
  robots: { index: false, follow: true },
};

export default function FavoritesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
