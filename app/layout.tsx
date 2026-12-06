import type { Metadata, Viewport } from "next";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chi Sarò Da Grande — orientamento allo studio e al lavoro",
  description:
    "Un questionario di orientamento che ti mostra i lavori più vicini a te e la strada per arrivarci, dalle medie al primo lavoro.",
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
