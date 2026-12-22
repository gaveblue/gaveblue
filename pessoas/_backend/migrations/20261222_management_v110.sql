-- Pessoas 1.1.0: document versioning, immutable activity, CPF and archive safeguards
alter table public.pessoas_documents add column if not exists archived_at timestamptz;
alter table public.pessoas_documents add column if not exists archive_reason text;
alter table public.pessoas_documents add column if not exists supersedes_id uuid references public.pessoas_documents(id);
create index if not exists pessoas_documents_active_idx on public.pessoas_documents(employee_id,created_at desc) where archived_at is null;
create index if not exists pessoas_documents_supersedes_idx on public.pessoas_documents(supersedes_id) where supersedes_id is not null;

create table public.pessoas_activity (
 id uuid primary key default gen_random_uuid(),
 employee_id uuid,
 entity_id uuid not null,
 entity text not null check (entity in ('Cadastro','Documento','Saúde','Link','Privacidade')),
 action text not null,
 fields text[] not null default '{}',
 actor_id uuid,
 actor_label text not null,
 happened_at timestamptz not null default now()
);
create index pessoas_activity_time_idx on public.pessoas_activity(happened_at desc);
create index pessoas_activity_employee_idx on public.pessoas_activity(employee_id,happened_at desc);
alter table public.pessoas_activity enable row level security;
revoke all on public.pessoas_activity from public,anon,authenticated;
grant select on public.pessoas_activity to authenticated;
create policy pessoas_activity_hr_read on public.pessoas_activity for select to authenticated using ((select hr_private.is_hr_admin()));

create or replace function hr_private.pessoas_log_activity() returns trigger
language plpgsql security definer set search_path='' as $$
declare b jsonb; a jsonb; r jsonb; emp uuid; ent uuid; kind text; action_name text; keys text[]; actor uuid; actor_email text;
begin
 b:=case when TG_OP='INSERT' then '{}'::jsonb else to_jsonb(OLD) end;
 a:=case when TG_OP='DELETE' then '{}'::jsonb else to_jsonb(NEW) end;
 r:=case when TG_OP='DELETE' then b else a end;
 actor:=auth.uid();
 if actor is not null then select email into actor_email from auth.users where id=actor; end if;
 case TG_TABLE_NAME
 when 'pessoas_employees' then
   kind:='Cadastro'; ent:=(r->>'id')::uuid; emp:=ent;
   action_name:=case when TG_OP='INSERT' then 'Criou cadastro' when TG_OP='DELETE' then 'Excluiu cadastro' when b->>'employment_status' is distinct from a->>'employment_status' then case when a->>'employment_status'='Arquivado' then 'Arquivou colaborador' when b->>'employment_status'='Arquivado' then 'Reativou colaborador' else 'Alterou situação funcional' end when b->>'review_state' is distinct from a->>'review_state' then case when a->>'review_state'='Conferido' then 'Conferiu ficha' else 'Reabriu conferência' end when b->>'last_profile_submission_at' is distinct from a->>'last_profile_submission_at' then 'Recebeu atualização cadastral' else 'Alterou ficha' end;
 when 'pessoas_documents' then
   kind:='Documento'; ent:=(r->>'id')::uuid; emp:=(r->>'employee_id')::uuid;
   action_name:=case when TG_OP='INSERT' then case when r->>'supersedes_id' is not null then 'Anexou nova versão' else 'Anexou documento' end when TG_OP='DELETE' then 'Excluiu documento' when b->>'archived_at' is null and a->>'archived_at' is not null then case when a->>'archive_reason'='Substituído' then 'Arquivou versão anterior' else 'Moveu documento para lixeira' end when b->>'archived_at' is not null and a->>'archived_at' is null then 'Restaurou documento' else 'Alterou documento' end;
 when 'pessoas_health' then
   kind:='Saúde'; emp:=(r->>'employee_id')::uuid; ent:=emp; action_name:='Atualizou informações restritas';
 when 'pessoas_invites' then
   kind:='Link'; ent:=(r->>'id')::uuid; emp:=coalesce((r->>'employee_id')::uuid,(r->>'target_employee_id')::uuid);
   action_name:=case when TG_OP='INSERT' then 'Gerou link' when TG_OP='DELETE' then 'Excluiu link' when b->>'used_at' is null and a->>'used_at' is not null then 'Recebeu formulário' when b->>'revoked_at' is null and a->>'revoked_at' is not null then 'Revogou link' else 'Alterou link' end;
 when 'pessoas_privacy_acceptances' then
   kind:='Privacidade'; ent:=(r->>'invite_id')::uuid; emp:=(r->>'employee_id')::uuid; action_name:='Registrou ciência eletrônica';
 else return null;
 end case;
 -- Log only field names, never sensitive values, document names, tokens or medical details.
 if TG_OP='UPDATE' and kind='Cadastro' then
   select coalesce(array_agg(k order by k),'{}') into keys
   from jsonb_object_keys(a) k where k not in ('updated_at','created_at') and a->k is distinct from b->k;
   if cardinality(keys)=0 then return null; end if;
 else keys:='{}'; end if;
 insert into public.pessoas_activity(employee_id,entity_id,entity,action,fields,actor_id,actor_label)
 values(emp,ent,kind,action_name,keys,actor,coalesce(actor_email,case when kind='Privacidade' or action_name in ('Recebeu formulário','Recebeu atualização cadastral') then 'Formulário do colaborador' else 'Sistema' end));
 return null;
