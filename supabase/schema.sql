-- Database di Chi Sarò Da Grande (Supabase). Da eseguire una volta nell'editor SQL del progetto.
-- Le tabelle hanno la sicurezza per riga (RLS) attiva: ognuno vede solo i propri dati.

-- Acquisti: li scrive solo il server, dopo la conferma di Stripe.
create table if not exists public.acquisti (
  id uuid primary key default gen_random_uuid(),
  stripe_sessione text unique not null,
  email text not null,
  fascia text not null check (fascia in ('medie','superiori','universita','lavoro')),
  per_altri boolean not null default false,
  codice text unique not null,
  importo integer not null,
  creato timestamptz not null default now()
);
alter table public.acquisti enable row level security;
drop policy if exists "leggo i miei acquisti" on public.acquisti;
create policy "leggo i miei acquisti" on public.acquisti for select
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- Risultati: di un account (user_id) oppure di un link personale (acquisto_id).
create table if not exists public.risultati (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  acquisto_id uuid references public.acquisti(id) on delete cascade,
  fascia text not null,
  versione text not null,
  risposte jsonb not null,
  sintesi jsonb not null,
  creato timestamptz not null default now()
);
create unique index if not exists risultati_un_per_acquisto on public.risultati (acquisto_id) where acquisto_id is not null;
alter table public.risultati enable row level security;
drop policy if exists "leggo i miei risultati" on public.risultati;
create policy "leggo i miei risultati" on public.risultati for select using (auth.uid() = user_id);
drop policy if exists "salvo i miei risultati" on public.risultati;
create policy "salvo i miei risultati" on public.risultati for insert with check (auth.uid() = user_id);
drop policy if exists "cancello i miei risultati" on public.risultati;
create policy "cancello i miei risultati" on public.risultati for delete using (auth.uid() = user_id);

-- Richieste di recesso: le scrive solo il server.
create table if not exists public.recessi (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  riferimento text,
  messaggio text,
  creato timestamptz not null default now()
);
alter table public.recessi enable row level security;
