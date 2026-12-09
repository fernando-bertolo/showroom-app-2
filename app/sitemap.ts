import { getSlug, getVehicles } from "@/lib/api";
import { getSiteOrigin } from "@/lib/site";

import type { MetadataRoute } from "next";

/** Tamanho máximo de página da API pública. */
const PAGE_SIZE = 60;
/** Teto de segurança: 50 páginas = 3.000 veículos. */
const MAX_PAGES = 50;

/** Sitemap por loja, com o endereço canônico e o estoque inteiro (não só os 60 primeiros). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [base, slug] = await Promise.all([getSiteOrigin(), getSlug()]);

  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/estoque`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/vender`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/onde-estamos`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/financiamento`, changeFrequency: "monthly", priority: 0.4 },
  ];

  for (let page = 0; page < MAX_PAGES; page++) {
    const list = await getVehicles(slug, { size: PAGE_SIZE, page });
    if (!list) break;
    for (const vehicle of list.content) {
      entries.push({
        url: `${base}/veiculo/${encodeURIComponent(vehicle.publicId)}`,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
    if (list.metadata.last || list.content.length === 0) break;
  }

  return entries;
}
