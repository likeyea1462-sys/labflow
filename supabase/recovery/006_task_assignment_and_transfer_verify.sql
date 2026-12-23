-- Read-only verification after 006 repair.
select table_name,column_name,data_type,udt_name,is_nullable,column_default
from information_schema.columns
where table_schema='public' and table_name in ('task_assignments','task_transfer_requests','task_transfer_history')
order by table_name,ordinal_position;

select column_name,data_type,udt_name,is_nullable,column_default
from information_schema.columns
where table_schema='public' and table_name='personal_tasks' and column_name='project_task_id';

select c.relname as table_name,c.relrowsecurity as rls_enabled
from pg_class c where c.oid in ('public.task_assignments'::regclass,'public.task_transfer_requests'::regclass,'public.task_transfer_history'::regclass)
order by c.relname;

select tablename,policyname,permissive,roles,cmd,qual,with_check
from pg_policies
where schemaname='public' and tablename in ('task_assignments','task_transfer_requests','task_transfer_history','notifications')
 and policyname in ('project participants read assignments','participants read transfers','requester creates transfer','participants read transfer history','own notifications insert')
order by tablename,policyname;

select tablename,indexname,indexdef from pg_indexes
where schemaname='public' and indexname in ('personal_tasks_project_task_id_key','one_open_transfer_per_task','one_open_swap_per_task')
order by indexname;

select p.oid::regprocedure as function_signature,p.prosecdef as security_definer,
 has_function_privilege('anon',p.oid,'execute') as anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('respond_task_transfer','review_task_transfer')
order by p.proname;

select t.typname,e.enumsortorder,e.enumlabel
from pg_type t join pg_enum e on e.enumtypid=t.oid join pg_namespace n on n.oid=t.typnamespace
where n.nspname='public' and t.typname in ('transfer_type','peer_response','professor_decision')
order by t.typname,e.enumsortorder;

select
 (select count(*) from public.task_assignments) as assignment_rows,
 (select count(*) from public.task_transfer_requests) as transfer_request_rows,
 (select count(*) from public.task_transfer_history) as transfer_history_rows;

-- Must return zero rows before any transfer approval is attempted.
select a.task_id,a.student_id,a.version
from public.task_assignments a
left join public.personal_tasks pt on pt.project_task_id=a.task_id
where pt.id is null;

select tgname,pg_get_triggerdef(oid) as definition
from pg_trigger
where tgrelid='public.personal_tasks'::regclass and tgname='personal_task_link_guard';
