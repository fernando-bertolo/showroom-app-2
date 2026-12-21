import { cn } from "@/lib/utils";

import type { ChromeProps } from "../types";

/** Logo da loja ou, sem logo, a inicial num quadrado da cor de destaque + o nome. */
export function ClaroLogo({ storefront, inverted = false }: ChromeProps & { inverted?: boolean }) {
  if (storefront.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={storefront.logoUrl}
        alt={storefront.tradeName}
        className="h-10 w-auto max-w-48 object-contain"
      />
    );
  }
  const initial = storefront.tradeName.trim().charAt(0).toUpperCase();
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {initial && (
        <span
          aria-hidden
          className="flex size-[34px] shrink-0 items-center justify-center rounded-lg bg-primary font-extrabold text-primary-foreground"
        >
          {initial}
        </span>
      )}
      <span
        className={cn(
          "truncate font-display text-xl font-extrabold",
          inverted ? "text-white" : "text-foreground",
        )}
      >
        {storefront.tradeName}
      </span>
    </span>
  );
}
