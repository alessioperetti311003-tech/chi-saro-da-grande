"use client";

// Pulsante che resta in basso mentre scorri (home, catalogo, schede), dopo l'apertura: porta sempre al questionario.
// Sparisce vicino alla fine della pagina, dove c'è già l'invito grande.
import { useEffect, useState } from "react";

export function InvitoFisso({ testo = "Inizia il questionario" }: { testo?: string }) {
  const [visibile, setVisibile] = useState(false);
  useEffect(() => {
    const controlla = () => {
      const fine = document.documentElement.scrollHeight - window.innerHeight - 700;
      setVisibile(window.scrollY > 650 && window.scrollY < fine);
    };
    controlla();
    window.addEventListener("scroll", controlla, { passive: true });
    return () => window.removeEventListener("scroll", controlla);
  }, []);
  if (!visibile) return null;
  return (
    <a
      href="/questionario"
      className="fixed bottom-4 right-4 z-40 rounded-pill border-2 border-ink bg-highlight px-5 py-3 text-[16px] font-extrabold text-ink"
    >
      {testo}
    </a>
  );
}
