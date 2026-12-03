create table public.store_status (
  id boolean primary key default true check (id),
  ordering_open boolean not null default false,
  closed_message text not null default '' check (char_length(closed_message) <= 160),
  updated_at timestamptz not null default now()
);

insert into public.store_status (id, ordering_open, closed_message)
values (true, false, '')
on conflict (id) do nothing;

alter table public.store_status enable row level security;

revoke all on public.store_status from anon, authenticated;
grant select on public.store_status to anon, authenticated;
grant select, insert, update on public.store_status to service_role;

create policy "Read store status" on public.store_status
  for select to anon, authenticated using (true);

create function public.set_store_status(is_open boolean, note text default '')
returns public.store_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  cleaned text := left(btrim(coalesce(note, '')), 160);
  result public.store_status;
begin
  if not exists (select 1 from public.staff where user_id = auth.uid()) then
    raise insufficient_privilege using message = 'Staff access required';
  end if;
  insert into public.store_status (id, ordering_open, closed_message, updated_at)
  values (true, coalesce(is_open, false), cleaned, now())
  on conflict (id) do update
    set ordering_open = excluded.ordering_open,
        closed_message = excluded.closed_message,
        updated_at = now()
  returning * into result;
  return result;
end;
$$;

revoke all on function public.set_store_status(boolean, text) from public, anon;
grant execute on function public.set_store_status(boolean, text) to authenticated;
