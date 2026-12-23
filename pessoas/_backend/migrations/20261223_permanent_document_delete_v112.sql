-- Pessoas 1.1.2: delete an individual trashed document; preserve other versions.
create or replace function hr_private.pessoas_permanent_delete_document(p_document_id uuid,p_confirmation text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.pessoas_documents%rowtype;
begin
 if auth.uid() is null or not hr_private.is_hr_admin() then
  raise exception 'Acesso não autorizado.' using errcode='42501';
 end if;
 if p_confirmation is distinct from 'EXCLUIR' or p_document_id is null then
  raise exception 'Confirmação inválida.' using errcode='22023';
 end if;
 select * into d from public.pessoas_documents where id=p_document_id for update;
 if not found then return jsonb_build_object('deleted',false); end if;
 if d.archived_at is null then raise exception 'Mova o documento para a lixeira antes de excluir definitivamente.' using errcode='22023'; end if;
 if exists(select 1 from public.pessoas_documents where supersedes_id=d.id and employee_id<>d.employee_id) then
  raise exception 'Existem vínculos inconsistentes com outra ficha. Procure o administrador.' using errcode='23514';
 end if;
 -- Preserve successors, including the current version, while removing the obsolete reference.
 update public.pessoas_documents set supersedes_id=null where supersedes_id=d.id and employee_id=d.employee_id;
 -- Storage cleanup is durable and performed through its API, not by deleting storage metadata.
 insert into public.pessoas_pending_file_deletions(object_path) values(d.object_path) on conflict do nothing;
 delete from public.pessoas_documents where id=d.id;
 -- Existing audit trigger records the action and actor without sensitive document content.
 return jsonb_build_object('deleted',true);
end $$;
revoke all on function hr_private.pessoas_permanent_delete_document(uuid,text) from public,anon,authenticated;
grant execute on function hr_private.pessoas_permanent_delete_document(uuid,text) to authenticated;
create or replace function public.pessoas_delete_document(p_document_id uuid,p_confirmation text)
returns jsonb language sql security invoker set search_path='' as $$
 select hr_private.pessoas_permanent_delete_document(p_document_id,p_confirmation)
$$;
revoke all on function public.pessoas_delete_document(uuid,text) from public,anon,authenticated;
grant execute on function public.pessoas_delete_document(uuid,text) to authenticated;
