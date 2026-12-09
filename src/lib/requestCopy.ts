/** Textos das telas de financiamento e venda. Sem prazo nem condição prometidos. */
export const NEXT_STEP_LABEL = "Próximo passo";
export const NEXT_STEP_VALUE = "A loja entra em contato com você";

export const FINANCING_INTRO =
  "Preencha a ficha abaixo e nossa equipe analisa a sua simulação. Sujeito à análise de crédito.";

export function financingSuccess(veiculoNome?: string | null): string {
  return `Um consultor vai analisar sua simulação${veiculoNome ? ` para o ${veiculoNome}` : ""} e entrar em contato para apresentar as condições de financiamento.`;
}

export const SELL_INTRO = "Conte sobre o seu carro e a loja responde com uma proposta.";

export function sellSuccess(marca: string, modelo: string, ano: string | number): string {
  return `Um consultor da nossa equipe de compra vai analisar seu ${marca} ${modelo} ${ano} e entrar em contato com uma proposta inicial.`;
}
