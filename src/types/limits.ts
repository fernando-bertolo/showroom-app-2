import { z } from "zod";

/**
 * Limites da API para os pedidos do site. O formulário recusa no próprio campo o
 * que a API recusaria: lá o cliente só veria um erro genérico no fim.
 */
export const MAX_INSTALLMENTS = 120;
export const MIN_YEAR = 1900;
export const MAX_YEAR = 2100;
/** Nome do veículo no pedido de financiamento (cortado ao enviar). */
export const MAX_VEHICLE_NAME = 160;
const MAX_MESSAGE = 2000;
const MAX_MONEY = 9_999_999_999;
const MAX_MILEAGE = 2_147_483_647;

const toNumber = (value: string) => Number(value.replace(/\D/g, ""));

/** Texto curto; 120 é o limite da maioria das colunas. */
export const shortText = (max = 120) => z.string().trim().max(max, `Use até ${max} caracteres`);

export const messageText = () => z.string().trim().max(MAX_MESSAGE, "Use até 2.000 caracteres");

export const moneyText = () =>
  z.string().trim().refine((v) => toNumber(v) <= MAX_MONEY, "Valor alto demais");

export const mileageText = () =>
  z.string().trim().refine((v) => toNumber(v) <= MAX_MILEAGE, "Quilometragem alta demais");
