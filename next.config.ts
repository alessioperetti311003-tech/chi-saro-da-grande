import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [
      { source: "/percorso", destination: "/questionario", permanent: false },
      { source: "/percorso/inizia", destination: "/questionario", permanent: false },
      { source: "/acquista", destination: "/questionario", permanent: false },
      { source: "/acquista/fatto", destination: "/profilo", permanent: false },
      { source: "/cookie", destination: "/privacy#cookie", permanent: false },
      { source: "/recesso", destination: "/termini#recesso", permanent: false },
      // Carriere tolte dal catalogo il 7 dicembre 2026: portano alla più vicina.
      { source: "/carriere/analista-osint", destination: "/carriere/esperto-cybersecurity", permanent: false },
      { source: "/carriere/consulente-filosofico", destination: "/carriere/filosofo", permanent: false },
      { source: "/carriere/giocatore-esport", destination: "/carriere/content-creator", permanent: false },
      { source: "/carriere/seo-specialist", destination: "/carriere/digital-marketing", permanent: false },
      { source: "/carriere/growth-marketer", destination: "/carriere/digital-marketing", permanent: false },
      { source: "/carriere/tecnico-manifattura-additiva", destination: "/carriere/operatore-cnc", permanent: false },
      { source: "/carriere/tecnico-mobilita-elettrica", destination: "/carriere/meccanico", permanent: false },
      { source: "/carriere/tecnico-agricoltura-precisione", destination: "/carriere/agronomo", permanent: false },
      { source: "/carriere/topografo-droni", destination: "/carriere/geometra", permanent: false },
      { source: "/carriere/venture-capital-analyst", destination: "/carriere/analista-finanziario", permanent: false },
      { source: "/carriere/apicoltore", destination: "/carriere/imprenditore-agricolo", permanent: false },
    ];
  },
};

export default nextConfig;
