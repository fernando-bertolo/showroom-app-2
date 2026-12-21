"use client";

import { VehicleCardClaro } from "@/components/models/claro/VehicleCard";
import { VehicleCardImpacto } from "@/components/models/impacto/VehicleCard";
import { VehicleCardModerno } from "@/components/models/moderno/VehicleCard";
import { VehicleCardPremium } from "@/components/models/premium/VehicleCard";
import { useTemplate } from "@/stores/template";

import { VehicleCardPadrao } from "./VehicleCardPadrao";

import type { VehicleSummary } from "@/types/vehicle";

/** Card de veículo no visual do modelo em vigor (estoque, favoritos, página inicial). */
export function VehicleCard({ vehicle }: { vehicle: VehicleSummary }) {
  switch (useTemplate()) {
    case "MODERNO":
      return <VehicleCardModerno vehicle={vehicle} />;
    case "PREMIUM":
      return <VehicleCardPremium vehicle={vehicle} />;
    case "CLARO":
      return <VehicleCardClaro vehicle={vehicle} />;
    case "IMPACTO":
      return <VehicleCardImpacto vehicle={vehicle} />;
    default:
      return <VehicleCardPadrao vehicle={vehicle} />;
  }
}
