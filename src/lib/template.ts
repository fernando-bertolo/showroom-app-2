import type { ShowroomTemplate } from "@/types/vehicle";

/** Cabeçalho interno: o middleware copia o `?modelo=` válido para cá. */
export const PREVIEW_TEMPLATE_HEADER = "x-preview-template";

const TEMPLATES: readonly ShowroomTemplate[] = ["PADRAO", "NOITE", "GALERIA", "LOJA"];

/** Aceita caixa mista; qualquer valor desconhecido vira null. */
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

/** Só o Noite é escuro; os demais são claros. */
export function isDarkTemplate(template: ShowroomTemplate): boolean {
  return template === "NOITE";
}
