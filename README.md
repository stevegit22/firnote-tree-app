# Firnote — Virtual Christmas Trees & Secret Gifts

Design a customizable virtual Christmas tree, share one clickable link with friends (`#/tree/<uuid>`), and collect encrypted wrapped gifts and holiday letters unlocked with your generated secret owner code—no login or account required.

Made by Steven with all Love ♥

## Features

- **Zero-login tree creation** with a generated secret owner code (`XXXX-XXXX-XXXX`)
- **Hash-based share links** (`#/tree/<id>`) that work natively on GitHub Pages
- **End-to-end encrypted letters** (RSA-OAEP + AES-GCM via Web Crypto API) unlocked only by the owner code
- **Live gift arrivals** using Supabase Realtime channels with a 15-second polling fallback and offline `localStorage` cache
- **Mobile-first UI** tuned for iOS and Android with safe-area insets, bottom-sheet modals, reliable clipboard copy, and Story/Letter PNG card export
- **Optional holiday music box** synthesizer (Web Audio API)

## Environment Variables

Optional `.env` values (the app falls back to the preconfigured public Supabase project URL and publishable/anon key when omitted so static GitHub Pages deploys work immediately):

```env
VITE_SUPABASE_URL="https://qnsecoqwussmdaufsyfs.supabase.co"
VITE_SUPABASE_ANON_KEY="sb_publishable_Y_oWgrLFm6hXX2zr206s4w_OgkotrWH"
```

## Supabase Setup & SQL Schema

Run this SQL in the Supabase SQL Editor if setting up a fresh project:

```sql
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text,
  display_name text,
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists public.trees (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  owner_email text,
  planted_for text,
  title text not null,
  message text,
  species text,
  location text,
  image_url text,
  is_public boolean default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dedications (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text,
  message text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.trees enable row level security;
alter table public.dedications enable row level security;

create policy "Allow anon access to trees"
  on public.trees for all
  to anon, authenticated
  using (true)
  with check (true);

create policy "Allow anon access to dedications"
  on public.dedications for all
  to anon, authenticated
  using (true)
  with check (true);

-- Enable live updates for gifts/dedications
alter publication supabase_realtime add table public.trees;
alter publication supabase_realtime add table public.dedications;
```

## Data Mapping

- `ownerName` -> `public.trees.planted_for`
- `title` -> `public.trees.title`
- `greeting` -> `public.trees.message`
- `treeStyle` -> `public.trees.species`
- `scene` -> `public.trees.location`
- Full Firnote object (`scene`, `treeColor`, `lights`, `garland`, `topper`, `skirt`, `ornaments`, `unlockAt`, `isUnlocked`, `publicKey`, `encryptedPrivateKey`, `codeHash`, `gifts`, `giftMessages`) -> `public.trees.metadata` (`jsonb`)
- Each gift drop also inserts a non-secret record into `public.dedications` (`[Sealed Gift]` + optional wish title) while keeping the encrypted letter ciphertext inside `metadata.giftMessages`.

## Local Development & GitHub Pages Deploy

```bash
npm install
npm run dev
npm run build
```

Push to `main` (or trigger **Deploy Firnote to GitHub Pages** manually in the **Actions** tab). In GitHub repository settings under **Pages**, set **Source** to **GitHub Actions**.
