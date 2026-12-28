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
alter table public.risultati drop column if exists acquisto_id cascade;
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

-- Acquisti del profilo, non più in vendita dal 28 dicembre 2026: la tabella resta come archivio, il sito non la scrive più.
create table if not exists public.acquisti (
  id uuid primary key default gen_random_uuid(),
  stripe_sessione text unique not null,
  email text not null,
  importo integer not null,
  creato timestamptz not null default now()
);
alter table public.acquisti add column if not exists risultato_id uuid references public.risultati(id) on delete set null;
alter table public.acquisti drop column if exists codice;
alter table public.acquisti drop column if exists fascia;
alter table public.acquisti drop column if exists per_altri;
alter table public.acquisti enable row level security;
drop policy if exists "leggo i miei acquisti" on public.acquisti;
create policy "leggo i miei acquisti" on public.acquisti for select
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- Richieste di recesso: le scrive solo il server.
create table if not exists public.recessi (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  riferimento text,
  messaggio text,
  creato timestamptz not null default now()
);
alter table public.recessi add column if not exists nome text;
alter table public.recessi add column if not exists contratto text;
alter table public.recessi enable row level security;

-- Limiti contro gli abusi (troppe email o richieste dallo stesso indirizzo). Si salva solo un'impronta cifrata,
-- mai l'indirizzo IP in chiaro; le righe più vecchie di un giorno si cancellano da sole. Solo il server le usa.
create table if not exists public.limiti (
  id bigint generated always as identity primary key,
  chiave text not null,
  creato timestamptz not null default now()
);
create index if not exists limiti_chiave_creato on public.limiti (chiave, creato);
alter table public.limiti enable row level security;

-- Consulenze individuali di orientamento: un orario alla volta, confermato dopo il pagamento.
-- Solo il server le legge e le scrive (nessuna policy per gli utenti).
create table if not exists public.consulenze (
  id uuid primary key default gen_random_uuid(),
  risultato_id uuid references public.risultati(id) on delete set null,
  inizio timestamptz not null,
  durata int not null default 50,
  nome text not null,
  cognome text not null,
  email text not null,
  telefono text not null,
  minorenne boolean not null default false,
  note text,
  stato text not null default 'in_attesa',
  scadenza timestamptz,
  stripe_sessione text unique,
  importo int,
  video text,
  creato timestamptz not null default now()
);
create unique index if not exists consulenze_orario_occupato on public.consulenze (inizio) where stato in ('in_attesa', 'confermata');
alter table public.consulenze enable row level security;
