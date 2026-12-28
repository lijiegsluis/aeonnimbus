-- Aeon Nimbus Research Desk: run once in Supabase > SQL Editor.
-- Row level security decides who can do what; the public "anon" key alone can only read.

create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.saved (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  stars text[] not null default '{}' check (cardinality(stars) <= 200),
  notes jsonb not null default '{}' check (pg_column_size(notes) < 200000));
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  ticker text not null check (ticker ~ '^[A-Z]{1,6}$'),
  name text not null check (char_length(name) between 1 and 40),
  body text not null check (char_length(body) between 1 and 1500),
  created_at timestamptz not null default now());
create index on public.comments (ticker, created_at desc);
create table public.content (key text primary key check (char_length(key) < 2000), value text not null check (char_length(value) < 4000));

alter table public.admins enable row level security;
alter table public.saved enable row level security;
alter table public.comments enable row level security;
alter table public.content enable row level security;

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

create policy "see own admin row" on public.admins for select to authenticated using (user_id = (select auth.uid()));
create policy "own stars and notes" on public.saved for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "anyone reads comments" on public.comments for select to anon, authenticated using (true);
create policy "members comment as themselves" on public.comments for insert to authenticated with check (user_id = (select auth.uid()));
create policy "authors and editors delete" on public.comments for delete to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "anyone reads texts" on public.content for select to anon, authenticated using (true);
create policy "editors write texts" on public.content for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Server sets author and time; no more than 6 comments an hour each.
create function public.check_comment() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.user_id := auth.uid();
  new.created_at := now();
  if (select count(*) from public.comments where user_id = new.user_id and created_at > now() - interval '1 hour') >= 6 then
    raise exception 'You have reached the limit of 6 comments an hour.';
  end if;
  return new;
end $$;
create trigger check_comment before insert on public.comments for each row execute function public.check_comment();

grant select on public.comments, public.content to anon, authenticated;
grant insert, delete on public.comments to authenticated;
grant insert, update, delete on public.content to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.saved to authenticated;

-- After your first login on the site, make yourself the editor (use your own email):
-- insert into public.admins select id from auth.users where email = 'you@example.com';
