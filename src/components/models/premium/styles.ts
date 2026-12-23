/** Classes do modelo Premium (botões retos, caixa alta espaçada, dourado = `--primary`). */

const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-6 text-sm font-semibold tracking-[0.1em] uppercase transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer";

/** Botão cheio na cor de destaque. */
export const BUTTON_SOLID = `${BUTTON_BASE} bg-primary text-primary-foreground hover:bg-primary/90`;

/** Botão com contorno na cor de destaque. */
export const BUTTON_GOLD_OUTLINE = `${BUTTON_BASE} border border-(--premium-accent) text-(--premium-accent) hover:bg-(--premium-accent)/10`;

/** Botão com contorno claro (sobre foto). */
export const BUTTON_LIGHT_OUTLINE = `${BUTTON_BASE} border border-foreground text-foreground hover:bg-foreground/10`;

/** Rótulo dourado em caixa alta acima dos títulos. */
export const EYEBROW = "text-xs tracking-[0.3em] text-(--premium-accent) uppercase";

/** Largura e respiro do conteúdo: alinhado às páginas compartilhadas (max-w-7xl). */
export const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
