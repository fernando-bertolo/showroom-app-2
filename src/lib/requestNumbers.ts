/** Número vindo do corpo do pedido em que zero é resposta: entrada, renda, km. */
export function nonNegativeNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

/** Número em que zero não diz nada: preço, ano, parcelas. */
export function positiveNumber(value: unknown): number | undefined {
  return nonNegativeNumber(value) || undefined;
}
