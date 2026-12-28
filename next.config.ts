import type { NextConfig } from "next";

// Intestazioni di sicurezza su tutte le pagine: niente incorporamento in altri siti, niente sniffing dei tipi,
// niente fotocamera, microfono o posizione, referrer ridotto. La CSP è limitata a ciò che non rompe Next.js.
const SICUREZZA = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'" },
];

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SICUREZZA }];
  },
  async redirects() {
    return [
      { source: "/percorso", destination: "/questionario", permanent: false },
      { source: "/percorso/inizia", destination: "/questionario", permanent: false },
      { source: "/acquista", destination: "/questionario", permanent: false },
      { source: "/acquista/fatto", destination: "/profilo", permanent: false },
      { source: "/cookie", destination: "/privacy#cookie", permanent: false },
      { source: "/trasparenza", destination: "/termini#trasparenza", permanent: false },
      { source: "/recesso", destination: "/termini", permanent: false },
      { source: "/consulenza", destination: "/profilo", permanent: false },
      { source: "/consulenza/fatto", destination: "/profilo", permanent: false },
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
