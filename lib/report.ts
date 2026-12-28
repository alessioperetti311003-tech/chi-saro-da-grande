// Il report del questionario, parte per parte: cosa è emerso, in poche frasi, dalle risposte date.
// Serve a rileggere il questionario senza rifarlo e a parlarne nella consulenza. Testi descrittivi, mai giudizi.
import { contaMeno, EVITA_BREVE, LUOGO_BREVE, MODO_BREVE, esitoSfide, minuscola, type Domande, type Opzione, type Risposte, type Risultato } from "@/lib/percorso";

export type ParteReport = { numero: number; titolo: string; testo: string };

const elenco = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`);
const citazione = (s: string) => `«${minuscola(s.replace(/[.…]+$/, ""))}»`;
const volte = (n: number) => (n === 1 ? "1 volta" : `${n} volte`);

export function reportParti(d: Domande, r: Risposte, ris: Risultato): ParteReport[] {
  if (!r.fascia) return [];
  const D = d.domande;
  const v = r.v;
  const p = ris.profilo;
  const scala = Object.fromEntries(d.scale.map((s) => [s.slug, s]));
  const nomeScala = (slug: string) => minuscola(scala[slug]?.nome ?? slug);
  const valore = Object.fromEntries(d.valori.map((x) => [x.slug, x]));
  const carriera = Object.fromEntries(ris.tutte.map((a) => [a.carriera.slug, a]));
  const pagine = (n: number) => [...d.comuni, ...d.fasce[r.fascia!].pagine, ...d.finali].filter((x) => x.parte === n);
  const idsParte = (n: number) => pagine(n).flatMap((x) => x.domande);
  const opzioni = (id: string): Opzione[] => ((D[id] as { opzioni?: Opzione[] }).opzioni ?? []);
  const scelte = (id: string) => {
    const x = v[id];
    const lista = Array.isArray(x) ? (x as string[]) : typeof x === "string" ? [x] : [];
    return opzioni(id).filter((o) => lista.includes(o.id));
  };
  const nomiAree: Record<string, string> = { realistica: "Fare e costruire", investigativa: "Capire e scoprire", artistica: "Creare ed esprimere", sociale: "Aiutare e insegnare", intraprendente: "Guidare e convincere", convenzionale: "Organizzare e gestire" };

  // Parte 1: cosa ti piace fare
  const uno: string[] = [];
  const primi = p.scale.slice(0, 3);
  uno.push(`I tuoi interessi più forti sono ${elenco(primi.map((s) => `«${scala[s.slug]?.nome ?? s.slug}» (${s.punteggio} su 100)`))}.`);
  const forti = new Set(p.scale.slice(0, 2).map((s) => s.slug));
  const esempi = idsParte(1)
    .filter((id) => D[id].tipo === "multipla")
    .flatMap((id) => scelte(id))
    .filter((o) => Object.keys(o.effetto?.scale ?? {}).some((s) => forti.has(s)))
    .map((o) => citazione(o.testo));
  if (esempi.length) uno.push(`Lo si vede nelle scelte: hai indicato ${elenco([...new Set(esempi)].slice(0, 3))}.`);
  const likert = idsParte(1).filter((id) => D[id].tipo === "likert" && typeof v[id] === "number");
  const massimo = Math.max(0, ...likert.map((id) => v[id] as number));
  const alti = likert.filter((id) => v[id] === massimo).map((id) => citazione((D[id] as { testo: string }).testo));
  if (alti.length && massimo >= 4) uno.push(`Tra le attività da valutare, il voto più alto l'hai dato a ${elenco(alti.slice(0, 2))}.`);
  // Con 44 interessi molti restano a zero: in quel caso si dice quanti sono e se ne citano due dell'area più lontana.
  const minimo = p.scale[p.scale.length - 1]?.punteggio ?? 0;
  const inFondo = p.scale.filter((s) => s.punteggio === minimo);
  const lontana = p.aree[p.aree.length - 1]?.area;
  const esempiFondo = [...inFondo.filter((s) => scala[s.slug]?.area === lontana), ...inFondo.filter((s) => scala[s.slug]?.area !== lontana)]
    .slice(0, 2)
    .map((s) => `«${scala[s.slug]?.nome ?? s.slug}»`);
  if (inFondo.length > 2) uno.push(`Per ora non ti attirano ${inFondo.length} interessi su ${p.scale.length}, per esempio ${elenco(esempiFondo)}.`);
  else uno.push(`Per ora ti attirano meno: ${elenco(p.scale.slice(-2).map((s) => `«${scala[s.slug]?.nome ?? s.slug}»`))}.`);
  if (p.aree.length >= 2)
    uno.push(
      `Nelle sei aree prevale «${nomiAree[p.aree[0].area]}», seguita da «${nomiAree[p.aree[1].area]}»; la più lontana da te è «${nomiAree[p.aree[p.aree.length - 1].area]}».`,
    );
  if (p.simili) uno.push("Hai dato voti molto simili a quasi tutte le attività: per questo hanno contato di più le scelte e i duelli.");

  // Parte 2: come vuoi lavorare
  const due: string[] = [];
  if (p.luoghi.length) due.push(`Ti vedi a lavorare ${elenco(p.luoghi.map((l) => LUOGO_BREVE[l] ?? l))}.`);
  const mondi = scelte("mondi");
  if (mondi.length) due.push(`I mondi che ti attirano: ${elenco(mondi.map((o) => citazione(o.testo)))}.`);
  const conChi = scelte("con-chi");
  if (conChi.length) due.push(`Ogni giorno ti piacerebbe avere a che fare con ${elenco(conChi.map((o) => minuscola(o.testo)))}.`);
  const dim = Object.keys(MODO_BREVE) as (keyof typeof MODO_BREVE)[];
  const frase = (k: keyof typeof MODO_BREVE) => MODO_BREVE[k][p.modo[k]! > 0 ? 1 : 0];
  const nette = dim.filter((k) => Math.abs(p.modo[k] ?? 0) === 2).map(frase);
  const sfumate = dim.filter((k) => Math.abs(p.modo[k] ?? 0) === 1).map(frase);
  if (nette.length) due.push(`Sul modo di lavorare hai preferenze nette: ${elenco(nette)}.`);
  if (sfumate.length) due.push(`${nette.length ? "Più sfumate" : "Sul modo di lavorare hai preferenze sfumate"}: ${elenco(sfumate)}.`);
  if (!nette.length && !sfumate.length && dim.every((k) => p.modo[k] != null)) due.push("Sul modo di lavorare non hai preferenze nette: ti adatti a situazioni diverse.");
  const ruolo = scelte("ruolo")[0];
  if (ruolo) due.push(`In un progetto di gruppo prenderesti questa parte: ${citazione(ruolo.testo)}.`);
  if (p.evita.length) due.push(`Vorresti evitare di ${elenco(p.evita.map((e) => EVITA_BREVE[e] ?? e))}.`);
  if (p.valori.length >= 3)
    due.push(
      `Nel lavoro metti al primo posto ${minuscola(valore[p.valori[0].slug]?.nome ?? "")}, poi ${minuscola(valore[p.valori[1].slug]?.nome ?? "")} e ${minuscola(valore[p.valori[2].slug]?.nome ?? "")}${contaMeno(p) ? `; per ora conta meno ${minuscola(valore[contaMeno(p)!]?.nome ?? "")}` : ""}.`,
    );
  const offerta = (id: string) => d.offerte.find((o) => o.id === v[id]);
  const meglio = offerta("offerta-meglio");
  const peggio = offerta("offerta-peggio");
  if (meglio && peggio) due.push(`Tra le cinque offerte di lavoro accetteresti «${meglio.titolo}» e rifiuteresti per prima «${peggio.titolo}».`);

  // Parte 3: dove sei oggi
  const tre: string[] = [];
  const DA: Record<string, string> = {
    medie: "Hai risposto dalle medie.",
    superiori: "Hai risposto dalle superiori.",
    universita: "Hai risposto dall'università.",
    lavoro: "Hai risposto come chi lavora o cerca lavoro.",
  };
  tre.push(DA[r.fascia]);
  for (const id of idsParte(3)) {
    const q = D[id] as { tipo: string; testo: string; sinistra?: string; destra?: string };
    if (id.endsWith("-idea")) continue;
    if (q.tipo === "scelta") {
      const o = scelte(id)[0];
      if (o) tre.push(`Alla domanda «${q.testo.replace(/[?…]+$/, "")}» hai risposto ${citazione(o.testo)}.`);
    } else if (q.tipo === "cursore" && typeof v[id] === "number") {
      const n = v[id] as number;
      tre.push(
        n === 0
          ? `Su «${q.testo.replace(/[?…]+$/, "")}» stai a metà tra ${citazione(q.sinistra ?? "")} e ${citazione(q.destra ?? "")}.`
          : `Su «${q.testo.replace(/[?…]+$/, "")}» ti senti più vicino a ${citazione((n < 0 ? q.sinistra : q.destra) ?? "")}.`,
      );
    } else if (q.tipo === "multipla") {
      const o = scelte(id);
      if (o.length) tre.push(`Alla domanda «${q.testo.replace(/[?…]+$/, "")}» hai indicato ${elenco(o.map((x) => citazione(x.testo)))}.`);
    }
  }
  const materie = idsParte(3).filter((id) => D[id].tipo === "materia");
  if (materie.length) {
    const r3 = materie.map((id) => ({ nome: (D[id] as { testo: string }).testo, x: v[id] as { piace: number; riesce: number } | null })).filter((m) => m.x);
    const piacciono = r3.filter((m) => m.x!.piace === 2).map((m) => m.nome);
    const bene = r3.filter((m) => m.x!.riesce === 2).map((m) => m.nome);
    const meno = r3.filter((m) => m.x!.piace === 0).map((m) => m.nome);
    if (piacciono.length) tre.push(`Le materie che ti piacciono: ${elenco(piacciono.slice(0, 4))}.`);
    if (bene.length) tre.push(`Quelle in cui ti senti più forte: ${elenco(bene.slice(0, 4))}.`);
    if (meno.length) tre.push(`Ti piacciono meno: ${elenco(meno.slice(0, 3))}.`);
  }
  const comp = idsParte(3).filter((id) => D[id].tipo === "likert" && typeof v[id] === "number");
  if (comp.length) {
    const ordinate = comp.map((id) => ({ nome: (D[id] as { testo: string }).testo, x: v[id] as number })).sort((a, b) => b.x - a.x);
    tre.push(`Ti riconosci soprattutto in: ${elenco(ordinate.filter((c) => c.x >= 4).slice(0, 3).map((c) => citazione(c.nome))) || citazione(ordinate[0].nome)}.`);
    const basse = ordinate.filter((c) => c.x <= 2).slice(-2);
    if (basse.length) tre.push(`Ti senti meno a tuo agio con ${elenco(basse.map((c) => citazione(c.nome)))}.`);
  }
  if (ris.idee.length)
    tre.push(
      `Avevi in mente ${elenco(ris.idee.map((a) => a.carriera.nome))}: ${elenco(ris.idee.map((a) => `${a.carriera.nome} è al ${a.posizione}° posto su ${ris.tutte.length}`))}.`,
    );

  // Parte 4: questo o quello
  const quattro: string[] = [];
  const vinti: Record<string, number> = {};
  const giocati: Record<string, number> = {};
  (r.duelli ?? []).forEach(([a, b], i) => {
    const x = v[`duello-${i}`];
    if (typeof x !== "string") return;
    for (const s of [a, b]) giocati[s] = (giocati[s] ?? 0) + 1;
    vinti[x] = (vinti[x] ?? 0) + 1;
  });
  const inGioco = Object.keys(giocati).sort((a, b) => (vinti[b] ?? 0) - (vinti[a] ?? 0));
  if (inGioco.length) {
    const top = inGioco[0];
    quattro.push(`Nei duelli tra attività hai scelto più spesso ${nomeScala(top)} (${vinti[top] ?? 0} su ${giocati[top]}).`);
    const ultimo = inGioco[inGioco.length - 1];
    if (ultimo !== top) quattro.push(`Ha vinto meno ${nomeScala(ultimo)} (${vinti[ultimo] ?? 0} su ${giocati[ultimo]}).`);
    quattro.push(
      top === p.scale[0].slug
        ? "I duelli hanno confermato quello che era emerso nella prima parte."
        : `Nella prima parte era in testa ${nomeScala(p.scale[0].slug)}: i duelli hanno spostato un po' l'ordine.`,
    );
  }
  const es = Object.entries(esitoSfide(r))
    .filter(([s]) => carriera[s])
    .sort((a, b) => b[1].vinte - a[1].vinte || a[1].giocate - b[1].giocate);
  const vincenti = es.filter(([, x]) => x.vinte > 0).slice(0, 3);
  if (vincenti.length)
    quattro.push(
      `Nelle sfide tra lavori hai scelto più spesso ${elenco(vincenti.map(([s, x]) => `${carriera[s].carriera.nome} (${x.vinte} su ${x.giocate})`))}.`,
    );
  const nessuno = (r.sfide?.coppie ?? []).filter((_, i) => v[`sfida-${i}`] === "nessuno").length;
  const sfide = (r.sfide?.coppie ?? []).length;
  if (sfide)
    quattro.push(
      nessuno >= sfide / 2
        ? `Hai risposto «nessuno dei due» ${volte(nessuno)} su ${sfide}: molti dei lavori proposti non ti convincevano, ed è un'informazione utile anche questa.`
        : nessuno > 0
          ? `Hai risposto «nessuno dei due» ${volte(nessuno)} su ${sfide}.`
          : "Hai sempre scelto uno dei due lavori proposti.",
    );
  if (vincenti.length) {
    const [s] = vincenti[0];
    quattro.push(`Ogni scelta avvicina un lavoro alla cima: ${carriera[s].carriera.nome} è arrivato al ${carriera[s].posizione}° posto.`);
  }

  return [
    { numero: 1, titolo: "Cosa ti piace fare", testo: uno.join(" ") },
    { numero: 2, titolo: "Come vuoi lavorare", testo: due.join(" ") },
    { numero: 3, titolo: "Dove sei oggi", testo: tre.slice(0, 8).join(" ") },
    { numero: 4, titolo: "Questo o quello", testo: quattro.join(" ") },
  ].filter((x) => x.testo);
}
