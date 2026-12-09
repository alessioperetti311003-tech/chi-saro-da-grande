"use client";

// Pulsante che resta in basso mentre scorri (home, catalogo, schede, esempio), dopo l'apertura: porta sempre al questionario.
// Sparisce vicino alla fine della pagina e quando sullo schermo c'è già un invito grande (gli elementi con data-senza-invito),
// così non copre mai un altro pulsante.
import { useEffect, useState } from "react";

export function InvitoFisso({ testo = "Inizia il questionario" }: { testo?: string }) {
  const [scorso, setScorso] = useState(false);
  const [coperto, setCoperto] = useState(false);
  useEffect(() => {
    const controlla = () => {
      const fine = document.documentElement.scrollHeight - window.innerHeight - 700;
      setScorso(window.scrollY > 650 && window.scrollY < fine);
    };
    controlla();
    window.addEventListener("scroll", controlla, { passive: true });
    const visibili = new Set<Element>();
    const osserva = new IntersectionObserver((voci) => {
      for (const v of voci) v.isIntersecting ? visibili.add(v.target) : visibili.delete(v.target);
      setCoperto(visibili.size > 0);
    });
    document.querySelectorAll("[data-senza-invito]").forEach((el) => osserva.observe(el));
    return () => {
      window.removeEventListener("scroll", controlla);
      osserva.disconnect();
    };
  }, []);
  if (!scorso || coperto) return null;
  return (
    <a
      href="/questionario"
      className="fixed bottom-4 right-4 z-40 rounded-pill border-2 border-ink bg-highlight px-5 py-3 text-[16px] font-extrabold text-ink"
    >
      {testo}
    </a>
  );
}