end $$;
revoke all on function hr_private.pessoas_log_activity() from public,anon,authenticated;

create trigger pessoas_activity_employees after insert or update or delete on public.pessoas_employees for each row execute function hr_private.pessoas_log_activity();
create trigger pessoas_activity_documents after insert or update or delete on public.pessoas_documents for each row execute function hr_private.pessoas_log_activity();
create trigger pessoas_activity_health after insert or update on public.pessoas_health for each row execute function hr_private.pessoas_log_activity();
create trigger pessoas_activity_invites after insert or update or delete on public.pessoas_invites for each row execute function hr_private.pessoas_log_activity();
create trigger pessoas_activity_privacy after insert on public.pessoas_privacy_acceptances for each row execute function hr_private.pessoas_log_activity();

create or replace function hr_private.pessoas_validate_cpf() returns trigger language plpgsql set search_path='' as $$
declare k int; j int; s int; d int;
begin
 if TG_OP='UPDATE' and NEW.cpf is not distinct from OLD.cpf then return NEW; end if;
 if NEW.cpf is null or NEW.cpf !~ '^[0-9]{11}$' or NEW.cpf ~ '^([0-9])\1{10}$' then raise exception 'CPF inválido. Confira os 11 dígitos.' using errcode='23514'; end if;
 for k in 9..10 loop
   s:=0; for j in 0..k-1 loop s:=s+substring(NEW.cpf,j+1,1)::int*(k+1-j); end loop;
   d:=((s*10)%11)%10;
   if d<>substring(NEW.cpf,k+1,1)::int then raise exception 'CPF inválido. Confira os dígitos verificadores.' using errcode='23514'; end if;
 end loop;
 return NEW;
end $$;
create trigger pessoas_validate_cpf before insert or update of cpf on public.pessoas_employees for each row execute function hr_private.pessoas_validate_cpf();

create or replace function hr_private.pessoas_check_invite_target() returns trigger language plpgsql set search_path='' as $$
declare state text;
begin
 if NEW.target_employee_id is not null then
   select employment_status into state from public.pessoas_employees where id=NEW.target_employee_id for share;
   if not found or state='Arquivado' then raise exception 'Não é possível gerar link para colaborador inativo.' using errcode='P0001'; end if;
 end if;
 return NEW;
end $$;
create trigger pessoas_check_invite_target before insert or update of target_employee_id on public.pessoas_invites for each row execute function hr_private.pessoas_check_invite_target();

