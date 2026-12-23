import type { Metadata } from "next";

import { getActiveTemplate, getSlug, getStorefront } from "@/lib/api";
import { isDarkTemplate, templateThemeAttr } from "@/lib/template";

import { AppProviders } from "./providers";

import "@fontsource-variable/archivo";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/space-grotesk";
import "@/index.css";

export const metadata: Metadata = {
  title: "Vitrine de veículos",
  description: "Vitrine pública de veículos.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // O modelo da loja decide claro/escuro e o tema no servidor: a classe `dark`
  // e o `data-modelo` vão no <html> para valer também em portais (drawer, selects).
  const slug = await getSlug();
  const storefront = await getStorefront(slug);
  const template = await getActiveTemplate(storefront);
  return (
    <html
      lang="pt-BR"
      className={isDarkTemplate(template) ? "dark" : undefined}
      data-modelo={templateThemeAttr(template)}
      suppressHydrationWarning
    >
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
