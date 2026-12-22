import { z } from "zod";

import { messageText, shortText } from "./limits";
import { phoneText } from "./phone";

/**
 * Form de lead (POST /showroom/{slug}/leads). A API exige name e
 * (phone OU email); aqui pedimos telefone sempre para garantir retorno.
 * `website` é honeypot — campo oculto que humano não preenche.
 */
export const leadFormSchema = z.object({
  name: shortText().min(2, "Informe seu nome"),
  phone: phoneText(),
  email: z
    .union([z.string().trim().email("E-mail inválido"), z.literal("")])
    .optional(),
  message: messageText().min(1, "Escreva uma mensagem"),
  website: z.string().optional(),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;

export type LeadSource = "VEHICLE_DETAIL" | "CONTACT";

export interface LeadPayload {
  name: string;
  phone?: string;
  email?: string;
  message?: string;
  vehiclePublicId?: string;
  source: LeadSource;
  website?: string;
}
