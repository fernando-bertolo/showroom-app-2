import { IconBadge } from "@/design-system/patterns/IconBadge";
import { cn } from "@/lib/utils";

import type { DifferentialItem } from "@/lib/differentials";

interface DifferentialsProps {
  items: DifferentialItem[];
  variant: "cards" | "line" | "badges" | "text";
  className?: string;
}

/** Diferenciais da loja em quatro formatos. Sem itens, não renderiza nada. */
export function Differentials({ items, variant, className }: DifferentialsProps) {
  if (items.length === 0) return null;

  if (variant === "cards") {
    return (
      <div className={cn("grid grid-cols-1 gap-5 sm:grid-cols-2", className)}>
        {items.map((item) => (
          <div key={item.code} className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <IconBadge variant="primary" size="md">
              <item.icon />
            </IconBadge>
            <h3 className="mt-4 font-semibold tracking-tight">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "line") {
    return (
      <ul className={cn("flex flex-wrap items-center gap-x-6 gap-y-2 text-sm", className)}>
        {items.map((item) => (
          <li key={item.code} className="inline-flex items-center gap-2">
            <item.icon className="size-4 text-primary" aria-hidden />
            <span className="font-medium">{item.title}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (variant === "badges") {
    return (
      <ul className={cn("flex flex-wrap gap-2", className)}>
        {items.map((item) => (
          <li
            key={item.code}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium"
          >
            <item.icon className="size-3.5 text-primary" aria-hidden />
            {item.title}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={cn("space-y-2 text-sm text-muted-foreground", className)}>
      {items.map((item) => (
        <li key={item.code}>
          <span className="font-medium text-foreground">{item.title}.</span> {item.body}
        </li>
      ))}
    </ul>
  );
}
