import { IconBadge } from "@/design-system/patterns/IconBadge";
import { Card } from "@/design-system/primitives/card";
import { differentialItems } from "@/lib/differentials";

interface StoreGuaranteesProps {
  differentials: readonly string[] | null | undefined;
  warrantyMonths: number | null | undefined;
}

/** Diferenciais que a loja marcou, em formato compacto na ficha. Sem nenhum, não renderiza. */
export function StoreGuarantees({ differentials, warrantyMonths }: StoreGuaranteesProps) {
  const items = differentialItems(differentials, warrantyMonths);
  if (items.length === 0) return null;

  return (
    <Card className="gap-3 p-5">
      {items.map((item) => (
        <div key={item.code} className="flex items-center gap-3 text-sm">
          <IconBadge variant="primary" size="sm">
            <item.icon />
          </IconBadge>
          <div>
            <p className="font-medium">{item.title}</p>
            <p className="text-xs text-muted-foreground">{item.body}</p>
          </div>
        </div>
      ))}
    </Card>
  );
}
