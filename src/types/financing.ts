import { z } from "zod";

import { MAX_INSTALLMENTS, moneyText, shortText } from "./limits";
import { birthDateText, cpfText } from "./person";
import { phoneText } from "./phone";

const opt = () => z.string().trim().optional();

/** Sem preço do veículo não há o que comparar. */
function isDownPaymentBelowPrice(entrada: string, veiculoValor?: string): boolean {
  const price = Number(veiculoValor);
  return !price || Number(entrada.replace(/\D/g, "")) < price;
}

const financingFields = z.object({
  // Passo 1 — veículo de interesse (selecionado do estoque) + simulação
  veiculoPublicId: z.string().trim().min(1, "Selecione o veículo de interesse"),
  veiculoNome: opt(),
  veiculoValor: opt(),
  entrada: moneyText().min(1, "Informe o valor de entrada"),
  parcelas: z
    .string()
    .trim()
    .min(1, "Informe o nº de parcelas")
    .regex(/^\d{1,3}$/, "Nº de parcelas inválido")
    .refine(
      (v) => Number(v) >= 1 && Number(v) <= MAX_INSTALLMENTS,
      `Informe de 1 a ${MAX_INSTALLMENTS} parcelas`,
    ),

  // Passo 2 — Dados Pessoais
  nome: shortText().min(2, "Informe seu nome completo"),
  cpf: cpfText(),
  rgNumero: opt(),
  rgOrgao: opt(),
  rgUf: opt(),
  rgDataEmissao: opt(),
  nascimento: birthDateText(),
  nacionalidade: opt(),
  naturalidadeCidade: opt(),
  naturalidadeUf: opt(),
  sexo: opt(),
  nomePai: opt(),
  nomeMae: opt(),
  estadoCivil: opt(),
  endCorrespondencia: opt(),
  tipoPessoa: opt(),
  grauInstrucao: opt(),
  numDependentes: opt(),
  email: z.union([z.string().trim().email("E-mail inválido"), z.literal("")]).optional(),
  endereco: opt(),
  enderecoNumero: opt(),
  complemento: opt(),
  bairro: opt(),
  cidade: opt(),
  cep: opt(),
  estado: opt(),
  tempoResidencia: opt(),
  tipoResidencia: opt(),
  telefoneResidencial: opt(),
  tipoTelefone: opt(),
  celular: phoneText("Informe seu celular (WhatsApp)"),
  telefoneRecado: opt(),

  // Passo 3 — Dados Profissionais
  empresa: opt(),
  cnpjEmpresaPropria: opt(),
  dataAdmissao: opt(),
  rendaMensal: moneyText().min(1, "Informe sua renda mensal"),
  cargoFuncao: shortText().optional(),
  endComercial: opt(),
  bairroComercial: opt(),
  cidadeComercial: opt(),
  cepComercial: opt(),
  ufComercial: opt(),
  telefoneComercial: opt(),

  // Passo 4 — Dados do Cônjuge (todos opcionais)
  conjugeNome: opt(),
  conjugeCpf: opt(),
  conjugeRg: opt(),
  conjugeNascimento: opt(),
  conjugeEmpresa: opt(),
  conjugeTelefone: opt(),
  conjugeOcupacao: opt(),
  conjugeRenda: opt(),

  observacoes: opt(),
  /** Honeypot — campo oculto que humano não preenche. */
  website: z.string().optional(),
});

export const financingFormSchema = financingFields.refine(
  (v) => isDownPaymentBelowPrice(v.entrada, v.veiculoValor),
  {
    path: ["entrada"],
    message: "A entrada precisa ser menor que o valor do veículo",
    // Sem isto o zod só compara com a ficha inteira válida, e o aviso não sairia no passo 1.
    when: ({ value }) =>
      financingFields.pick({ entrada: true, veiculoValor: true }).safeParse(value).success,
  },
);

export type FinancingFormValues = z.infer<typeof financingFormSchema>;

/** Campos validados em cada passo (para validação incremental com RHF). */
export const FINANCING_STEP_FIELDS: (keyof FinancingFormValues)[][] = [
  ["veiculoPublicId", "entrada", "parcelas"],
  ["nome", "cpf", "nascimento", "celular", "email"],
  ["rendaMensal", "cargoFuncao"],
  [],
];

/** Body do POST /showroom/{slug}/financing-requests. */
export interface FinancingRequestPayload {
  customerName: string;
  customerCpf?: string;
  customerPhone?: string;
  customerEmail?: string;
  birthDate?: string;
  occupation?: string;
  monthlyIncome?: number;
  vehiclePublicId?: string;
  vehicleName?: string;
  vehiclePrice?: number;
  downPayment?: number;
  installments?: number;
  notes?: string;
  details?: Record<string, Record<string, string>>;
  website?: string;
}
