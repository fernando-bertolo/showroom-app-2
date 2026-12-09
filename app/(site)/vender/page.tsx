import type { Metadata } from "next";

import { SellCarForm } from "@/components/sell/SellCarForm";
import { getSlug, getStorefront } from "@/lib/api";
import { placeLabel, storefrontPlace } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const storefront = await getStorefront(await getSlug());
  const where = placeLabel(storefrontPlace(storefront));
  return {
    title: "Venda seu carro",
    description: storefront
      ? `Quer vender seu carro${where ? ` em ${where}` : ""}? Mande os dados e receba uma proposta da ${storefront.tradeName}.`
      : undefined,
    alternates: { canonical: "/vender" },
  };
}

export default async function SellCarPage() {
  const slug = await getSlug();
  const storefront = await getStorefront(slug);

  return <SellCarForm whatsapp={storefront?.whatsapp ?? null} />;
}
