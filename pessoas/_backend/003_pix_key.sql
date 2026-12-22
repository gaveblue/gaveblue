alter table public.pessoas_employees add column pix_type text, add column pix_key text;
alter table public.pessoas_employees add constraint pessoas_pix_pair check ((pix_type is null and pix_key is null) or (pix_type is not null and pix_type in ('cpf','phone','email','random') and pix_key is not null and length(trim(pix_key)) between 1 and 254));
CREATE OR REPLACE FUNCTION public.pessoas_submit_admission(p_hash text, p_employee jsonb, p_file jsonb DEFAULT NULL::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare i public.pessoas_invites%rowtype; e uuid;
begin
 select * into i from public.pessoas_invites where token_hash=p_hash for update;
 if not found or i.used_at is not null or i.revoked_at is not null or i.expires_at<=now() then
  raise exception 'Convite inválido ou encerrado' using errcode='P0001';
 end if;
 insert into public.pessoas_employees
 (name,cpf,birth_date,document_type,document_number,issuer,issue_date,email,phone,address,city,state,zip,salary_method,bank_code,bank_name,account_type,agency,account_number,pix_type,pix_key,admission_submitted_at,term_version,acknowledged_at)
 values (p_employee->>'name',p_employee->>'cpf',(p_employee->>'birth_date')::date,p_employee->>'document_type',p_employee->>'document_number',p_employee->>'issuer',(p_employee->>'issue_date')::date,p_employee->>'email',p_employee->>'phone',p_employee->>'address',p_employee->>'city',p_employee->>'state',p_employee->>'zip',p_employee->>'salary_method',p_employee->>'bank_code',p_employee->>'bank_name',p_employee->>'account_type',p_employee->>'agency',p_employee->>'account_number',p_employee->>'pix_type',p_employee->>'pix_key',now(),case when p_employee->>'term_version'='admissao-v2' then 'admissao-v2' else 'admissao-v1' end,now())
 returning id into e;
 if p_file is not null then
 insert into public.pessoas_documents(employee_id,category,object_path,original_name,mime_type,size_bytes) values(e,'Documento pessoal',p_file->>'object_path',p_file->>'original_name',p_file->>'mime_type',(p_file->>'size_bytes')::bigint);
 end if;
 update public.pessoas_invites set used_at=now(),employee_id=e where id=i.id;
 return e;
end $function$;
revoke all on function public.pessoas_submit_admission(text,jsonb,jsonb) from PUBLIC,anon,authenticated;
grant execute on function public.pessoas_submit_admission(text,jsonb,jsonb) to service_role;