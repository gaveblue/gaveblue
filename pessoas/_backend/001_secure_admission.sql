
create schema if not exists hr_private;
revoke all on schema hr_private from PUBLIC, anon, authenticated;
grant usage on schema hr_private to authenticated;
create table hr_private.admin_allowlist (
  email text primary key check (email=lower(email)),
  created_at timestamptz not null default now()
);
alter table hr_private.admin_allowlist enable row level security;
revoke all on hr_private.admin_allowlist from PUBLIC, anon, authenticated;
create function hr_private.is_hr_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from auth.users u join hr_private.admin_allowlist a on a.email=lower(u.email)
  where u.id=(select auth.uid()) and u.email_confirmed_at is not null
) $$;
revoke all on function hr_private.is_hr_admin() from PUBLIC, anon, authenticated;
grant execute on function hr_private.is_hr_admin() to authenticated;
create table public.pessoas_employees (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(name) between 2 and 150),
 cpf text not null unique check(cpf ~ '^[0-9]{11}$'),
 birth_date date,
 document_type text check(document_type in ('CNH','RG','CTPS','CIN','RNE/CRNM')),
 document_number text, issuer text, issue_date date,
 email text, phone text, address text, city text, state text, zip text,
 salary_method text check(salary_method in ('salary_account','portability')),
 bank_code text, bank_name text, account_type text check(account_type in ('corrente','poupanca')), agency text, account_number text,
 employment_status text not null default 'Em admissão' check(employment_status in ('Em admissão','Ativo','Arquivado')),
 employee_code text, department text, job text, hired_on date, notes text,
 checklist jsonb not null default '{"Conta salário":"Pendente","Plano de saúde":"Pendente","Seguro de vida":"Pendente","Cartão alimentação/refeição":"Pendente"}'::jsonb,
 admission_submitted_at timestamptz,
 term_version text,
 acknowledged_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.pessoas_invites (
 id uuid primary key default gen_random_uuid(),
 label text not null check(length(label) between 1 and 150),
 token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),
 expires_at timestamptz not null,
 used_at timestamptz,
 revoked_at timestamptz,
 employee_id uuid references public.pessoas_employees(id),
 created_by uuid default auth.uid() references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
create index pessoas_invites_employee_id_idx on public.pessoas_invites(employee_id);
create index pessoas_invites_created_by_idx on public.pessoas_invites(created_by);
create table public.pessoas_documents (
 id uuid primary key default gen_random_uuid(),
 employee_id uuid not null references public.pessoas_employees(id),
 category text not null check(category in ('Salário','13º salário','Férias','Documento pessoal','Admissão','Outros')),
 competence date,
 description text,
 object_path text not null unique,
 original_name text not null,
 mime_type text not null check(mime_type in ('application/pdf','image/jpeg','image/png')),
 size_bytes bigint not null check(size_bytes>0 and size_bytes<=10485760),
 created_at timestamptz not null default now()
);
create index pessoas_documents_employee_idx on public.pessoas_documents(employee_id);
alter table public.pessoas_employees enable row level security;
alter table public.pessoas_invites enable row level security;
alter table public.pessoas_documents enable row level security;
revoke all on public.pessoas_employees,public.pessoas_invites,public.pessoas_documents from anon,authenticated;
grant select,insert,update on public.pessoas_employees,public.pessoas_invites,public.pessoas_documents to authenticated;
grant select,insert,update,delete on public.pessoas_employees,public.pessoas_invites,public.pessoas_documents to service_role;
create policy pessoas_employees_admin_read on public.pessoas_employees for select to authenticated using ((select hr_private.is_hr_admin()));
create policy pessoas_employees_admin_insert on public.pessoas_employees for insert to authenticated with check ((select hr_private.is_hr_admin()));
create policy pessoas_employees_admin_update on public.pessoas_employees for update to authenticated using ((select hr_private.is_hr_admin())) with check ((select hr_private.is_hr_admin()));
create policy pessoas_invites_admin_read on public.pessoas_invites for select to authenticated using ((select hr_private.is_hr_admin()));
create policy pessoas_invites_admin_insert on public.pessoas_invites for insert to authenticated with check ((select hr_private.is_hr_admin()));
create policy pessoas_invites_admin_update on public.pessoas_invites for update to authenticated using ((select hr_private.is_hr_admin())) with check ((select hr_private.is_hr_admin()));
create policy pessoas_documents_admin_read on public.pessoas_documents for select to authenticated using ((select hr_private.is_hr_admin()));
create policy pessoas_documents_admin_insert on public.pessoas_documents for insert to authenticated with check ((select hr_private.is_hr_admin()));
create policy pessoas_documents_admin_update on public.pessoas_documents for update to authenticated using ((select hr_private.is_hr_admin())) with check ((select hr_private.is_hr_admin()));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('pessoas-private','pessoas-private',false,10485760,array['application/pdf','image/jpeg','image/png']);
create policy pessoas_private_admin_read on storage.objects for select to authenticated using (bucket_id='pessoas-private' and (select hr_private.is_hr_admin()));
create policy pessoas_private_admin_insert on storage.objects for insert to authenticated with check (bucket_id='pessoas-private' and (select hr_private.is_hr_admin()));
create policy pessoas_private_admin_delete on storage.objects for delete to authenticated using (bucket_id='pessoas-private' and (select hr_private.is_hr_admin()));
create function public.pessoas_admin_status() returns boolean language sql stable security invoker set search_path='' as $$ select hr_private.is_hr_admin() $$;
revoke all on function public.pessoas_admin_status() from PUBLIC, anon, authenticated;
grant execute on function public.pessoas_admin_status() to authenticated;
create function public.pessoas_submit_admission(p_hash text, p_employee jsonb, p_file jsonb default null) returns uuid
language plpgsql security invoker set search_path='' as $$
declare i public.pessoas_invites%rowtype; e uuid;
begin
 select * into i from public.pessoas_invites where token_hash=p_hash for update;
 if not found or i.used_at is not null or i.revoked_at is not null or i.expires_at<=now() then
  raise exception 'Convite inválido ou encerrado' using errcode='P0001';
 end if;
 insert into public.pessoas_employees
 (name,cpf,birth_date,document_type,document_number,issuer,issue_date,email,phone,address,city,state,zip,salary_method,bank_code,bank_name,account_type,agency,account_number,admission_submitted_at,term_version,acknowledged_at)
 values (p_employee->>'name',p_employee->>'cpf',(p_employee->>'birth_date')::date,p_employee->>'document_type',p_employee->>'document_number',p_employee->>'issuer',(p_employee->>'issue_date')::date,p_employee->>'email',p_employee->>'phone',p_employee->>'address',p_employee->>'city',p_employee->>'state',p_employee->>'zip',p_employee->>'salary_method',p_employee->>'bank_code',p_employee->>'bank_name',p_employee->>'account_type',p_employee->>'agency',p_employee->>'account_number',now(),'admissao-v1',now())
 returning id into e;
 if p_file is not null then
 insert into public.pessoas_documents(employee_id,category,object_path,original_name,mime_type,size_bytes) values(e,'Documento pessoal',p_file->>'object_path',p_file->>'original_name',p_file->>'mime_type',(p_file->>'size_bytes')::bigint);
 end if;
 update public.pessoas_invites set used_at=now(),employee_id=e where id=i.id;
 return e;
end $$;
revoke all on function public.pessoas_submit_admission(text,jsonb,jsonb) from PUBLIC,anon,authenticated;
grant execute on function public.pessoas_submit_admission(text,jsonb,jsonb) to service_role;
