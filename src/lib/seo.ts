/**
 * SEO local da vitrine: cidade a partir do cadastro da loja e dados
 * estruturados (schema.org) da loja e dos veículos. Funções puras, sem
 * acesso a request/API.
 */

import { digitsOnly, titleCase } from "@/lib/format";
import { colorLabel, fuelLabel, transmissionLabel } from "@/lib/labels";

import type { Storefront, VehicleDetail } from "@/types/vehicle";

const UFS = new Set([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
]);

export interface AddressPlace {
  /** Parte do endereço antes da cidade (rua, número, bairro); "" se não houver. */
  street: string;
  city: string;
  uf: string;
  postalCode: string | null;
}

/**
 * Cidade e UF do endereço digitado pela loja (texto livre). Segue o formato
 * sugerido no painel ("Av. Principal, 1000 - Centro, São Paulo - SP"), e
 * também "Cidade/SP", "Cidade, SP", "Cidade-SP" e CEP no fim. A UF precisa
 * estar em maiúsculas e ser válida; sem isso devolve null (melhor sem cidade
 * do que com a cidade errada).
 */
export function parseAddressPlace(address: string | null | undefined): AddressPlace | null {
  if (!address) return null;
  let text = address.replace(/\s+/g, " ").trim().replace(/[.;]+$/, "").trim();

  let postalCode: string | null = null;
  const cep = text.match(/[\s,\-–]*(?:CEP:?\s*)?(\d{5})-?(\d{3})$/i);
  if (cep && cep.index !== undefined) {
    postalCode = `${cep[1]}-${cep[2]}`;
    text = text.slice(0, cep.index).trim();
  }

  const tail = text.match(/^(.*?)(?:\s*[-–]\s*|\s*[,/]\s*)([A-Z]{2})$/);
  if (!tail || !UFS.has(tail[2])) return null;

  // Cidade = último trecho antes da UF; hífen sem espaços faz parte do nome (Embu-Guaçu).
  const segments = tail[1].split(/\s+[-–]\s+|\s*[,/]\s*/);
  const rawCity = segments.pop()?.trim() ?? "";
  if (!/^\p{L}[\p{L}'’.\- ]{1,59}$/u.test(rawCity)) return null;

  // Digitada toda em maiúsculas: "SÃO JOSÉ DOS CAMPOS" → "São José dos Campos".
  const city =
    rawCity === rawCity.toLocaleUpperCase("pt-BR")
      ? titleCase(rawCity).replace(/ (D[aeo]s?|E) /g, (m) => m.toLocaleLowerCase("pt-BR"))
      : rawCity;
  const street = tail[1]
    .slice(0, tail[1].lastIndexOf(rawCity))
    .replace(/[\s,\-–/]+$/, "")
    .trim();
  return { street, city, uf: tail[2], postalCode };
}

/**
 * Cidade, UF e CEP da loja: do cadastro (API) quando houver; senão, extraídos
 * do texto livre da vitrine (API antiga ou loja sem endereço cadastrado). A rua
 * só sai do texto livre: a API não expõe rua/número do cadastro (a loja pode
 * funcionar num endereço residencial e escolhe o que mostrar).
 */
export function storefrontPlace(storefront: Storefront | null | undefined): AddressPlace | null {
  if (!storefront) return null;
  const city = storefront.city?.trim();
  const uf = storefront.state?.trim().toUpperCase();
  if (city && uf && UFS.has(uf)) {
    return {
      street: parseAddressPlace(storefront.address)?.street ?? "",
      city,
      uf,
      postalCode: storefront.zipcode ?? null,
    };
  }
  return parseAddressPlace(storefront.address);
}

/**
 * Endereço para exibir e para o mapa: o texto livre da vitrine, se o lojista
 * preencheu; senão só a cidade do cadastro ("São Paulo - SP").
 */
export function storefrontAddressText(storefront: Storefront | null | undefined): string | null {
  const typed = storefront?.address?.trim();
  if (typed) return typed;
  const place = storefrontPlace(storefront);
  if (!place) return null;
  return [place.street, placeLabel(place)].filter(Boolean).join(", ");
}

/** "Piracicaba - SP" ou null. */
export function placeLabel(place: AddressPlace | null): string | null {
  return place ? `${place.city} - ${place.uf}` : null;
}

/** Telefone em formato internacional (+55...) para o schema.org. */
function toE164(value: string | null): string | null {
  if (!value) return null;
  const digits = digitsOnly(value);
  if (digits.length < 10) return null;
  return `+${digits.length <= 11 ? `55${digits}` : digits}`;
}

/** Identificador da loja nos dados estruturados (o veículo aponta para ele). */
export function dealerId(origin: string): string {
  return `${origin}/#loja`;
}

/** Revenda (AutoDealer): nome, endereço, telefone, redes. */
export function dealerJsonLd(storefront: Storefront, origin: string): Record<string, unknown> {
  const place = storefrontPlace(storefront);
  const address = place
    ? {
        "@type": "PostalAddress",
        ...(place.street ? { streetAddress: place.street } : {}),
        addressLocality: place.city,
        addressRegion: place.uf,
        ...(place.postalCode ? { postalCode: place.postalCode } : {}),
        addressCountry: "BR",
      }
    : storefront.address
      ? { "@type": "PostalAddress", streetAddress: storefront.address, addressCountry: "BR" }
      : undefined;
  const telephone = toE164(storefront.phone) ?? toE164(storefront.whatsapp);
  const sameAs = [storefront.instagramUrl, storefront.facebookUrl].filter(
    (url): url is string => Boolean(url && /^https?:\/\//i.test(url)),
  );

  return compact({
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": dealerId(origin),
    name: storefront.tradeName,
    url: `${origin}/`,
    logo: storefront.logoUrl,
    image: storefront.bannerUrl ?? storefront.logoUrl,
    telephone,
    address,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  });
}

/** Veículo à venda (Car + Offer). */
export function vehicleJsonLd(
  vehicle: VehicleDetail,
  url: string,
  origin: string,
  description: string,
): Record<string, unknown> {
  const offers =
    vehicle.salePrice > 0
      ? {
          "@type": "Offer",
          price: vehicle.salePrice,
          priceCurrency: "BRL",
          availability: "https://schema.org/InStock",
          url,
          seller: { "@id": dealerId(origin) },
        }
      : undefined;

  return compact({
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${vehicle.name} ${vehicle.manufacturerYear}/${vehicle.modelYear}`,
    url,
    image: vehicle.images.length > 0 ? vehicle.images.slice(0, 10) : undefined,
    description: vehicle.adDescription?.trim() || description,
    brand: { "@type": "Brand", name: vehicle.brandName },
    model: vehicle.modelName,
    vehicleConfiguration: vehicle.versionName,
    productionDate: String(vehicle.manufacturerYear),
    vehicleModelDate: String(vehicle.modelYear),
    mileageFromOdometer: { "@type": "QuantitativeValue", value: vehicle.mileage, unitCode: "KMT" },
    fuelType: vehicle.fuelType ? fuelLabel(vehicle.fuelType) : undefined,
    color: vehicle.color ? colorLabel(vehicle.color) : undefined,
    vehicleTransmission: vehicle.transmission ? transmissionLabel(vehicle.transmission) : undefined,
    vehicleEngine: vehicle.engine ? { "@type": "EngineSpecification", name: vehicle.engine } : undefined,
    itemCondition: vehicle.mileage > 0 ? "https://schema.org/UsedCondition" : undefined,
    offers,
  });
}

/** Remove chaves vazias (null, undefined, ""), que o validador do Google acusa. */
function compact(value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  );
}
