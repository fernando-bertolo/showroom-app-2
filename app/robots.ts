import { getSiteOrigin } from "@/lib/site";

import type { MetadataRoute } from "next";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getSiteOrigin();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Rotas internas de envio de formulário.
      disallow: "/api/",
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
