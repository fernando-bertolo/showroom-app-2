import { z } from "zod";

const MIN_AGE = 18;

/** Confere os dois dígitos verificadores; "111.111.111-11" passa na conta, mas não existe. */
function isCpf(value: string): boolean {
  if (!/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(value)) return false;
  const digits = [...value.replace(/\D/g, "")].map(Number);
  if (digits.every((d) => d === digits[0])) return false;
  const checkDigit = (length: number) => {
    const sum = digits.slice(0, length).reduce((acc, d, i) => acc + d * (length + 1 - i), 0);
    return ((sum * 10) % 11) % 10;
  };
  return checkDigit(9) === digits[9] && checkDigit(10) === digits[10];
}

export const cpfText = () =>
  z
    .string()
    .trim()
    .min(1, "Informe seu CPF")
    .refine((v) => v === "" || isCpf(v), "CPF inválido, confira os números");

/** Data de hoje no fuso do cliente, em AAAA-MM-DD, com o ano recuado em `yearsAgo`. */
function today(yearsAgo = 0): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear() - yearsAgo}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Existe no calendário (30 de fevereiro não), a partir de 1900 e até hoje. */
function isPastDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "1900-01-01" || value > today()) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Nascimento de quem pede o financiamento: maior de idade. */
export const birthDateText = () =>
  z
    .string()
    .trim()
    .refine(isPastDate, "Data inválida")
    .refine((v) => !isPastDate(v) || v <= today(MIN_AGE), `É preciso ter ${MIN_AGE} anos ou mais`);
