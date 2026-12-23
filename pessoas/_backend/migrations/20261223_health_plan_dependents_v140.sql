-- Pessoas 1.4.0 — dependent records for health-plan administration.
create table public.pessoas_dependents (
 id uuid primary key default gen_random_uuid(),
 employee_id uuid not null references public.pessoas_employees(id) on delete cascade,
 name text not null check (char_length(btrim(name)) between 2 and 150),
 birth_date date not null check (birth_date >= date '1900-01-01' and birth_date <= current_date),
 cpf text not null,
 relationship text check (relationship in ('Cônjuge','Companheiro(a)','Filho(a)','Enteado(a)','Outro')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint pessoas_dependents_employee_cpf_key unique (employee_id,cpf)
);
-- The leading employee_id of the unique index supports FK and profile reads.
alter table public.pessoas_dependents enable row level security;
revoke all on public.pessoas_dependents from public,anon,authenticated,service_role;
grant select,delete on public.pessoas_dependents to authenticated;
grant insert(employee_id,name,birth_date,cpf,relationship) on public.pessoas_dependents to authenticated;
grant update(name,birth_date,cpf,relationship) on public.pessoas_dependents to authenticated;
create policy pessoas_dependents_hr_read on public.pessoas_dependents for select to authenticated
 using ((select hr_private.is_hr_admin()));
create policy pessoas_dependents_hr_insert on public.pessoas_dependents for insert to authenticated
 with check ((select hr_private.is_hr_admin()));
create policy pessoas_dependents_hr_update on public.pessoas_dependents for update to authenticated
 using ((select hr_private.is_hr_admin())) with check ((select hr_private.is_hr_admin()));
create policy pessoas_dependents_hr_delete on public.pessoas_dependents for delete to authenticated
 using ((select hr_private.is_hr_admin()));

create trigger pessoas_dependents_validate_cpf before insert or update of cpf on public.pessoas_dependents
 for each row execute function hr_private.pessoas_validate_cpf();

create function hr_private.pessoas_dependent_guard() returns trigger
 language plpgsql set search_path='' as $$
begin
 if TG_OP='UPDATE' and NEW.employee_id is distinct from OLD.employee_id then
   raise exception 'Não é possível transferir um dependente entre fichas.' using errcode='23514';
 end if;
 if exists(select 1 from public.pessoas_employees e where e.id=NEW.employee_id and e.cpf=NEW.cpf) then
   raise exception 'O CPF do dependente não pode ser o mesmo do titular.' using errcode='23514';
 end if;
 NEW.name:=btrim(NEW.name);
 NEW.updated_at:=now();
 return NEW;
end $$;
revoke all on function hr_private.pessoas_dependent_guard() from public,anon,authenticated;
create trigger pessoas_dependents_guard before insert or update on public.pessoas_dependents
 for each row execute function hr_private.pessoas_dependent_guard();

-- The direct-delete shortcut remains restricted to empty employee records.
-- The existing explicit HR permanent-delete RPC uses ON DELETE CASCADE.
create policy pessoas_employees_dependents_delete_guard on public.pessoas_employees
 as restrictive for delete to authenticated
 using (not exists(select 1 from public.pessoas_dependents d where d.employee_id=pessoas_employees.id));

-- Audit only the operation and internal IDs, never names, CPF or birth date.
create function hr_private.pessoas_log_dependent_activity() returns trigger
 language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); actor_email text; emp uuid; ent uuid; action_name text;
begin
 if actor is not null then select email into actor_email from auth.users where id=actor; end if;
 if TG_OP='DELETE' then emp:=OLD.employee_id; ent:=OLD.id; action_name:='Excluiu dependente do plano de saúde';
 elsif TG_OP='INSERT' then emp:=NEW.employee_id; ent:=NEW.id; action_name:='Cadastrou dependente no plano de saúde';
 else emp:=NEW.employee_id; ent:=NEW.id; action_name:='Alterou dependente do plano de saúde'; end if;
 insert into public.pessoas_activity(employee_id,entity_id,entity,action,fields,actor_id,actor_label)
 values(emp,ent,'Saúde',action_name,'{}',actor,coalesce(actor_email,'Sistema'));
 return null;
end $$;
revoke all on function hr_private.pessoas_log_dependent_activity() from public,anon,authenticated;
create trigger pessoas_dependents_activity after insert or update or delete on public.pessoas_dependents
 for each row execute function hr_private.pessoas_log_dependent_activity();
