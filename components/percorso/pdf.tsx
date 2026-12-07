// Il report PDF del percorso, con la grafica di Chi Sarò Da Grande.
// Si crea nel browser solo quando si preme «Scarica il PDF»: la libreria si carica in quel momento.
import type { ParteReport } from "@/lib/report";
import { Circle, Document, Ellipse, Font, Line, Page, Path, Rect, Svg, Text, View, StyleSheet, pdf } from "@react-pdf/renderer";
import {
  DIMENSIONI,
  EVITA_BREVE,
  LUOGO_BREVE,
  MODO_BREVE,
  minuscola,
  type Abbinamento,
  type Domande,
  type Fascia,
  type Risultato,
} from "@/lib/percorso";
import { ADESSO, NOMI_PARTI, type AreaVista } from "@/components/percorso/risultato";

const C = {
  surface: "#FFFCF5",
  raised: "#FFFFFF",
  ink: "#1E1B18",
  muted: "#5E5850",
  line: "#E6DFD3",
  highlight: "#FFD23F",
  area: {
    realistica: "#2E7D4F",
    investigativa: "#2563A8",
    artistica: "#B8357A",
    sociale: "#D9622B",
    intraprendente: "#6A3FA0",
    convenzionale: "#B8860B",
  } as Record<string, string>,
};

let fontPronti = false;
function registraFont() {
  if (fontPronti) return;
  const base = window.location.origin;
  Font.register({
    family: "Nunito",
    fonts: [
      { src: `${base}/fonts/nunito-latin-400-normal.woff`, fontWeight: 400 },
      { src: `${base}/fonts/nunito-latin-700-normal.woff`, fontWeight: 700 },
      { src: `${base}/fonts/nunito-latin-800-normal.woff`, fontWeight: 800 },
    ],
  });
  Font.registerHyphenationCallback((w) => [w]);
  fontPronti = true;
}

const s = StyleSheet.create({
  pagina: { backgroundColor: C.surface, color: C.ink, fontFamily: "Nunito", fontSize: 10, paddingTop: 30, paddingBottom: 48, paddingHorizontal: 38 },
  testata: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  marchio: { fontSize: 12, fontWeight: 800, lineHeight: 1.15 },
  evidenzia: { backgroundColor: C.highlight },
  occhiello: { fontSize: 8.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1 },
  titolo: { fontSize: 22, fontWeight: 800, lineHeight: 1.2, marginTop: 4 },
  sotto: { fontSize: 10.5, color: C.muted, lineHeight: 1.4, marginTop: 5 },
  h2: { fontSize: 14, fontWeight: 800, marginTop: 12, marginBottom: 7 },
  carta: { backgroundColor: C.raised, borderWidth: 2, borderColor: C.ink, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 11, marginBottom: 7 },
  cartaChiara: { backgroundColor: C.raised, borderWidth: 1.5, borderColor: C.line, borderRadius: 10, padding: 12, marginBottom: 9 },
  numero: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.ink, color: "#FFFFFF", fontSize: 12, fontWeight: 800, textAlign: "center", paddingTop: 4 },
  nome: { fontSize: 14, fontWeight: 800 },
  muted: { color: C.muted },
  riga: { marginTop: 2, fontSize: 10, lineHeight: 1.3 },
  barra: { height: 5, backgroundColor: C.line, borderRadius: 3, flexGrow: 1 },
  piede: { position: "absolute", bottom: 22, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: C.muted },
  chip: { borderWidth: 1.5, borderColor: C.ink, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9, fontSize: 10, fontWeight: 700, marginRight: 5, marginBottom: 5 },
});

