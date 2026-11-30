import type { Metadata, Viewport } from "next";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chi Sarò Da Grande — Parti dalla fine.",
  description:
    "Scegli il lavoro che vuoi fare e scopri cosa fare adesso, alla tua età, per arrivarci. Orientamento per ragazzi dai 13 ai 25 anni e per i loro genitori.",
  // Sito in costruzione: fuori dai motori di ricerca fino alla pubblicazione delle schede.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#FFFCF5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="min-h-screen bg-surface text-ink antialiased">{children}</body>
    </html>
  );
}
