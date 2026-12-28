// Applica supabase/schema.sql al database prima di ogni build, se la connessione è configurata (POSTGRES_URL_NON_POOLING).
// Ogni comando dello schema si può ripetere. Se qualcosa va storto la build continua e il problema si legge nel log.
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL;
if (!url) {
  console.log("Database: nessuna connessione configurata, salto lo schema.");
  process.exit(0);
}
const pulito = url.replace(/[?&]sslmode=[^&]*/g, "");
const client = new pg.Client({ connectionString: pulito, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000 });
try {
  await client.connect();
  await client.query(readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8"));
  const { rows } = await client.query("select count(*)::int as n from public.risultati");
  const p = await client.query("select has_table_privilege(current_user, 'auth.users', 'delete') as ok");
  console.log(`Database: schema aggiornato (${rows[0].n} profili salvati). Pulizia degli account: ${p.rows[0].ok ? "ok" : "permesso mancante"}.`);
} catch (e) {
  console.warn("Database: schema NON aggiornato:", e.message);
} finally {
  await client.end().catch(() => {});
}
