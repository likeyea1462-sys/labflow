-- Additive interaction/synchronization schema. Existing rows are preserved.
alter table public.personal_tasks add column if not exists progress smallint not null default 0 check(progress between 0 and 100);
alter table public.personal_tasks add column if not exists archived_at timestamptz;
alter table public.personal_tasks add column if not exists attachment_path text;
alter table public.projects add column if not exists archived_at timestamptz;
alter table public.research_notes add column if not exists archived_at timestamptz;

create table public.comments (
 id uuid primary key default gen_random_uuid(), lab_id uuid not null references public.labs on delete cascade,
 room_id uuid references public.rooms on delete cascade, entity_type text not null check(entity_type in ('project','task','note','output','portfolio')),
 entity_id uuid not null, author_id uuid not null references public.profiles, parent_id uuid references public.comments on delete cascade,
 body text not null check(length(trim(body))>0), created_at timestamptz not null default now(), updated_at timestamptz, deleted_at timestamptz
);
create table public.progress_history (
 id bigint generated always as identity primary key, lab_id uuid not null references public.labs on delete cascade,
 room_id uuid references public.rooms on delete cascade, entity_type text not null check(entity_type in ('project','task')),
 entity_id uuid not null, changed_by uuid not null references public.profiles, previous_value smallint not null,
 value smallint not null check(value between 0 and 100), created_at timestamptz not null default now()
);
alter table public.notifications add column if not exists route text;
alter table public.notifications add column if not exists entity_type text;
alter table public.notifications add column if not exists entity_id uuid;

alter table public.comments enable row level security; alter table public.progress_history enable row level security;
create or replace function public.can_access_entity(target_type text,target_id uuid) returns boolean language plpgsql stable security definer set search_path=public as $$
begin
 if target_type='task' then return exists(select 1 from personal_tasks t where t.id=target_id and (t.owner_id=auth.uid() or t.assigned_by=auth.uid() or (t.shared_with_professor and public.has_lab_role(t.lab_id,array['professor','admin']::lab_role[])))); end if;
 if target_type='project' then return exists(select 1 from projects p where p.id=target_id and public.is_lab_member(p.lab_id)); end if;
 if target_type='note' then return exists(select 1 from research_notes n where n.id=target_id and (n.author_id=auth.uid() or (n.shared_with_professor and public.has_lab_role(n.lab_id,array['professor','admin']::lab_role[])))); end if;
 if target_type='output' then return exists(select 1 from research_outputs o where o.id=target_id and public.is_lab_member(o.lab_id)); end if;
 if target_type='portfolio' then return exists(select 1 from portfolio_items p where p.id=target_id and (p.owner_id=auth.uid() or (p.is_public and public.is_lab_member(p.lab_id)))); end if;
 return false;
end $$;
create policy "authorized users read comments" on public.comments for select using (deleted_at is null and public.can_access_entity(entity_type,entity_id));
create policy "authorized users create comments" on public.comments for insert with check (author_id=auth.uid() and public.can_access_entity(entity_type,entity_id));
create policy "authors update comments" on public.comments for update using (author_id=auth.uid()) with check (author_id=auth.uid());
create policy "authorized users read progress" on public.progress_history for select using (public.can_access_entity(entity_type,entity_id));
create policy "authorized users add progress" on public.progress_history for insert with check (changed_by=auth.uid() and public.can_access_entity(entity_type,entity_id));

create or replace function public.set_task_progress(target_task uuid,new_progress smallint) returns public.personal_tasks language plpgsql security definer set search_path=public as $$
declare old_task personal_tasks; updated personal_tasks;
begin
 if new_progress<0 or new_progress>100 then raise exception 'progress out of range'; end if;
 select * into old_task from personal_tasks where id=target_task for update;
 if old_task.owner_id<>auth.uid() then raise exception 'permission denied'; end if;
 update personal_tasks set progress=new_progress,status=case when new_progress=100 then 'completed'::personal_task_status when new_progress=0 then 'planned'::personal_task_status else 'in_progress'::personal_task_status end,updated_at=now() where id=target_task returning * into updated;
 insert into progress_history(lab_id,room_id,entity_type,entity_id,changed_by,previous_value,value) values(old_task.lab_id,old_task.room_id,'task',target_task,auth.uid(),old_task.progress,new_progress);
 return updated;
end $$;
revoke all on function public.set_task_progress(uuid,smallint) from public,anon,authenticated;
grant execute on function public.set_task_progress(uuid,smallint) to authenticated;

do $$ begin alter publication supabase_realtime add table public.personal_tasks; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.comments; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.notifications; exception when duplicate_object then null; end $$;
