// Mappa del sito per Google e Bing: home, questionario, catalogo, le 305 schede e le pagine informative.
// Si genera alla build: dopo aver cambiato SITO_PUBBLICO su Vercel serve un Redeploy.
import type { MetadataRoute } from "next";
import { CARRIERE, schedaDaSlug } from "@/lib/carriere";
import { indirizzoSito, sitoPubblico } from "@/lib/servizi";


export default function sitemap(): MetadataRoute.Sitemap {
  if (!sitoPubblico()) return [];
  const sito = indirizzoSito();
  const oggi = new Date();
  const fisse: MetadataRoute.Sitemap = [
    { url: `${sito}/`, lastModified: oggi, changeFrequency: "weekly", priority: 1 },
    { url: `${sito}/questionario`, lastModified: oggi, changeFrequency: "monthly", priority: 0.9 },
    { url: `${sito}/carriere`, lastModified: oggi, changeFrequency: "weekly", priority: 0.9 },
    { url: `${sito}/contribuisci`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${sito}/trasparenza`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${sito}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${sito}/termini`, changeFrequency: "yearly", priority: 0.2 },
  ];
  const schede: MetadataRoute.Sitemap = CARRIERE.map((c) => {
    const s = c.scheda ? schedaDaSlug(c.slug) : null;
    return {
      url: `${sito}/carriere/${c.slug}`,
      lastModified: s?.verificatoIl ? new Date(s.verificatoIl) : undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    };
  });
  return [...fisse, ...schede];
}
