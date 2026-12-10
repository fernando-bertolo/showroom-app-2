import type { Metadata } from "next";

import { getActiveTemplate, getSlug, getStorefront } from "@/lib/api";
import { isDarkTemplate } from "@/lib/template";

import { AppProviders } from "./providers";

import "@/index.css";

export const metadata: Metadata = {
  title: "Vitrine de veículos",
  description: "Vitrine pública de veículos.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // O modelo da loja decide claro/escuro no servidor: a classe `dark` vai no
  // <html> para valer também em portais (drawer, selects).
  const slug = await getSlug();
  const storefront = await getStorefront(slug);
  const dark = isDarkTemplate(await getActiveTemplate(storefront));
  return (
    <html lang="pt-BR" className={dark ? "dark" : undefined} suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
