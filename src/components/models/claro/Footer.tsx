import Link from "next/link";

import { telHref, waHref } from "@/lib/format";
import { storefrontAddressText } from "@/lib/seo";

import { ClaroLogo } from "./Logo";

import type { ChromeProps } from "../types";

const LINK = "transition-colors hover:text-white";
const TITLE = "font-bold text-white";

export function ClaroFooter({ storefront }: ChromeProps) {
  const address = storefrontAddressText(storefront);
  const year = new Date().getFullYear();
  const { phone, whatsapp, instagramUrl, facebookUrl, businessHours } = storefront;
  const hasContact = Boolean(phone || whatsapp || instagramUrl || facebookUrl);

  return (
    <footer
      id="contato"
      className="mt-16 bg-[var(--claro-footer)] font-display text-[15px] text-[var(--claro-footer-foreground)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2">
            <ClaroLogo storefront={storefront} inverted />
            <p className="mt-1 max-w-xs leading-relaxed">Confira o estoque e fale direto com a loja.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={TITLE}>Navegue</span>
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

          {(address || businessHours) && (
            <div className="flex flex-col gap-1.5">
              <span className={TITLE}>Endereço</span>
              {address && (
                <Link href="/onde-estamos" className={LINK}>
                  {address}
                </Link>
              )}
              {businessHours && <span className="whitespace-pre-line">{businessHours}</span>}
            </div>
          )}

          {hasContact && (
            <div className="flex flex-col gap-1.5">
              <span className={TITLE}>Fale com a gente</span>
              {phone && (
                <a href={telHref(phone)} className={`num ${LINK}`}>
                  {phone}
                </a>
              )}
              {whatsapp && (
                <a href={waHref(whatsapp)} target="_blank" rel="noreferrer" className={LINK}>
                  WhatsApp
                </a>
              )}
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

        <div className="num mt-10 flex flex-col gap-1 border-t border-white/10 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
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
                className="font-semibold text-white"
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
