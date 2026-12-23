import { z } from "zod";

const INVALID_PHONE = "Telefone inválido, ex: (11) 99999-9999";

/** DDD + número: os 11 dígitos do celular (com o 9) ou os 10 do fixo. */
const NATIONAL = /^([1-9]{2})(9\d{4}|[2-9]\d{3})(\d{4})$/;

/**
 * "(11) 98888-7777" a partir do que o cliente digitou, com ou sem o +55; null se não
 * for um telefone do Brasil. Só tira o 55 quando sobra um número completo: 55 também é DDD.
 */
function normalizePhone(value: string): string | null {
  if (!/^[+\d\s().-]+$/.test(value)) return null;
  const digits = value.replace(/\D/g, "");
  const match = NATIONAL.exec(digits.replace(/^55(?=\d{10,11}$)/, ""));
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : null;
}

/** Telefone obrigatório dos pedidos; sai sempre no mesmo formato para a loja. */
export const phoneText = (required = "Informe seu telefone") =>
  z
    .string()
    .trim()
    .min(1, required)
    .refine((v) => v === "" || normalizePhone(v) !== null, INVALID_PHONE)
    .transform((v) => normalizePhone(v) ?? v);
