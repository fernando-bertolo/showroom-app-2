import Link from "next/link";

import { telHref, waHref } from "@/lib/format";
import { storefrontAddressText } from "@/lib/seo";

import { StoreName } from "./brand";

import type { ChromeProps } from "../types";

const LINK = "transition-colors hover:text-white";
const HEADING = "font-display mb-3 text-sm font-extrabold tracking-wide text-white uppercase";

/** Rodapé preto do Impacto. Contatos só os que a loja preencheu. */
export function FooterImpacto({ storefront }: ChromeProps) {
  const address = storefrontAddressText(storefront);
  const year = new Date().getFullYear();
  const { phone, whatsapp, instagramUrl, facebookUrl } = storefront;
  const hasContact = Boolean(phone || whatsapp || instagramUrl || facebookUrl || address);

  return (
    <footer id="contato" className="mt-16 bg-foreground text-[15px] text-background/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            {storefront.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={storefront.logoUrl}
                alt={storefront.tradeName}
                className="h-10 w-auto max-w-48 object-contain"
              />
            ) : (
              <StoreName
                tradeName={storefront.tradeName}
                className="text-2xl text-white"
                accentClassName="text-[color-mix(in_oklch,var(--primary),white_30%)]"
              />
            )}
            <p className="mt-3 max-w-xs leading-relaxed">Confira o estoque e fale direto com a loja.</p>
            {storefront.businessHours && (
              <p className="mt-3 max-w-xs text-sm leading-relaxed">{storefront.businessHours}</p>
            )}
          </div>

          <div>
            <h2 className={HEADING}>Navegue</h2>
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
          </div>

          {hasContact && (
            <div>
              <h2 className={HEADING}>Contato</h2>
              <ul className="space-y-2">
                {phone && (
                  <li>
                    <a href={telHref(phone)} className={`num ${LINK}`}>
                      {phone}
                    </a>
                  </li>
                )}
                {whatsapp && (
                  <li>
                    <a href={waHref(whatsapp)} target="_blank" rel="noreferrer" className={LINK}>
                      WhatsApp
                    </a>
                  </li>
                )}
                {instagramUrl && (
                  <li>
                    <a href={instagramUrl} target="_blank" rel="noreferrer" className={LINK}>
                      Instagram
                    </a>
                  </li>
                )}
                {facebookUrl && (
                  <li>
                    <a href={facebookUrl} target="_blank" rel="noreferrer" className={LINK}>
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

        <div className="num mt-10 flex flex-col gap-1 border-t border-white/15 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {storefront.tradeName}. Todos os direitos reservados.
          </span>
          {storefront.planWatermark && (
            <span>
              Criado pela{" "}
              <a
                href="https://revintz.com.br"
                target="_blank"
                rel="noreferrer"
                className="font-medium transition-colors hover:text-white"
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
