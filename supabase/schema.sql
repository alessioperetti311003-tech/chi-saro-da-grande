-- Database di Chi Sarò Da Grande (Supabase). Si applica da solo a ogni build (scripts/migra.mjs) se c'è
-- POSTGRES_URL_NON_POOLING; si può anche incollare a mano nell'editor SQL. Ogni comando si può ripetere senza danni.
-- Tutte le tabelle hanno la sicurezza per riga (RLS): dal browser ognuno vede solo i propri dati.

-- Profili: le risposte al questionario e la sintesi del risultato. «chiave» è il codice segreto del link personale.
create table if not exists public.risultati (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  fascia text not null,
  versione text not null,
  risposte jsonb not null,
  sintesi jsonb not null,
  creato timestamptz not null default now()
);
alter table public.risultati add column if not exists email text;
alter table public.risultati add column if not exists chiave text;
alter table public.risultati add column if not exists sbloccato boolean not null default true;
update public.risultati set chiave = replace(gen_random_uuid()::text, '-', '') where chiave is null;
create index if not exists risultati_email on public.risultati (lower(email));
alter table public.risultati enable row level security;
drop policy if exists "leggo i miei risultati" on public.risultati;
create policy "leggo i miei risultati" on public.risultati for select
  using (auth.uid() = user_id or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
drop policy if exists "salvo i miei risultati" on public.risultati;
drop policy if exists "cancello i miei risultati" on public.risultati;
create policy "cancello i miei risultati" on public.risultati for delete
  using (auth.uid() = user_id or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- Limiti contro gli abusi (troppe email o richieste dallo stesso indirizzo). Si salva solo un'impronta cifrata,
-- mai l'indirizzo IP in chiaro; le righe più vecchie di un giorno si cancellano da sole. Solo il server le usa.
create table if not exists public.limiti (
  id bigint generated always as identity primary key,
  chiave text not null,
  creato timestamptz not null default now()
);
create index if not exists limiti_chiave_creato on public.limiti (chiave, creato);
alter table public.limiti enable row level security;

-- Scadenza automatica: «aperto» è l'ultima volta che il profilo è stato aperto. La funzione «pulizia» gira da sola ogni giorno
-- (vercel.json) e cancella i profili non aperti da 24 mesi, gli account non usati da 24 mesi e quelli mai confermati da 30 giorni.
alter table public.risultati add column if not exists aperto timestamptz not null default now();
create or replace function public.pulizia() returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.limiti where creato < now() - interval '1 day';
  delete from public.risultati where aperto < now() - interval '24 months';
  delete from auth.users where coalesce(last_sign_in_at, created_at) < now() - interval '24 months'
    or (last_sign_in_at is null and created_at < now() - interval '30 days');
end $$;
revoke all on function public.pulizia() from public, anon, authenticated;
grant execute on function public.pulizia() to service_role;
