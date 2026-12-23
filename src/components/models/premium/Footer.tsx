import Link from "next/link";

import { MessageCircle } from "lucide-react";

import { telHref, waHref } from "@/lib/format";
import { placeLabel, storefrontAddressText, storefrontPlace } from "@/lib/seo";
import { cn } from "@/lib/utils";

import { PremiumBrand } from "./Brand";
import { CONTAINER } from "./styles";

import type { ChromeProps } from "../types";

const TITLE = "m-0 text-[11px] tracking-[0.2em] text-(--premium-accent) uppercase";
const LINK = "text-(--premium-accent) transition-colors hover:text-foreground";

export function PremiumFooter({ storefront }: ChromeProps) {
  const address = storefrontAddressText(storefront);
  const place = placeLabel(storefrontPlace(storefront));
  const year = new Date().getFullYear();
  const { phone, whatsapp, instagramUrl, facebookUrl, businessHours } = storefront;
  const hasVisit = Boolean(address || businessHours);
  const hasContact = Boolean(phone || whatsapp);
  const hasSocial = Boolean(instagramUrl || facebookUrl);

  return (
    <footer id="contato" className="mt-20 border-t border-border">
      <div
        className={cn(
          CONTAINER,
          "grid grid-cols-1 gap-8 pt-14 pb-8 sm:grid-cols-2 lg:grid-cols-5",
        )}
      >
        <div className="flex flex-col gap-2">
          <PremiumBrand
            tradeName={storefront.tradeName}
            logoUrl={storefront.logoUrl}
            place={null}
            wrap
          />
          {place && <span className="text-sm text-muted-foreground">{place}</span>}
        </div>

        <div className="flex flex-col gap-2 text-[15px]">
          <p className={TITLE}>Navegue</p>
          <Link href="/estoque" className={LINK}>
            Estoque
          </Link>
          <Link href="/favoritos" className={LINK}>
            Favoritos
          </Link>
          <Link href="/onde-estamos" className={LINK}>
            Onde estamos
          </Link>
          <Link href="/vender" className={LINK}>
            Venda seu carro
          </Link>
        </div>

        {hasVisit && (
          <div className="flex flex-col gap-2 text-[15px]">
            <p className={TITLE}>Endereço</p>
            {address && (
              <Link href="/onde-estamos" className="transition-colors hover:text-(--premium-accent)">
                {address}
              </Link>
            )}
            {businessHours && <span className="text-muted-foreground">{businessHours}</span>}
          </div>
        )}

        {hasContact && (
          <div className="flex flex-col gap-2 text-[15px]">
            <p className={TITLE}>Contato</p>
            {phone && (
              <a href={telHref(phone)} className="num transition-colors hover:text-(--premium-accent)">
                {phone}
              </a>
            )}
            {whatsapp && (
              <a href={waHref(whatsapp)} target="_blank" rel="noreferrer" className={LINK}>
                WhatsApp
              </a>
            )}
          </div>
        )}

        {hasSocial && (
          <div className="flex flex-col gap-2 text-[15px]">
            <p className={TITLE}>Redes</p>
            {instagramUrl && (
              <a href={instagramUrl} target="_blank" rel="noreferrer" className={LINK}>
                Instagram
              </a>
            )}
            {facebookUrl && (
              <a href={facebookUrl} target="_blank" rel="noreferrer" className={LINK}>
                Facebook
              </a>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-border">
        <div
          className={cn(
            CONTAINER,
            "num flex flex-col gap-1 pt-5 pb-8 text-[13px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <span>
            © {year} {storefront.tradeName}. Preços e condições sujeitos a alteração.
          </span>
          {storefront.planWatermark && (
            <span>
              Criado pela{" "}
              <a
                href="https://revintz.com.br"
                target="_blank"
                rel="noreferrer"
                className="font-medium transition-colors hover:text-foreground"
              >
                Revintz
              </a>
            </span>
          )}
        </div>
      </div>

      {whatsapp && (
        <a
          href={waHref(whatsapp)}
          target="_blank"
          rel="noreferrer"
          aria-label="Falar no WhatsApp"
          className="fixed right-4 bottom-4 z-30 flex size-14 items-center justify-center rounded-full bg-[#1fa855] text-white shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
        >
          <MessageCircle className="size-6" />
        </a>
      )}
    </footer>
  );
}
