import type { MetadataRoute } from "next";

// Piloto da pesquisa: pede aos buscadores que não indexem o site.
// Para publicar de vez, troque por `allow: "/"` (e remova `robots` do layout).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
