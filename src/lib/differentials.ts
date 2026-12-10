import {
  Banknote,
  ClipboardCheck,
  FileCheck,
  Handshake,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { ShowroomDifferential } from "@/types/vehicle";

export interface DifferentialItem {
  code: ShowroomDifferential;
  title: string;
  body: string;
  icon: LucideIcon;
}

interface Definition {
  code: ShowroomDifferential;
  title: string;
  body: string;
  icon: LucideIcon;
}

/** Ordem canônica de exibição. */
const DEFINITIONS: Definition[] = [
  {
    code: "ACEITA_TROCA",
    title: "Aceita troca",
    body: "Seu usado pode entrar como parte do pagamento.",
    icon: Handshake,
  },
  {
    code: "FINANCIAMENTO",
    title: "Financiamento",
    body: "Ajudamos a financiar, sujeito à análise de crédito.",
    icon: Banknote,
  },
  {
    code: "GARANTIA",
    title: "Garantia",
    body: "Garantia oferecida pela loja. Consulte as condições.",
    icon: ShieldCheck,
  },
  {
    code: "LAUDO_CAUTELAR",
    title: "Laudo cautelar",
    body: "Carros com laudo cautelar.",
    icon: ClipboardCheck,
  },
  {
    code: "ENTREGA",
    title: "Entrega",
    body: "Combine a entrega do carro com a loja.",
    icon: Truck,
  },
  {
    code: "DOCUMENTACAO",
    title: "Documentação em dia",
    body: "A loja cuida da documentação da transferência.",
    icon: FileCheck,
  },
];

function warrantyTitle(months: number | null | undefined): string {
  if (months == null || months < 1) return "Garantia";
  return months === 1 ? "Garantia de 1 mês" : `Garantia de ${months} meses`;
}

/**
 * Diferenciais marcados pela loja, na ordem canônica, com o texto fixo de cada um.
 * Ignora códigos desconhecidos e repetidos.
 */
export function differentialItems(
  codes: readonly string[] | null | undefined,
  warrantyMonths: number | null | undefined,
): DifferentialItem[] {
  if (!codes || codes.length === 0) return [];
  const marked = new Set(codes);
  return DEFINITIONS.filter((d) => marked.has(d.code)).map((d) => ({
    ...d,
    title: d.code === "GARANTIA" ? warrantyTitle(warrantyMonths) : d.title,
  }));
}
