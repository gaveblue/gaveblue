-- Pessoas 1.2.0: import reviewed spreadsheet rows in one transaction.
create or replace function public.pessoas_import_employees(p_rows jsonb,p_status text,p_fill_missing boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare x jsonb; e public.pessoas_employees%rowtype; n text; c text; b date; m text; ph text; dep text; pt text; pk text; inserted int:=0; updated int:=0; skipped int:=0; affected int;
begin
 if auth.uid() is null or not hr_private.is_hr_admin() then raise exception 'Acesso não autorizado.' using errcode='42501'; end if;
 if p_status is null or p_status not in ('Ativo','Em admissão') or p_rows is null or jsonb_typeof(p_rows)<>'array' then raise exception 'Dados de importação inválidos.' using errcode='22023'; end if;
 if jsonb_array_length(p_rows) not between 1 and 500 then raise exception 'Importe de 1 a 500 registros por vez.' using errcode='22023'; end if;
 if (select count(distinct r->>'cpf') from jsonb_array_elements(p_rows) r)<>jsonb_array_length(p_rows) then raise exception 'Há CPFs repetidos ou ausentes na seleção.' using errcode='22023'; end if;
 for x in select value from jsonb_array_elements(p_rows) order by value->>'cpf' loop
  n:=nullif(btrim(x->>'name'),''); c:=x->>'cpf'; b:=nullif(x->>'birth_date','')::date;
  m:=nullif(btrim(x->>'email'),''); ph:=nullif(btrim(x->>'phone'),''); dep:=nullif(btrim(x->>'department'),'');
  pt:=nullif(x->>'pix_type',''); pk:=nullif(btrim(x->>'pix_key'),'');
  if n is null or length(n) not between 2 and 150 or c is null or c!~'^[0-9]{11}$' or (b is not null and (b<date '1900-01-01' or b>current_date))
   or (m is not null and (length(m)>150 or m!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'))
   or (ph is not null and ph!~'^\+?[0-9]{10,13}$') or length(dep)>150 then
   raise exception 'Revise os dados de uma das linhas selecionadas.' using errcode='22023';
  end if;
  if (pt is null)<>(pk is null) or (pt is not null and (length(pk)>254 or pt not in ('cpf','phone','email','random')
    or (pt='cpf' and pk<>c) or (pt='phone' and pk!~'^\+55[0-9]{10,11}$')
    or (pt='email' and pk!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')
    or (pt='random' and pk!~*'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'))) then
   raise exception 'Revise a chave Pix de uma das linhas selecionadas.' using errcode='22023';
  end if;
  insert into public.pessoas_employees(name,cpf,birth_date,email,phone,department,pix_type,pix_key,employment_status,review_state)
   values(n,c,b,m,ph,dep,pt,pk,p_status,'Pendente') on conflict(cpf) do nothing;
  get diagnostics affected=row_count;
  if affected=1 then inserted:=inserted+1; continue; end if;
  if not coalesce(p_fill_missing,false) then skipped:=skipped+1; continue; end if;
  select * into e from public.pessoas_employees where cpf=c for update;
  if not found or e.employment_status='Arquivado' then skipped:=skipped+1; continue; end if;
  -- Complete blanks only. Never overwrite existing name, status, data or consent.
  update public.pessoas_employees set
   birth_date=coalesce(e.birth_date,b),
   email=case when nullif(btrim(e.email),'') is null and m is not null then m else e.email end,
   phone=case when nullif(btrim(e.phone),'') is null and ph is not null then ph else e.phone end,
   department=case when nullif(btrim(e.department),'') is null and dep is not null then dep else e.department end,
   pix_type=case when e.pix_type is null and e.pix_key is null then pt else e.pix_type end,
   pix_key=case when e.pix_type is null and e.pix_key is null then pk else e.pix_key end,
   review_state='Pendente',reviewed_at=null,updated_at=now()
  where id=e.id and ((e.birth_date is null and b is not null)
    or (nullif(btrim(e.email),'') is null and m is not null)
    or (nullif(btrim(e.phone),'') is null and ph is not null)
    or (nullif(btrim(e.department),'') is null and dep is not null)
    or (e.pix_type is null and e.pix_key is null and pt is not null));
  get diagnostics affected=row_count;
  if affected=1 then updated:=updated+1; else skipped:=skipped+1; end if;
 end loop;
 return jsonb_build_object('inserted',inserted,'updated',updated,'skipped',skipped);
end $$;
revoke all on function public.pessoas_import_employees(jsonb,text,boolean) from public,anon,authenticated;
grant execute on function public.pessoas_import_employees(jsonb,text,boolean) to authenticated;
