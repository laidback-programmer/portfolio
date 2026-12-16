-- Run once on the portfolio Supabase project. Existing doodles start at zero.
alter table public.guestbook_entries
  add column likes bigint not null default 0 check (likes >= 0),
  add column dislikes bigint not null default 0 check (dislikes >= 0);

create index guestbook_entries_popularity_idx
  on public.guestbook_entries (likes desc, created_at asc, id asc)
  where status = 'published';

create table public.guestbook_votes (
  doodle_id uuid not null references public.guestbook_entries(id) on delete cascade,
  voter_hash text not null check (voter_hash ~ '^[0-9a-f]{64}$'),
  kind text not null check (kind in ('like', 'dislike')),
  created_at timestamptz not null default now(),
  primary key (doodle_id, voter_hash)
);

create index guestbook_votes_voter_idx on public.guestbook_votes (voter_hash, doodle_id);
alter table public.guestbook_votes enable row level security;
revoke all on public.guestbook_votes from public, anon, authenticated, service_role;
grant select, insert on public.guestbook_votes to service_role;

-- Serialize votes per doodle, record only the first choice, and increment its
-- total in the same transaction. Retries return the original, permanent vote.
create function public.cast_doodle_vote(p_doodle_id uuid, p_voter_hash text, p_kind text)
returns table (id uuid, likes bigint, dislikes bigint, vote text)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  inserted_vote text;
begin
  if p_kind is null or p_kind not in ('like', 'dislike')
     or p_voter_hash is null or p_voter_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid vote.' using errcode = '22023';
  end if;

  perform 1 from public.guestbook_entries e
    where e.id = p_doodle_id and e.status = 'published' for update;
  if not found then return; end if;

  insert into public.guestbook_votes (doodle_id, voter_hash, kind)
    values (p_doodle_id, p_voter_hash, p_kind)
    on conflict (doodle_id, voter_hash) do nothing
    returning kind into inserted_vote;

  if inserted_vote is not null then
    update public.guestbook_entries e
      set likes = e.likes + case when inserted_vote = 'like' then 1 else 0 end,
          dislikes = e.dislikes + case when inserted_vote = 'dislike' then 1 else 0 end
      where e.id = p_doodle_id;
  end if;

  return query
    select e.id, e.likes, e.dislikes, v.kind
    from public.guestbook_entries e
    join public.guestbook_votes v on v.doodle_id = e.id
    where e.id = p_doodle_id and v.voter_hash = p_voter_hash;
end;
$$;

revoke all on function public.cast_doodle_vote(uuid, text, text) from public, anon, authenticated;
grant execute on function public.cast_doodle_vote(uuid, text, text) to service_role;
