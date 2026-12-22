-- Pessoas 1.1.1: explicit HR-only deletion with durable Storage cleanup.
create table public.pessoas_pending_file_deletions (
 object_path text primary key,
 queued_at timestamptz not null default now()
);
alter table public.pessoas_pending_file_deletions enable row level security;
revoke all on public.pessoas_pending_file_deletions from public,anon,authenticated;
grant select,delete on public.pessoas_pending_file_deletions to authenticated;
create policy pessoas_pending_file_deletions_hr_read on public.pessoas_pending_file_deletions for select to authenticated using ((select hr_private.is_hr_admin()));
-- A job is acknowledged only after the actual Storage API removed the object.
create policy pessoas_pending_file_deletions_hr_ack on public.pessoas_pending_file_deletions for delete to authenticated
using ((select hr_private.is_hr_admin()) and not exists (
 select 1 from storage.objects o where o.bucket_id='pessoas-private' and o.name=pessoas_pending_file_deletions.object_path
));
create or replace function hr_private.pessoas_permanent_delete(p_employee_id uuid,p_confirmation text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare file_count integer;
begin
 if auth.uid() is null or not hr_private.is_hr_admin() then raise exception 'Acesso não autorizado.' using errcode='42501'; end if;
 if p_confirmation is distinct from 'EXCLUIR' or p_employee_id is null then raise exception 'Confirmação inválida.' using errcode='22023'; end if;
 -- Match admission's lock order: invite first, employee second.
 perform 1 from public.pessoas_invites where employee_id=p_employee_id or target_employee_id=p_employee_id order by id for update;
 perform 1 from public.pessoas_employees where id=p_employee_id for update;
 if not found then return jsonb_build_object('deleted',false,'files',0); end if;
 -- Refuse anomalous cross-employee references rather than deleting somebody else's records.
 if exists(select 1 from public.pessoas_invites where (employee_id=p_employee_id and target_employee_id is not null and target_employee_id<>p_employee_id) or (target_employee_id=p_employee_id and employee_id is not null and employee_id<>p_employee_id))
 or exists(select 1 from public.pessoas_privacy_acceptances a join public.pessoas_invites i on i.id=a.invite_id where (i.employee_id=p_employee_id or i.target_employee_id=p_employee_id) and a.employee_id<>p_employee_id)
 or exists(select 1 from public.pessoas_documents newer join public.pessoas_documents older on older.id=newer.supersedes_id where older.employee_id=p_employee_id and newer.employee_id<>p_employee_id)
 then raise exception 'Existem vínculos inconsistentes com outra ficha. Procure o administrador.' using errcode='23514'; end if;
 -- Queue every active, archived or superseded file before removing metadata.
 insert into public.pessoas_pending_file_deletions(object_path)
 select object_path from public.pessoas_documents where employee_id=p_employee_id on conflict do nothing;
 select count(*) into file_count from public.pessoas_documents where employee_id=p_employee_id;
 delete from public.pessoas_privacy_acceptances where employee_id=p_employee_id;
 delete from public.pessoas_invites where employee_id=p_employee_id or target_employee_id=p_employee_id;
 delete from public.pessoas_health where employee_id=p_employee_id;
 delete from public.pessoas_documents where employee_id=p_employee_id;
 delete from public.pessoas_employees where id=p_employee_id;
 -- Existing activity trigger keeps only the administrative action, random IDs and actor.
 return jsonb_build_object('deleted',true,'files',file_count);
end $$;
revoke all on function hr_private.pessoas_permanent_delete(uuid,text) from public,anon,authenticated;
grant execute on function hr_private.pessoas_permanent_delete(uuid,text) to authenticated;
create or replace function public.pessoas_delete_employee(p_employee_id uuid,p_confirmation text)
returns jsonb language sql security invoker set search_path='' as $$
 select hr_private.pessoas_permanent_delete(p_employee_id,p_confirmation)
$$;
revoke all on function public.pessoas_delete_employee(uuid,text) from public,anon,authenticated;
grant execute on function public.pessoas_delete_employee(uuid,text) to authenticated;
