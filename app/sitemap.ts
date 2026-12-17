import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.example.com";
  const routes=["","/explore","/news","/articles","/profile","/pricing","/ai","/communities","/spaces","/studio","/analytics","/help","/developers","/terms","/privacy"];
  return routes.map(r=>({url:`${base}${r}`,lastModified:new Date(),changeFrequency:"daily" as const,priority:r===""?1:0.7}));
}
