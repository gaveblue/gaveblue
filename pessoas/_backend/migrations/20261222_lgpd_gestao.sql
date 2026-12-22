create table public.pessoas_privacy_acceptances (
 invite_id uuid primary key references public.pessoas_invites(id),
 employee_id uuid not null references public.pessoas_employees(id),
 notice_version text not null check (length(notice_version) between 1 and 50),
 term_version text not null check (length(term_version) between 1 and 50),
 accepted_at timestamptz not null default now()
);
create index pessoas_privacy_acceptances_employee_idx on public.pessoas_privacy_acceptances(employee_id,accepted_at desc);
alter table public.pessoas_privacy_acceptances enable row level security;
revoke all on public.pessoas_privacy_acceptances from public,anon,authenticated;
grant select on public.pessoas_privacy_acceptances to authenticated;
grant select,insert on public.pessoas_privacy_acceptances to service_role;
create policy pessoas_privacy_acceptances_admin_select on public.pessoas_privacy_acceptances for select to authenticated using ((select hr_private.is_hr_admin()));
CREATE OR REPLACE FUNCTION public.pessoas_submit_admission(p_hash text, p_employee jsonb, p_file jsonb DEFAULT NULL::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare i public.pessoas_invites%rowtype; e uuid; t text; 
begin
 select * into i from public.pessoas_invites where token_hash=p_hash for update;
 if not found or i.used_at is not null or i.revoked_at is not null or i.expires_at<=now() then
  raise exception 'Convite inválido ou encerrado' using errcode='P0001';
 end if;
 if p_employee->>'term_version' is distinct from 'cadastro-v4' or p_employee->>'privacy_notice_version' is distinct from 'lgpd-v1' or p_employee->>'privacy_ack' is distinct from 'true' then
  raise exception 'Ciência de privacidade necessária' using errcode='P0004';
 end if;
 t:='cadastro-v4';
 if i.target_employee_id is not null then
   update public.pessoas_employees set
     name=p_employee->>'name',birth_date=(p_employee->>'birth_date')::date,document_type=p_employee->>'document_type',document_number=p_employee->>'document_number',issuer=p_employee->>'issuer',issue_date=(p_employee->>'issue_date')::date,email=p_employee->>'email',phone=p_employee->>'phone',
     marital_status=coalesce(p_employee->>'marital_status',marital_status),address=coalesce(p_employee->>'address',address),city=coalesce(p_employee->>'city',city),state=coalesce(p_employee->>'state',state),zip=coalesce(p_employee->>'zip',zip),
     salary_method=p_employee->>'salary_method',bank_code=p_employee->>'bank_code',bank_name=p_employee->>'bank_name',account_type=p_employee->>'account_type',agency=p_employee->>'agency',account_number=p_employee->>'account_number',
     pix_type=coalesce(p_employee->>'pix_type',pix_type),pix_key=coalesce(p_employee->>'pix_key',pix_key),term_version=t,acknowledged_at=now(),last_profile_submission_at=now(),review_state='Pendente',reviewed_at=null,updated_at=now()
   where id=i.target_employee_id and cpf=p_employee->>'cpf' returning id into e;
   if e is null then raise exception 'Cadastro não corresponde ao convite' using errcode='P0002'; end if;
 else
   insert into public.pessoas_employees
   (name,cpf,birth_date,document_type,document_number,issuer,issue_date,email,phone,address,city,state,zip,marital_status,salary_method,bank_code,bank_name,account_type,agency,account_number,pix_type,pix_key,admission_submitted_at,last_profile_submission_at,term_version,acknowledged_at)
   values (p_employee->>'name',p_employee->>'cpf',(p_employee->>'birth_date')::date,p_employee->>'document_type',p_employee->>'document_number',p_employee->>'issuer',(p_employee->>'issue_date')::date,p_employee->>'email',p_employee->>'phone',p_employee->>'address',p_employee->>'city',p_employee->>'state',p_employee->>'zip',p_employee->>'marital_status',p_employee->>'salary_method',p_employee->>'bank_code',p_employee->>'bank_name',p_employee->>'account_type',p_employee->>'agency',p_employee->>'account_number',p_employee->>'pix_type',p_employee->>'pix_key',now(),now(),t,now()) returning id into e;
 end if;
 if p_file is not null then
  insert into public.pessoas_documents(employee_id,category,object_path,original_name,mime_type,size_bytes) values(e,'Documento pessoal',p_file->>'object_path',p_file->>'original_name',p_file->>'mime_type',(p_file->>'size_bytes')::bigint);
 end if;
 if p_employee->>'sus_card' is not null or p_employee->>'blood_type' is not null or p_employee->>'emergency_notes' is not null then
   if p_employee->>'health_ack' is distinct from 'true' then raise exception 'Ciência de saúde necessária' using errcode='P0003'; end if;
   insert into public.pessoas_health(employee_id,sus_card,blood_type,emergency_notes,health_ack_at,health_notice_version)
   values(e,p_employee->>'sus_card',p_employee->>'blood_type',p_employee->>'emergency_notes',now(),'saude-v2')
   on conflict(employee_id) do update set
    sus_card=coalesce(excluded.sus_card,public.pessoas_health.sus_card),blood_type=coalesce(excluded.blood_type,public.pessoas_health.blood_type),emergency_notes=coalesce(excluded.emergency_notes,public.pessoas_health.emergency_notes),health_ack_at=now(),health_notice_version='saude-v2',updated_at=now();
 end if;
 insert into public.pessoas_privacy_acceptances(invite_id,employee_id,notice_version,term_version,accepted_at)
 values(i.id,e,'lgpd-v1',t,now());
 update public.pessoas_invites set used_at=now(),employee_id=e where id=i.id;
 return e;
end $function$;
revoke all on function public.pessoas_submit_admission(text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.pessoas_submit_admission(text,jsonb,jsonb) to service_role;
grant delete on public.pessoas_invites to authenticated;
create policy pessoas_invites_admin_delete_unused on public.pessoas_invites for delete to authenticated using ((select hr_private.is_hr_admin()) and used_at is null and employee_id is null);
grant delete on public.pessoas_employees to authenticated;
create policy pessoas_employees_admin_delete_empty on public.pessoas_employees for delete to authenticated using (
 (select hr_private.is_hr_admin())
 and admission_submitted_at is null and last_profile_submission_at is null and acknowledged_at is null
 and not exists (select 1 from public.pessoas_invites i where i.employee_id=pessoas_employees.id or i.target_employee_id=pessoas_employees.id)
 and not exists (select 1 from public.pessoas_documents d where d.employee_id=pessoas_employees.id)
 and not exists (select 1 from public.pessoas_health h where h.employee_id=pessoas_employees.id)
 and not exists (select 1 from public.pessoas_privacy_acceptances p where p.employee_id=pessoas_employees.id)
);
