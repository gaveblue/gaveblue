
alter table public.pessoas_employees
 add column marital_status text check (marital_status in ('Solteiro(a)','Casado(a)','União estável','Divorciado(a)','Separado(a)','Viúvo(a)')),
 add column review_state text not null default 'Pendente' check(review_state in ('Pendente','Conferido')),
 add column last_profile_submission_at timestamptz,
 add column reviewed_at timestamptz;
alter table public.pessoas_invites add column target_employee_id uuid references public.pessoas_employees(id);
create index pessoas_invites_target_employee_idx on public.pessoas_invites(target_employee_id);
create table public.pessoas_health (
 employee_id uuid primary key references public.pessoas_employees(id),
 sus_card text check(sus_card is null or sus_card ~ '^[0-9]{15}$'),
 blood_type text check(blood_type in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
 emergency_notes text check(emergency_notes is null or length(emergency_notes)<=500),
 health_ack_at timestamptz,
 health_notice_version text,
 updated_at timestamptz not null default now()
);
alter table public.pessoas_health enable row level security;
revoke all on public.pessoas_health from PUBLIC,anon,authenticated;
grant select,insert,update on public.pessoas_health to authenticated,service_role;
create policy pessoas_health_admin_select on public.pessoas_health for select to authenticated using ((select hr_private.is_hr_admin()));
create policy pessoas_health_admin_insert on public.pessoas_health for insert to authenticated with check ((select hr_private.is_hr_admin()));
create policy pessoas_health_admin_update on public.pessoas_health for update to authenticated using ((select hr_private.is_hr_admin())) with check ((select hr_private.is_hr_admin()));
create or replace function public.pessoas_submit_admission(p_hash text,p_employee jsonb,p_file jsonb default null)
returns uuid language plpgsql security invoker set search_path='' as $$
declare i public.pessoas_invites%rowtype; e uuid; t text; 
begin
 select * into i from public.pessoas_invites where token_hash=p_hash for update;
 if not found or i.used_at is not null or i.revoked_at is not null or i.expires_at<=now() then
  raise exception 'Convite inválido ou encerrado' using errcode='P0001';
 end if;
 t:=case when p_employee->>'term_version'='cadastro-v3' then 'cadastro-v3' when p_employee->>'term_version'='admissao-v2' then 'admissao-v2' else 'admissao-v1' end;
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
   values(e,p_employee->>'sus_card',p_employee->>'blood_type',p_employee->>'emergency_notes',now(),'saude-v1')
   on conflict(employee_id) do update set
    sus_card=coalesce(excluded.sus_card,public.pessoas_health.sus_card),blood_type=coalesce(excluded.blood_type,public.pessoas_health.blood_type),emergency_notes=coalesce(excluded.emergency_notes,public.pessoas_health.emergency_notes),health_ack_at=now(),health_notice_version='saude-v1',updated_at=now();
 end if;
 update public.pessoas_invites set used_at=now(),employee_id=e where id=i.id;
 return e;
end $$;
revoke all on function public.pessoas_submit_admission(text,jsonb,jsonb) from PUBLIC,anon,authenticated;
grant execute on function public.pessoas_submit_admission(text,jsonb,jsonb) to service_role;
