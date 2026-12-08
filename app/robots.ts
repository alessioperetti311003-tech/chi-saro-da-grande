// Istruzioni per i motori di ricerca. Finché SITO_PUBBLICO non vale 1, il sito resta fuori da tutto.
import type { MetadataRoute } from "next";
import { indirizzoSito, sitoPubblico } from "@/lib/servizi";


export default function robots(): MetadataRoute.Robots {
  if (!sitoPubblico()) return { rules: { userAgent: "*", disallow: "/" } };
  const sito = indirizzoSito();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Pagine personali o di servizio: niente da cercare lì.
      disallow: ["/api/", "/profilo", "/account", "/accedi", "/consulenza"],
    },
    sitemap: `${sito}/sitemap.xml`,
    host: sito,
  };
}