// L'omino guida del marchio (zaino, cappellino, bandierina della meta), come nel sito.
function OminoGuida({ altezza = 92 }: { altezza?: number }) {
  const largh = (altezza * 120) / 160;
  const linea = (d: string, w = 6) => <Path d={d} stroke={C.ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  return (
    <Svg width={largh} height={altezza} viewBox="0 0 120 160">
      <Path d="M12 151 H108" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray="8 12" fill="none" />
      {linea("M54 104 L44 140")}
      {linea("M66 104 L76 140")}
      <Ellipse cx="40" cy="141" rx="8" ry="4.5" fill={C.ink} />
      <Ellipse cx="80" cy="141" rx="8" ry="4.5" fill={C.ink} />
      <Rect x="70" y="58" width="16" height="34" rx="4" fill={C.highlight} stroke={C.ink} strokeWidth={3} />
      <Path d="M45 55 Q60 52 75 55 L76 104 Q60 106 44 104 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      {linea("M67 56 L72 92", 3)}
      {linea("M47 59 L34 46")}
      <Line x1="34" y1="46" x2="34" y2="6" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      <Path d="M34 7 L14 14 L34 22 Z" fill={C.highlight} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      {linea("M73 59 L82 98")}
      <Circle cx="82" cy="98" r="4" fill={C.ink} />
      {linea("M60 42 V56")}
      <Circle cx="60" cy="28" r="15" fill={C.surface} stroke={C.ink} strokeWidth={6} />
      <Path d="M45 22 Q46 11 60 11 Q74 11 75 22 Z" fill={C.highlight} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      {linea("M74 21 L88 21", 5)}
    </Svg>
  );
}

function Pallini({ n }: { n: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 3, alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={{ width: 7, height: 7, borderRadius: 4, borderWidth: 1.5, borderColor: C.ink, backgroundColor: i <= n ? C.ink : "transparent" }} />
      ))}
    </View>
  );
}

function Parti({ a, adulto }: { a: Abbinamento; adulto: boolean }) {
  return (
    <View style={{ marginTop: 6, flexDirection: "row", flexWrap: "wrap" }}>
      {NOMI_PARTI(adulto).map(([k, nome]) => (
        <View key={k} style={{ width: "50%", flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 12, marginTop: 2 }}>
          <Text style={{ width: 80, fontSize: 9, fontWeight: 700 }}>{nome}</Text>
          <View style={s.barra}>
            <View style={{ width: `${Math.max(4, a.parti[k])}%`, height: 5, backgroundColor: C.ink, borderRadius: 3 }} />
          </View>
          <Text style={{ width: 18, fontSize: 9, color: C.muted, textAlign: "right" }}>{a.parti[k]}</Text>
        </View>
      ))}
    </View>
  );
}

function Piede({ data }: { data: string }) {
  return (
    <View style={s.piede} fixed>
      <Text>Chi Sarò Da Grande · chi-saro-da-grande.vercel.app · {data}</Text>
      <Text render={({ pageNumber, totalPages }) => `${pageNumber} di ${totalPages}`} />
    </View>
  );
}

