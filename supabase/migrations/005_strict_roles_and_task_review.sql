-- Strict task ownership and review workflow. Additive: existing rows are preserved.
-- The DROP statements below replace only named trigger/policy definitions.
-- No table, column, or row is deleted. Keep this migration atomic so a failed
-- replacement restores the previous trigger and policies automatically.
begin;

do $$ begin
 create type public.task_review_status as enum ('pending','changes_requested','approved');
exception when duplicate_object then null; end $$;

alter table public.personal_tasks add column if not exists progress_updated_by uuid references public.profiles;
alter table public.personal_tasks add column if not exists progress_updated_at timestamptz;
alter table public.personal_tasks add column if not exists review_status public.task_review_status not null default 'pending';
alter table public.personal_tasks add column if not exists submitted_at timestamptz;
alter table public.personal_tasks add column if not exists reviewed_by uuid references public.profiles;
alter table public.personal_tasks add column if not exists reviewed_at timestamptz;

-- owner_id is the canonical assigned_to user. assigned_by remains the task creator.
create or replace function public.enforce_personal_task_roles() returns trigger
language plpgsql security definer set search_path=public as $$
declare actor uuid := auth.uid();
begin
 if actor is null then raise exception 'authentication required'; end if;

 -- Assigned ownership is changed only by the assignment/transfer RPCs, which set
 -- this transaction-local flag after performing their own role/version checks.
 if new.owner_id is distinct from old.owner_id
    and coalesce(current_setting('app.assignment_owner_change',true),'')<>'on' then
   raise exception 'task owner can only be changed by an approved assignment transaction';
 end if;

 if new.progress is distinct from old.progress
    or new.progress_updated_by is distinct from old.progress_updated_by
    or new.progress_updated_at is distinct from old.progress_updated_at then
   if actor <> old.owner_id or public.has_lab_role(old.lab_id,array['professor','admin']::public.lab_role[]) then
     raise exception 'only the assigned student can change progress';
   end if;
   if new.progress_updated_by is distinct from actor then raise exception 'invalid progress actor'; end if;
 end if;

 if new.review_status is distinct from old.review_status
    or new.reviewed_by is distinct from old.reviewed_by
    or new.reviewed_at is distinct from old.reviewed_at then
   if actor is distinct from old.assigned_by
      or not public.has_lab_role(old.lab_id,array['professor']::public.lab_role[]) then
     raise exception 'only the assigning professor can review';
   end if;
 end if;

 if old.assigned_by is not null and (
    new.title is distinct from old.title or new.description is distinct from old.description
    or new.priority is distinct from old.priority or new.starts_on is distinct from old.starts_on
    or new.due_on is distinct from old.due_on or new.owner_id is distinct from old.owner_id
    or new.assigned_by is distinct from old.assigned_by or new.lab_id is distinct from old.lab_id
    or new.project_id is distinct from old.project_id or new.room_id is distinct from old.room_id) then
   if actor is distinct from old.assigned_by
      or not public.has_lab_role(old.lab_id,array['professor']::public.lab_role[]) then
     raise exception 'only the assigning professor can edit task management fields';
   end if;
 end if;
 return new;
end $$;

drop trigger if exists personal_task_role_guard on public.personal_tasks;
create trigger personal_task_role_guard before update on public.personal_tasks
for each row execute function public.enforce_personal_task_roles();

drop policy if exists "assigning professor manages tasks" on public.personal_tasks;
create policy "assigning professor manages tasks" on public.personal_tasks for update
using (assigned_by=auth.uid() and public.has_lab_role(lab_id,array['professor']::public.lab_role[]))
with check (assigned_by=auth.uid() and public.has_lab_role(lab_id,array['professor']::public.lab_role[]));

-- Replace the broad FOR ALL owner policy from 002. Assigned tasks cannot be
-- edited/deleted directly by students; progress goes through set_task_progress.
drop policy if exists "student edits personal tasks" on public.personal_tasks;
create policy "student creates own unassigned task" on public.personal_tasks for insert
with check(owner_id=auth.uid() and assigned_by is null and public.is_lab_member(lab_id));
create policy "student updates own unassigned task" on public.personal_tasks for update
using(owner_id=auth.uid() and assigned_by is null)
with check(owner_id=auth.uid() and assigned_by is null and public.is_lab_member(lab_id));
create policy "student deletes own unassigned task" on public.personal_tasks for delete
using(owner_id=auth.uid() and assigned_by is null);

create or replace function public.set_task_progress(target_task uuid,new_progress smallint)
returns public.personal_tasks language plpgsql security definer set search_path=public as $$
declare old_task personal_tasks; updated personal_tasks;
begin
 if new_progress<0 or new_progress>100 then raise exception 'progress out of range'; end if;
 select * into old_task from personal_tasks where id=target_task for update;
 if old_task.id is null then raise exception 'task not found'; end if;
 if old_task.owner_id<>auth.uid() or public.has_lab_role(old_task.lab_id,array['professor','admin']::public.lab_role[]) then
   raise exception 'only the assigned student can change progress';
 end if;
 update personal_tasks set progress=new_progress,
   status=case when new_progress=100 then 'completed'::personal_task_status when new_progress=0 then 'planned'::personal_task_status else 'in_progress'::personal_task_status end,
   progress_updated_by=auth.uid(),progress_updated_at=now(),updated_at=now()
 where id=target_task returning * into updated;
 insert into progress_history(lab_id,room_id,entity_type,entity_id,changed_by,previous_value,value)
 values(old_task.lab_id,old_task.room_id,'task',target_task,auth.uid(),old_task.progress,new_progress);
 return updated;
end $$;

create or replace function public.request_task_review(target_task uuid)
returns public.personal_tasks language plpgsql security definer set search_path=public as $$
declare updated personal_tasks;
begin
 update personal_tasks set submitted_at=now(),review_status='pending',updated_at=now()
 where id=target_task and owner_id=auth.uid() and progress=100
 returning * into updated;
 if updated.id is null then raise exception 'only the assigned student can submit a 100%% task'; end if;
 return updated;
end $$;

create or replace function public.review_task(target_task uuid,new_review public.task_review_status,feedback text default null)
returns public.personal_tasks language plpgsql security definer set search_path=public as $$
declare updated personal_tasks;
begin
 if new_review not in ('changes_requested','approved') then raise exception 'invalid review decision'; end if;
 update personal_tasks set review_status=new_review,reviewed_by=auth.uid(),reviewed_at=now(),
   professor_feedback=coalesce(feedback,professor_feedback),
   status=case when new_review='approved' then 'completed'::personal_task_status else 'in_progress'::personal_task_status end,
   updated_at=now()
 where id=target_task and assigned_by=auth.uid() and submitted_at is not null
   and public.has_lab_role(lab_id,array['professor']::public.lab_role[])
 returning * into updated;
 if updated.id is null then raise exception 'only the assigning professor can review a submitted task'; end if;
 return updated;
end $$;

revoke all on function public.request_task_review(uuid) from public,anon,authenticated;
revoke all on function public.review_task(uuid,public.task_review_status,text) from public,anon,authenticated;
grant execute on function public.request_task_review(uuid) to authenticated;
grant execute on function public.review_task(uuid,public.task_review_status,text) to authenticated;

commit;
