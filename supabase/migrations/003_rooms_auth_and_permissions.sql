-- Additive migration: keeps all existing lab/project/note data intact.
create type public.room_type as enum ('graduate','senior','project','other');
create type public.room_member_status as enum ('pending','active','removed');

create table public.rooms (
 id uuid primary key default gen_random_uuid(), lab_id uuid not null references public.labs on delete cascade,
 name text not null, description text, type public.room_type not null default 'other', is_public boolean not null default false,
 requires_approval boolean not null default true, created_by uuid not null references public.profiles,
 archived_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.room_members (
 room_id uuid not null references public.rooms on delete cascade, user_id uuid not null references public.profiles on delete cascade,
 status public.room_member_status not null default 'pending', joined_at timestamptz not null default now(), approved_by uuid references public.profiles,
 primary key(room_id,user_id)
);
create table public.room_invitations (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms on delete cascade,
 token_hash text unique not null, code_hash text unique not null, expires_at timestamptz not null,
 max_uses integer not null default 1 check(max_uses>0), used_count integer not null default 0 check(used_count>=0),
 revoked_at timestamptz, created_by uuid not null references public.profiles, created_at timestamptz not null default now()
);
create table public.announcements (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms on delete cascade,
 author_id uuid not null references public.profiles, title text not null, body text not null, created_at timestamptz not null default now()
);
create table public.announcement_reads (
 announcement_id uuid references public.announcements on delete cascade, user_id uuid references public.profiles on delete cascade,
 read_at timestamptz not null default now(), primary key(announcement_id,user_id)
);
create table public.feedback (
 id uuid primary key default gen_random_uuid(), lab_id uuid not null references public.labs on delete cascade,
 room_id uuid references public.rooms on delete cascade, student_id uuid not null references public.profiles,
 professor_id uuid not null references public.profiles, entity_type text, entity_id uuid, body text not null, created_at timestamptz not null default now()
);

alter table public.projects add column if not exists room_id uuid references public.rooms on delete set null;
alter table public.personal_tasks add column if not exists room_id uuid references public.rooms on delete set null;
alter table public.personal_tasks add column if not exists shared_with_professor boolean not null default false;
alter table public.research_notes add column if not exists room_id uuid references public.rooms on delete set null;
alter table public.research_notes add column if not exists shared_with_professor boolean not null default true;
alter table public.research_outputs add column if not exists room_id uuid references public.rooms on delete set null;
alter table public.academic_events add column if not exists room_id uuid references public.rooms on delete set null;

alter table public.rooms enable row level security; alter table public.room_members enable row level security;
alter table public.room_invitations enable row level security; alter table public.announcements enable row level security;
alter table public.announcement_reads enable row level security; alter table public.feedback enable row level security;

create or replace function public.is_room_member(target_room uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from room_members where room_id=target_room and user_id=auth.uid() and status='active')
$$;
create or replace function public.manages_room(target_room uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from rooms r join lab_members lm on lm.lab_id=r.lab_id where r.id=target_room and lm.user_id=auth.uid() and lm.role in ('professor','admin') and lm.approved_at is not null)
$$;

create policy "room members or managers read room" on public.rooms for select using (public.is_room_member(id) or public.has_lab_role(lab_id,array['professor','admin']::public.lab_role[]));
create policy "lab managers create rooms" on public.rooms for insert with check (created_by=auth.uid() and public.has_lab_role(lab_id,array['professor','admin']::public.lab_role[]));
create policy "lab managers update rooms" on public.rooms for update using (public.has_lab_role(lab_id,array['professor','admin']::public.lab_role[]));
create policy "members view same room membership" on public.room_members for select using (user_id=auth.uid() or public.manages_room(room_id));
create policy "managers approve room members" on public.room_members for update using (public.manages_room(room_id));
create policy "managers control invitations" on public.room_invitations for all using (public.manages_room(room_id)) with check (public.manages_room(room_id) and created_by=auth.uid());
create policy "room reads announcements" on public.announcements for select using (public.is_room_member(room_id) or public.manages_room(room_id));
create policy "manager writes announcements" on public.announcements for all using (public.manages_room(room_id)) with check (public.manages_room(room_id) and author_id=auth.uid());
create policy "own announcement reads" on public.announcement_reads for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "feedback participants read" on public.feedback for select using (student_id=auth.uid() or professor_id=auth.uid());
create policy "professor creates feedback" on public.feedback for insert with check (professor_id=auth.uid() and public.has_lab_role(lab_id,array['professor']::public.lab_role[]));

-- Redeem invitations only through a SECURITY DEFINER RPC/Edge Function. Clients never query token hashes.
create or replace function public.redeem_room_invitation(invite_token_hash text) returns uuid language plpgsql security definer set search_path=public as $$
declare inv room_invitations; target rooms;
begin
 select * into inv from room_invitations where token_hash=invite_token_hash for update;
 if inv.id is null or inv.revoked_at is not null or inv.expires_at<=now() or inv.used_count>=inv.max_uses then raise exception 'invalid invitation'; end if;
 select * into target from rooms where id=inv.room_id and archived_at is null;
 if target.id is null then raise exception 'room unavailable'; end if;
 insert into room_members(room_id,user_id,status) values(inv.room_id,auth.uid(),case when target.requires_approval then 'pending'::room_member_status else 'active'::room_member_status end)
 on conflict(room_id,user_id) do nothing;
 update room_invitations set used_count=used_count+1 where id=inv.id;
 return inv.room_id;
end $$;
revoke all on function public.redeem_room_invitation(text) from public,anon,authenticated;
grant execute on function public.redeem_room_invitation(text) to authenticated;
