import type { ShowroomTemplate } from "@/types/vehicle";

/** Cabeçalho interno: o middleware copia o `?modelo=` válido para cá. */
export const PREVIEW_TEMPLATE_HEADER = "x-preview-template";

export const TEMPLATES: readonly ShowroomTemplate[] = [
  "PADRAO",
  "MODERNO",
  "PREMIUM",
  "CLARO",
  "IMPACTO",
];

/** Aceita caixa mista; qualquer valor desconhecido (inclusive modelos que saíram) vira null. */
export function parseTemplateParam(value: string | null | undefined): ShowroomTemplate | null {
  if (!value) return null;
  const upper = value.trim().toUpperCase();
  return TEMPLATES.find((t) => t === upper) ?? null;
}

/** Preview válido vence; senão o salvo válido; senão PADRAO. */
export function resolveTemplate(
  saved: string | null | undefined,
  preview: string | null | undefined,
): ShowroomTemplate {
  return parseTemplateParam(preview) ?? parseTemplateParam(saved) ?? "PADRAO";
}

/** Só o Premium é escuro no site todo; os demais são claros. */
export function isDarkTemplate(template: ShowroomTemplate): boolean {
  return template === "PREMIUM";
}

/**
 * Valor do `data-modelo` no <html>: liga o tema do modelo (cores, fontes e
 * cantos em `foundations/models/*.css`). O Padrão não tem tema próprio.
 */
export function templateThemeAttr(template: ShowroomTemplate): string | undefined {
  return template === "PADRAO" ? undefined : template.toLowerCase();
}
