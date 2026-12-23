import { z } from "zod";

import { MAX_YEAR, MIN_YEAR, mileageText, moneyText, shortText } from "./limits";
import { phoneText } from "./phone";

export const cambioSellSchema = z.enum(["Manual", "Automático", "CVT", "Automatizado"], "Escolha o câmbio");
export const estadoSchema = z.enum(["excelente", "bom", "regular", "ruim"], "Escolha o estado geral");
export const simNaoSchema = z.enum(["sim", "nao"], "Informe se é único dono");
export const docSchema = z.enum(["sim", "parcial", "nao"], "Informe a situação da documentação");

export const sellFormSchema = z.object({
  // Passo 1 — sobre o veículo
  marca: shortText(80).min(1, "Informe a marca"),
  modelo: shortText().min(1, "Informe o modelo"),
  ano: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Ano inválido, ex: 2022")
    .refine((v) => Number(v) >= MIN_YEAR && Number(v) <= MAX_YEAR, "Ano inválido, ex: 2022"),
  // Passo 2 — versão e uso
  versao: shortText().min(1, "Informe a versão"),
  km: mileageText().min(1, "Informe a quilometragem"),
  cambio: cambioSellSchema,
  // Passo 3 — condições
  estado: estadoSchema,
  unicoDono: simNaoSchema,
  docOk: docSchema,
  precoDesejado: moneyText().optional(),
  // Passo 4 — contato
  nome: shortText().min(2, "Informe seu nome"),
  telefone: phoneText(),
  email: z.union([z.string().trim().email("E-mail inválido"), z.literal("")]).optional(),
  cidade: shortText().min(1, "Informe a cidade"),
  /** Honeypot — campo oculto que humano não preenche. */
  website: z.string().optional(),
});

export type SellFormValues = z.infer<typeof sellFormSchema>;

/** Campos validados em cada passo (para validação incremental com RHF). */
export const SELL_STEP_FIELDS: (keyof SellFormValues)[][] = [
  ["marca", "modelo", "ano"],
  ["versao", "km", "cambio"],
  ["estado", "unicoDono", "docOk", "precoDesejado"],
  ["nome", "telefone", "cidade", "email"],
];

/** Body do POST /showroom/{slug}/sell-offers. */
export interface SellOfferPayload {
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  brand: string;
  model: string;
  version?: string;
  modelYear?: number;
  mileage?: number;
  askingPrice?: number;
  notes?: string;
  website?: string;
}
