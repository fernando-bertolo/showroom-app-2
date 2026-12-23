import type { Metadata } from "next";

import { FinancingForm } from "@/components/financing/FinancingForm";
import { getAllVehicles, getSlug, getStorefront } from "@/lib/api";

export const metadata: Metadata = {
  title: "Financiamento",
  // ?veiculo= só pré-seleciona o carro: todas são a mesma página.
  alternates: { canonical: "/financiamento" },
};

interface PageProps {
  searchParams: Promise<{ veiculo?: string }>;
}

export default async function FinancingPage({ searchParams }: PageProps) {
  const slug = await getSlug();
  const [storefront, vehicles, params] = await Promise.all([
    getStorefront(slug),
    getAllVehicles(slug, "price_asc"),
    searchParams,
  ]);

  return (
    <FinancingForm
      whatsapp={storefront?.whatsapp ?? null}
      vehicles={vehicles}
      initialVehicleId={params.veiculo}
    />
  );
}
