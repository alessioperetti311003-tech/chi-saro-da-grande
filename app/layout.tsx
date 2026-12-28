import type { Metadata, Viewport } from "next";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "./globals.css";
import { Cookie } from "@/components/cookie";
import { indirizzoSito, sitoPubblico } from "@/lib/servizi";

const descrizione =
  "Trova il lavoro che ti somiglia. Un questionario di orientamento gratuito ti mostra i lavori più vicini a te e la strada per arrivarci, dalle medie al primo lavoro.";

export const metadata: Metadata = {
  metadataBase: new URL(indirizzoSito()),
  title: "Chi Sarò Da Grande: trova il lavoro che ti somiglia",
  description: descrizione,
  // Il sito entra nei motori di ricerca solo con SITO_PUBBLICO=1 su Vercel (vedi docs/PUBBLICAZIONE.md).
  robots: sitoPubblico() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", locale: "it_IT", siteName: "Chi Sarò Da Grande", description: descrizione },
};

export const viewport: Viewport = {
  themeColor: "#FFFCF5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="min-h-screen bg-surface text-ink antialiased">
        {children}
        <Cookie />
      </body>
    </html>
  );
}
