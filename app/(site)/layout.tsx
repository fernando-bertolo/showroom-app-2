import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { ContactDrawer } from "@/components/contact/ContactDrawer";
import { PreviewLinks } from "@/components/layout/PreviewLinks";
import { Tracker } from "@/components/tracking/Tracker";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/seo/JsonLd";
import { getActiveTemplate, getPreviewTemplate, getSlug, getStorefront } from "@/lib/api";
import { dealerJsonLd, placeLabel, storefrontPlace } from "@/lib/seo";
import { getSiteOrigin } from "@/lib/site";
import { buildSkinCss } from "@/lib/skin";
import { TemplateProvider } from "@/stores/template";

export async function generateMetadata(): Promise<Metadata> {
  const slug = await getSlug();
  const storefront = await getStorefront(slug);
  if (!storefront) {
    return { title: "Vitrine não encontrada" };
  }
  // Cidade no título e na descrição: é o que casa com "loja de carros em <cidade>".
  const where = placeLabel(storefrontPlace(storefront));
  return {
    // Base das URLs relativas (canônico de cada página, imagens de compartilhamento).
    metadataBase: new URL(await getSiteOrigin()),
    title: {
      default: where
        ? `${storefront.tradeName} | Carros à venda em ${where}`
        : storefront.tradeName,
      template: `%s | ${storefront.tradeName}`,
    },
    description: `Estoque de carros da ${storefront.tradeName}${where ? ` em ${where}` : ""}. Confira preços, fotos e fale direto com a loja.`,
    openGraph: { siteName: storefront.tradeName, locale: "pt_BR", type: "website" },
    // Favicon por loja: o browser aceita PNG/WebP como ícone; sem logo,
    // fica o ícone padrão do app.
    ...(storefront.logoUrl ? { icons: { icon: storefront.logoUrl } } : {}),
  };
}

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const slug = await getSlug();
  const storefront = await getStorefront(slug);
  if (!storefront) notFound();

  const template = await getActiveTemplate(storefront);
  const preview = await getPreviewTemplate();
  const skinCss = buildSkinCss(
    storefront.primaryColor,
    storefront.secondaryColor,
  );
  const origin = await getSiteOrigin();

  return (
    <TemplateProvider template={template}>
      {preview && <PreviewLinks modelo={preview} />}
      <div className="flex min-h-screen flex-col">
        {skinCss && <style dangerouslySetInnerHTML={{ __html: skinCss }} />}
        <JsonLd data={dealerJsonLd(storefront, origin)} />
        <Header
          tradeName={storefront.tradeName}
          logoUrl={storefront.logoUrl}
          phone={storefront.phone}
        />
        {/* Antes dos filhos: o init da sessão não pode vir depois do VEHICLE_VIEW da ficha. */}
        <Tracker />
        <div className="flex-1">{children}</div>
        <Footer storefront={storefront} />
        <ContactDrawer
          whatsapp={storefront.whatsapp}
          phone={storefront.phone}
        />
      </div>
    </TemplateProvider>
  );
}
