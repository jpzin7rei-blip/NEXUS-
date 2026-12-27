-- NEXUS: estado de estudo por usuário.
-- Execute no Supabase SQL Editor. RLS impede que um usuário leia ou altere
-- os dados de outro usuário.
create table if not exists public.user_app_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_app_state enable row level security;

drop policy if exists "Users can read own NEXUS state" on public.user_app_state;
create policy "Users can read own NEXUS state"
  on public.user_app_state for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own NEXUS state" on public.user_app_state;
create policy "Users can insert own NEXUS state"
  on public.user_app_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own NEXUS state" on public.user_app_state;
create policy "Users can update own NEXUS state"
  on public.user_app_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.user_app_state to authenticated;


-- Permite que o próprio titular apague o estado de estudo da sua conta.
drop policy if exists "Users can delete own NEXUS state" on public.user_app_state;
create policy "Users can delete own NEXUS state"
  on public.user_app_state for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.user_app_state to authenticated;