create or replace function hr_private.pessoas_revoke_on_archive() returns trigger language plpgsql set search_path='' as $$
begin
 if NEW.employment_status='Arquivado' and OLD.employment_status is distinct from NEW.employment_status then
   update public.pessoas_invites set revoked_at=now() where target_employee_id=NEW.id and used_at is null and revoked_at is null and expires_at>now();
 end if;
 return NEW;
end $$;
create trigger pessoas_revoke_on_archive after update of employment_status on public.pessoas_employees for each row execute function hr_private.pessoas_revoke_on_archive();
-- Close existing still-valid unused links tied to inactive employees.
update public.pessoas_invites i set revoked_at=now() where i.used_at is null and i.revoked_at is null and i.expires_at>now() and exists(select 1 from public.pessoas_employees e where e.id=i.target_employee_id and e.employment_status='Arquivado');

-- HR-only atomic document replacement. Previous document remains recoverable.
create or replace function public.pessoas_replace_document(p_old_id uuid,p_new jsonb) returns uuid language plpgsql set search_path='' as $$
declare d public.pessoas_documents%rowtype; n uuid; p text;
begin
 if not hr_private.is_hr_admin() then raise exception 'Acesso não autorizado.' using errcode='42501'; end if;
 select * into d from public.pessoas_documents where id=p_old_id and archived_at is null for update;
 if not found then raise exception 'O documento não está disponível para substituição.' using errcode='P0001'; end if;
 p:=p_new->>'object_path';
 if p is null or p not like 'employees/'||d.employee_id::text||'/%' then raise exception 'Arquivo inválido.' using errcode='22023'; end if;
 insert into public.pessoas_documents(employee_id,category,competence,description,object_path,original_name,mime_type,size_bytes,supersedes_id)
 values(d.employee_id,d.category,d.competence,d.description,p,p_new->>'original_name',p_new->>'mime_type',(p_new->>'size_bytes')::bigint,d.id) returning id into n;
 update public.pessoas_documents set archived_at=now(),archive_reason='Substituído' where id=d.id;
 return n;
end $$;
revoke all on function public.pessoas_replace_document(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.pessoas_replace_document(uuid,jsonb) to authenticated;
-- Files associated with a record must not be permanently erased through the public Storage API.
drop policy pessoas_private_admin_delete on storage.objects;
create policy pessoas_private_admin_delete on storage.objects for delete to authenticated using (bucket_id='pessoas-private' and (select hr_private.is_hr_admin()) and not exists (select 1 from public.pessoas_documents d where d.object_path=storage.objects.name));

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
 if p_employee->>'term_version' is distinct from 'cadastro-v5' or p_employee->>'privacy_notice_version' is distinct from 'lgpd-v1' or p_employee->>'privacy_ack' is distinct from 'true' then
  raise exception 'Ciência de privacidade necessária' using errcode='P0004';
 end if;
 t:='cadastro-v5';
 if i.target_employee_id is not null then
   update public.pessoas_employees set
     name=p_employee->>'name',birth_date=(p_employee->>'birth_date')::date,document_type=p_employee->>'document_type',document_number=p_employee->>'document_number',issuer=p_employee->>'issuer',issue_date=(p_employee->>'issue_date')::date,email=p_employee->>'email',phone=p_employee->>'phone',
     marital_status=coalesce(p_employee->>'marital_status',marital_status),address=coalesce(p_employee->>'address',address),city=coalesce(p_employee->>'city',city),state=coalesce(p_employee->>'state',state),zip=coalesce(p_employee->>'zip',zip),
     salary_method=p_employee->>'salary_method',bank_code=p_employee->>'bank_code',bank_name=p_employee->>'bank_name',account_type=p_employee->>'account_type',agency=p_employee->>'agency',account_number=p_employee->>'account_number',
     pix_type=coalesce(p_employee->>'pix_type',pix_type),pix_key=coalesce(p_employee->>'pix_key',pix_key),term_version=t,acknowledged_at=now(),last_profile_submission_at=now(),review_state='Pendente',reviewed_at=null,updated_at=now()
   where id=i.target_employee_id and cpf=p_employee->>'cpf' and employment_status<>'Arquivado' returning id into e;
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
end $function$
;

