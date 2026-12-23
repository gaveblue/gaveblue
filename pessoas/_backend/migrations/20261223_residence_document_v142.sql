-- Extend the existing private document category without changing existing records.
alter table public.pessoas_documents drop constraint pessoas_documents_category_check;
alter table public.pessoas_documents add constraint pessoas_documents_category_check
 check (category in ('Salário','13º salário','Férias','Documento pessoal','Comprovante de residência','Admissão','Outros'));

-- Reuse the verified registration transaction and its single-use invite lock.
-- Failure to insert the residence record rolls back the entire submission.
create function public.pessoas_submit_admission_v142(
 p_hash text, p_employee jsonb, p_file jsonb, p_residence jsonb
) returns uuid
language plpgsql security invoker set search_path=''
as $$
declare e uuid;
begin
 if jsonb_typeof(p_residence) is distinct from 'object'
    or coalesce(p_residence->>'object_path','') !~ '^admissions/[0-9a-f-]{36}\.(pdf|jpg|png)$'
    or nullif(btrim(p_residence->>'original_name'),'') is null
    or coalesce(p_residence->>'mime_type','') not in ('application/pdf','image/jpeg','image/png')
    or coalesce(p_residence->>'size_bytes','') !~ '^[0-9]{1,8}$'
    or (p_file is not null and p_file->>'object_path'=p_residence->>'object_path')
 then raise exception 'Comprovante de residência obrigatório ou inválido' using errcode='P0005';
 end if;
 if (p_residence->>'size_bytes')::bigint not between 1 and 10485760 then
  raise exception 'Comprovante de residência inválido' using errcode='P0005';
 end if;
 e:=public.pessoas_submit_admission(p_hash,p_employee,p_file);
 insert into public.pessoas_documents(employee_id,category,description,object_path,original_name,mime_type,size_bytes)
 values(e,'Comprovante de residência','Comprovante enviado na atualização cadastral',p_residence->>'object_path',p_residence->>'original_name',p_residence->>'mime_type',(p_residence->>'size_bytes')::bigint);
 return e;
end $$;
revoke all on function public.pessoas_submit_admission_v142(text,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.pessoas_submit_admission_v142(text,jsonb,jsonb,jsonb) to service_role;
