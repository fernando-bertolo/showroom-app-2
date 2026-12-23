import Link from "next/link";

import { telHref, waHref } from "@/lib/format";
import { storefrontAddressText } from "@/lib/seo";

import { BrandMark } from "./BrandMark";

import type { ChromeProps } from "../types";

const LINK = "transition-colors hover:text-white";

export function FooterModerno({ storefront }: ChromeProps) {
  const address = storefrontAddressText(storefront);
  const year = new Date().getFullYear();
  const hasContact = Boolean(
    storefront.phone ||
      storefront.whatsapp ||
      storefront.instagramUrl ||
      storefront.facebookUrl ||
      address,
  );

  return (
    <footer className="bg-[var(--moderno-night)] text-sm text-[var(--moderno-night-muted)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.4fr]">
          <div className="flex flex-col gap-3">
            <Link href="/" className="flex min-w-0 items-center self-start text-white">
              <BrandMark tradeName={storefront.tradeName} logoUrl={storefront.logoUrl} />
            </Link>
            {storefront.businessHours && (
              <p className="max-w-xs leading-relaxed">{storefront.businessHours}</p>
            )}
          </div>

          <nav aria-label="Rodapé">
            <h2 className="mb-3 text-[15px] font-semibold text-white">Navegue</h2>
            <ul className="space-y-2">
              <li>
                <Link href="/estoque" className={LINK}>
                  Estoque
                </Link>
              </li>
              <li>
                <Link href="/favoritos" className={LINK}>
                  Favoritos
                </Link>
              </li>
              <li>
                <Link href="/onde-estamos" className={LINK}>
                  Onde estamos
                </Link>
              </li>
              <li>
                <Link href="/vender" className={LINK}>
                  Venda seu carro
                </Link>
              </li>
            </ul>
          </nav>

          {hasContact && (
            <div>
              <h2 className="mb-3 text-[15px] font-semibold text-white">Contato</h2>
              <ul className="space-y-2">
                {storefront.phone && (
                  <li>
                    <a href={telHref(storefront.phone)} className={`num ${LINK}`}>
                      {storefront.phone}
                    </a>
                  </li>
                )}
                {storefront.whatsapp && (
                  <li>
                    <a href={waHref(storefront.whatsapp)} target="_blank" rel="noreferrer" className={LINK}>
                      WhatsApp
                    </a>
                  </li>
                )}
                {storefront.instagramUrl && (
                  <li>
                    <a href={storefront.instagramUrl} target="_blank" rel="noreferrer" className={LINK}>
                      Instagram
                    </a>
                  </li>
                )}
                {storefront.facebookUrl && (
                  <li>
                    <a href={storefront.facebookUrl} target="_blank" rel="noreferrer" className={LINK}>
                      Facebook
                    </a>
                  </li>
                )}
                {address && (
                  <li>
                    <Link href="/onde-estamos" className={LINK}>
                      {address}
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="num mt-10 flex flex-col gap-2 border-t border-[var(--moderno-night-line)] pt-6 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <span>
            © {year} {storefront.tradeName}
          </span>
          <span>Preços e condições sujeitos a alteração sem aviso.</span>
          {storefront.planWatermark && (
            <span>
              Criado pela{" "}
              <a
                href="https://revintz.com.br"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-white/90 transition-colors hover:text-white"
              >
                Revintz
              </a>
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