function Report({ domande, fascia, ris, aree, report }: { domande: Domande; fascia: Fascia; ris: Risultato; aree: AreaVista[]; report?: ParteReport[] }) {
  const adulto = fascia === "universita" || fascia === "lavoro";
  const scala = Object.fromEntries(domande.scale.map((x) => [x.slug, x]));
  const valore = Object.fromEntries(domande.valori.map((v) => [v.slug, v]));
  const area = Object.fromEntries(aree.map((a) => [a.slug, a]));
  const nomeMateria = Object.fromEntries(domande.materie.map((m) => [m.slug, m.nome]));
  const nomeCompetenza = Object.fromEntries(domande.competenze.map((c) => [c.slug, c.nome]));
  const p = ris.profilo;
  const primo = scala[ris.prime[0].carriera.interessi.find((x) => p.scale.slice(0, 3).some((y) => y.slug === x)) ?? p.scale[0].slug];
  const data = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  const modo = DIMENSIONI.filter((k) => p.modo[k] != null && p.modo[k] !== 0);

  return (
    <Document title="Il tuo profilo di orientamento — Chi Sarò Da Grande" author="Chi Sarò Da Grande" language="it">
      <Page size="A4" style={s.pagina}>
        <View style={s.testata}>
          <View>
            <Text style={s.marchio}>Chi Sarò</Text>
            <Text style={s.marchio}>
              <Text style={s.evidenzia}> Da Grande </Text>
            </Text>
          </View>
          <Text style={[s.occhiello, { textAlign: "right" }]}>
            {domande.fasce[fascia].nome}
            {"\n"}
            {data}
          </Text>
        </View>
        <View style={{ height: 3, borderTopWidth: 3, borderColor: C.ink, borderStyle: "dashed", marginBottom: 12 }} />

        <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <Text style={s.occhiello}>Il tuo profilo di orientamento</Text>
            <Text style={s.titolo}>
              Ti piace soprattutto <Text style={s.evidenzia}> {minuscola(primo.nome)} </Text>
            </Text>
            <Text style={s.sotto}>
              I lavori più vicini a te: {ris.prime.map((a) => a.carriera.nome).join(", ")}. È una fotografia di oggi: con il tempo può
              cambiare, ed è normale.
            </Text>
          </View>
          <OminoGuida />
        </View>

        <Text style={s.h2}>I tre lavori più vicini</Text>
        {ris.prime.map((a) => (
          <View key={a.carriera.slug} style={s.carta} wrap={false}>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Text style={s.numero}>{a.posizione}</Text>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={s.nome}>{a.carriera.nome}</Text>
                  <Pallini n={a.pallini} />
                </View>
                <Text style={[s.muted, { marginTop: 2, fontSize: 10, lineHeight: 1.3 }]}>{a.carriera.inBreve}</Text>
                {a.perche.map((x) => (
                  <Text key={x} style={s.riga}>
                    <Text style={{ fontWeight: 800 }}>·  </Text>
                    {x}
                  </Text>
                ))}
                {a.avvisi.map((x) => (
                  <Text key={x} style={[s.muted, { marginTop: 3 }]}>
                    {x}
                  </Text>
                ))}
                <Parti a={a} adulto={adulto} />
              </View>
            </View>
          </View>
        ))}
        {ris.idee.map((a) => (
          <View key={a.carriera.slug} style={s.cartaChiara} wrap={false}>
            <Text style={s.occhiello}>Il lavoro a cui pensavi</Text>
            <Text style={[s.nome, { marginTop: 3 }]}>{a.carriera.nome}</Text>
            <Text style={{ marginTop: 3, fontSize: 10, lineHeight: 1.3 }}>
              {a.posizione <= 3 ? "È tra i tre più vicini a te." : `È al ${a.posizione}° posto su ${ris.tutte.length}.`}
            </Text>
          </View>
        ))}
        <Piede data={data} />
      </Page>

      {report && report.length > 0 && (
        <Page size="A4" style={s.pagina}>
          <Text style={s.occhiello}>Il report del questionario</Text>
          <Text style={[s.titolo, { fontSize: 18 }]}>Cosa è emerso, parte per parte</Text>
          <Text style={s.sotto}>Una sintesi delle tue risposte, da rileggere o da discutere con qualcuno.</Text>
          {report.map((r) => (
            <View key={r.numero} style={[s.cartaChiara, { marginTop: 10 }]} wrap={false}>
              <Text style={s.occhiello}>Parte {r.numero}</Text>
              <Text style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>{r.titolo}</Text>
              <Text style={{ fontSize: 10.5, lineHeight: 1.45, marginTop: 4 }}>{r.testo}</Text>
            </View>
          ))}
          <Piede data={data} />
        </Page>
      )}

      <Page size="A4" style={s.pagina}>
        <Text style={[s.h2, { marginTop: 0 }]}>Altre strade vicine</Text>
        {ris.strade.map((g) => (
          <View key={g.scala} style={s.cartaChiara} wrap={false}>
            <Text style={{ fontWeight: 800, fontSize: 11.5 }}>{scala[g.scala].nome}</Text>
            {g.carriere.map((a) => (
              <View key={a.carriera.slug} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
                <Text>
                  {a.posizione}. <Text style={{ fontWeight: 700 }}>{a.carriera.nome}</Text>
                </Text>
                <Pallini n={a.pallini} />
              </View>
            ))}
          </View>
        ))}

        <View style={{ flexDirection: "row", gap: 18 }}>
          <View style={{ flex: 1 }}>
            <Text style={s.h2}>I tuoi interessi più forti</Text>
            {p.scale.slice(0, 6).map((x) => (
              <View key={x.slug} style={{ marginBottom: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: 700 }}>{scala[x.slug].nome}</Text>
                  <Text style={s.muted}>{x.punteggio}</Text>
                </View>
                <View style={[s.barra, { height: 6, marginTop: 2 }]}>
                  <View style={{ width: `${Math.max(4, x.punteggio)}%`, height: 6, borderRadius: 3, backgroundColor: C.area[scala[x.slug].area] }} />
                </View>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.h2}>Le sei aree</Text>
            {p.aree.map((a) => (
              <View key={a.area} style={{ marginBottom: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: 700 }}>{area[a.area].nome}</Text>
                  <Text style={s.muted}>{a.punteggio}</Text>
                </View>
                <View style={[s.barra, { height: 6, marginTop: 2 }]}>
                  <View style={{ width: `${Math.max(4, a.punteggio)}%`, height: 6, borderRadius: 3, backgroundColor: C.area[a.area] }} />
                </View>
              </View>
            ))}
          </View>
        </View>

        <Text style={s.h2}>Cosa conta per te nel lavoro</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {p.valori.slice(0, 3).map((v, i) => (
            <Text key={v.slug} style={s.chip}>
              {i + 1}. {valore[v.slug].nome}
            </Text>
          ))}
        </View>
        <Text style={s.muted}>Per ora conta meno: {minuscola(valore[p.valori[p.valori.length - 1].slug].nome)}.</Text>

        <Text style={s.h2}>Come vuoi lavorare</Text>
        {p.luoghi.length > 0 && (
          <Text style={{ fontSize: 10, lineHeight: 1.35, marginTop: 2 }}>
            <Text style={{ fontWeight: 700 }}>Dove: </Text>
            {p.luoghi.map((l) => LUOGO_BREVE[l]).join(", ")}.
          </Text>
        )}
        {modo.length > 0 && (
          <Text style={{ fontSize: 10, lineHeight: 1.35, marginTop: 2 }}>
            <Text style={{ fontWeight: 700 }}>Come: </Text>
            {modo.map((k) => `${Math.abs(p.modo[k]!) === 2 ? "" : "un po' "}${MODO_BREVE[k][p.modo[k]! > 0 ? 1 : 0]}`).join(", ")}.
          </Text>
        )}
        {p.evita.length > 0 && (
          <Text style={{ fontSize: 10, lineHeight: 1.35, marginTop: 2 }}>
            <Text style={{ fontWeight: 700 }}>Meglio evitare: </Text>
            {p.evita.map((e) => EVITA_BREVE[e]).join(", ")}.
          </Text>
        )}

        <Text style={s.h2}>{adulto ? "Quello che sai fare meglio" : "Le materie che ti piacciono"}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {(adulto
            ? p.competenze.filter((c) => c.punteggio >= 0.75).slice(0, 4).map((c) => nomeCompetenza[c.slug])
            : p.materie.filter((m) => m.piace >= 1.5).slice(0, 4).map((m) => nomeMateria[m.slug])
          ).map((x) => (
            <Text key={x} style={[s.chip, { borderColor: C.line }]}>
              {x}
            </Text>
          ))}
        </View>

        <View style={[s.cartaChiara, { marginTop: 14 }]} wrap={false}>
          <Text style={{ fontWeight: 800, fontSize: 12 }}>E adesso?</Text>
          {ADESSO[fascia].map((x) => (
            <Text key={x} style={s.riga}>
              <Text style={{ fontWeight: 800 }}>·  </Text>
              {x}
            </Text>
          ))}
        </View>
        <Text style={[s.muted, { fontSize: 8.5, marginTop: 8, lineHeight: 1.4 }]}>
          Questo profilo nasce dalle tue risposte al questionario: non è una valutazione psicologica e non decide al posto
          tuo. Le schede delle carriere, con fonti ufficiali e date di verifica, sono su chi-saro-da-grande.vercel.app.
        </Text>
        <Piede data={data} />
      </Page>
    </Document>
  );
}

export async function scaricaPdf(x: { domande: Domande; fascia: Fascia; ris: Risultato; aree: AreaVista[]; report?: ParteReport[] }) {
  registraFont();
  const blob = await pdf(<Report {...x} />).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "chi-saro-da-grande-profilo.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
