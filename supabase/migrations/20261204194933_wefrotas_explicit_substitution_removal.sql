CREATE SCHEMA IF NOT EXISTS wefrotas_private;
REVOKE ALL ON SCHEMA wefrotas_private FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS wefrotas_private.removed_substitutions (
 organization_id uuid NOT NULL, source_id text NOT NULL, substitution_id text NOT NULL,
 removed_at timestamptz NOT NULL DEFAULT now(), removed_by uuid,
 PRIMARY KEY(organization_id,substitution_id)
);
ALTER TABLE wefrotas_private.removed_substitutions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON wefrotas_private.removed_substitutions FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.wefrotas_assert_reserve_exclusivity()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  slot record;
  start_on date;
  end_on date;
  start_km numeric;
  end_km numeric;
  overlap_a text;
  overlap_b text;
BEGIN
  -- Existing historical events are append-only at the identity level. The UI
  -- allows closing/editing a substitution but never deleting its audit record.
  -- A stale browser snapshot must not erase another session's history.
  IF TG_OP = 'UPDATE'
     AND jsonb_typeof(OLD.data->'vehicleSubstitutions') = 'array'
     AND jsonb_array_length(OLD.data->'vehicleSubstitutions') > 0 THEN
    IF jsonb_typeof(NEW.data->'vehicleSubstitutions') IS DISTINCT FROM 'array'
       OR EXISTS (
         SELECT 1 FROM jsonb_array_elements(OLD.data->'vehicleSubstitutions') AS earlier(item)
         WHERE NOT EXISTS (SELECT 1 FROM wefrotas_private.removed_substitutions d WHERE d.organization_id=OLD.organization_id AND d.source_id=OLD.entity_id AND d.substitution_id=earlier.item->>'id')
         AND NOT EXISTS (
           SELECT 1
             FROM jsonb_array_elements(
               CASE WHEN jsonb_typeof(NEW.data->'vehicleSubstitutions') = 'array'
                 THEN NEW.data->'vehicleSubstitutions' ELSE '[]'::jsonb END
             ) AS later(item)
            WHERE later.item->>'id' = earlier.item->>'id'
         )
       ) THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_CONFLICT: replacement history cannot be removed'
        USING ERRCODE = 'PT409';
    END IF;
  END IF;

  -- Most normal vehicle saves do not change substitutions.
  IF TG_OP = 'UPDATE' AND
     NEW.data->'vehicleSubstitutions' IS NOT DISTINCT FROM OLD.data->'vehicleSubstitutions' THEN
    RETURN NULL;
  END IF;
  IF NOT (NEW.data ? 'vehicleSubstitutions') THEN
    RETURN NULL;
  END IF;
  IF jsonb_typeof(NEW.data->'vehicleSubstitutions') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: substitutions must be an array'
      USING ERRCODE = '22023';
  END IF;

  -- The snapshot RPC already holds this same lock; independent privileged
  -- writes must acquire it too. Only one transaction can validate this tenant
  -- at once under the database's READ COMMITTED isolation.
  PERFORM 1 FROM public.wefrotas_workspace_state
   WHERE organization_id = NEW.organization_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: workspace unavailable'
      USING ERRCODE = '22023';
  END IF;

  IF EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.data->'vehicleSubstitutions') e(item)
    JOIN wefrotas_private.removed_substitutions d ON d.organization_id=NEW.organization_id AND d.substitution_id=e.item->>'id') THEN
    RAISE EXCEPTION 'WEFROTAS_RESERVE_CONFLICT: deleted substitution cannot be restored' USING ERRCODE='PT409';
  END IF;

  FOR slot IN
    SELECT v.entity_id AS source_id, e.item
      FROM public.wefrotas_vehicles AS v
      CROSS JOIN LATERAL jsonb_array_elements(
        CASE WHEN jsonb_typeof(v.data->'vehicleSubstitutions') = 'array'
          THEN v.data->'vehicleSubstitutions' ELSE '[]'::jsonb END
      ) AS e(item)
     WHERE v.organization_id = NEW.organization_id
  LOOP
    IF jsonb_typeof(slot.item) IS DISTINCT FROM 'object'
       OR nullif(slot.item->>'id', '') IS NULL
       OR nullif(slot.item->>'reserveVehicleId', '') IS NULL
       OR nullif(slot.item->>'driverId', '') IS NULL
       OR slot.item->>'sourceVehicleId' IS DISTINCT FROM slot.source_id
       OR slot.source_id = slot.item->>'reserveVehicleId'
       OR coalesce(slot.item->>'reason', '') NOT IN ('manutencao','sinistro','outro') THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: invalid vehicle, driver or event'
        USING ERRCODE = '22023';
    END IF;
    IF coalesce(slot.item->>'startDate','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
       OR (coalesce(slot.item->>'endDate','') <> ''
         AND slot.item->>'endDate' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: invalid dates'
        USING ERRCODE = '22007';
    END IF;
    BEGIN
      start_on := (slot.item->>'startDate')::date;
      end_on := nullif(slot.item->>'endDate','')::date;
    EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: calendar date does not exist'
        USING ERRCODE = '22007';
    END;
    IF end_on < start_on THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: return precedes delivery'
        USING ERRCODE = '22023';
    END IF;
    IF coalesce(slot.item->>'startKm','') !~ '^[0-9]+$' THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: delivery odometer missing'
        USING ERRCODE = '22023';
    END IF;
    start_km := (slot.item->>'startKm')::numeric;
    IF start_km > 9007199254740991 THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: delivery odometer out of range'
        USING ERRCODE = '22023';
    END IF;
    IF end_on IS NOT NULL THEN
      IF coalesce(slot.item->>'endKm','') !~ '^[0-9]+$' THEN
        RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: return odometer missing'
          USING ERRCODE = '22023';
      END IF;
      end_km := (slot.item->>'endKm')::numeric;
      IF end_km < start_km OR end_km > 9007199254740991 THEN
        RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: return odometer out of range'
          USING ERRCODE = '22023';
      END IF;
    ELSIF coalesce(slot.item->>'endKm','') <> '' THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: return date missing'
        USING ERRCODE = '22023';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.wefrotas_vehicles AS v
       WHERE v.organization_id = NEW.organization_id
         AND v.entity_id = slot.item->>'reserveVehicleId'
    ) OR NOT EXISTS (
      SELECT 1 FROM public.wefrotas_drivers AS d
       WHERE d.organization_id = NEW.organization_id
         AND d.entity_id = slot.item->>'driverId'
    ) THEN
      RAISE EXCEPTION 'WEFROTAS_RESERVE_INVALID: reserve or driver not registered'
        USING ERRCODE = '22023';
    END IF;
  END LOOP;

  IF EXISTS (
    SELECT 1 FROM public.wefrotas_vehicles AS v
    CROSS JOIN LATERAL jsonb_array_elements(
      CASE WHEN jsonb_typeof(v.data->'vehicleSubstitutions') = 'array'
        THEN v.data->'vehicleSubstitutions' ELSE '[]'::jsonb END
    ) AS e(item)
    WHERE v.organization_id = NEW.organization_id
    GROUP BY e.item->>'id'
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'WEFROTAS_RESERVE_CONFLICT: duplicate substitution identifier'
      USING ERRCODE = 'PT409';
  END IF;

  -- Check the complete final set, including a vehicle that is a titular in one
  -- event and a reserve in another. Inclusive dates match the browser rule.
  WITH slots AS (
    SELECT v.entity_id AS source_id, e.item->>'id' AS event_id,
           e.item->>'reserveVehicleId' AS reserve_id,
           e.item->>'driverId' AS driver_id,
           (e.item->>'startDate')::date AS started_at,
           nullif(e.item->>'endDate','')::date AS finished_at,
           e.ord
      FROM public.wefrotas_vehicles AS v
      CROSS JOIN LATERAL jsonb_array_elements(
        CASE WHEN jsonb_typeof(v.data->'vehicleSubstitutions') = 'array'
          THEN v.data->'vehicleSubstitutions' ELSE '[]'::jsonb END
      ) WITH ORDINALITY AS e(item,ord)
     WHERE v.organization_id = NEW.organization_id
  )
  SELECT a.event_id, b.event_id INTO overlap_a, overlap_b
  FROM slots AS a JOIN slots AS b
    ON (a.source_id, a.ord) < (b.source_id, b.ord)
  WHERE daterange(a.started_at,coalesce(a.finished_at,'infinity'::date),'[]') &&
        daterange(b.started_at,coalesce(b.finished_at,'infinity'::date),'[]')
    AND (a.source_id = b.source_id OR a.reserve_id = b.reserve_id
      OR a.source_id = b.reserve_id OR a.reserve_id = b.source_id
      OR a.driver_id = b.driver_id)
  LIMIT 1;
  IF overlap_a IS NOT NULL THEN
    RAISE EXCEPTION 'WEFROTAS_RESERVE_CONFLICT: overlapping substitutions % and %', overlap_a, overlap_b
      USING ERRCODE = 'PT409';
  END IF;

  RETURN NULL;
END;
$function$
;
CREATE OR REPLACE FUNCTION wefrotas_private.remove_substitution(target_organization_id uuid, source_vehicle_id text, target_substitution_id text)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v jsonb; item jsonb; result_data jsonb; current_revision bigint;
BEGIN
 IF NOT (session_user='postgres' AND auth.uid() IS NULL) AND (auth.uid() IS NULL OR NOT coalesce(public.wefrotas_can_write(target_organization_id),false)) THEN
  RAISE EXCEPTION 'Sem permissão para excluir substituição' USING ERRCODE='42501';
 END IF;
 SELECT revision INTO current_revision FROM public.wefrotas_workspace_state WHERE organization_id=target_organization_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Empresa não encontrada'; END IF;
 SELECT data INTO v FROM public.wefrotas_vehicles WHERE organization_id=target_organization_id AND entity_id=source_vehicle_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Veículo titular não encontrado'; END IF;
 SELECT e.value INTO item FROM jsonb_array_elements(coalesce(v->'vehicleSubstitutions','[]'::jsonb)) e WHERE e.value->>'id'=target_substitution_id;
 IF NOT FOUND THEN
  IF EXISTS (SELECT 1 FROM wefrotas_private.removed_substitutions d WHERE d.organization_id=target_organization_id AND d.source_id=source_vehicle_id AND d.substitution_id=target_substitution_id) THEN RETURN current_revision; END IF;
  RAISE EXCEPTION 'Substituição não encontrada';
 END IF;
 IF coalesce(item->>'endDate','')='' THEN RAISE EXCEPTION 'Encerre a substituição antes de excluir'; END IF;
 IF EXISTS (SELECT 1 FROM public.wefrotas_orders o WHERE o.organization_id=target_organization_id AND (o.entity_id=item->>'orderId' OR strpos(o.data::text,target_substitution_id)>0)) THEN
  RAISE EXCEPTION 'Existe uma OS vinculada. Desvincule ou exclua a OS primeiro.';
 END IF;
 IF EXISTS (SELECT 1 FROM public.wefrotas_finance_entries f WHERE f.organization_id=target_organization_id AND (
  f.data->>'substitutionId'=target_substitution_id OR f.data->>'orderId'=nullif(item->>'orderId','') OR
  (f.data->>'vehicleId'=item->>'reserveVehicleId' AND
   (coalesce(nullif(f.data->>'dataAbastecimento',''),nullif(f.data->>'dataVencimento',''),'')='' OR
    left(coalesce(nullif(f.data->>'dataAbastecimento',''),f.data->>'dataVencimento'),10) BETWEEN item->>'startDate' AND item->>'endDate'))
 )) OR EXISTS (SELECT 1 FROM public.wefrotas_central_records c WHERE c.organization_id=target_organization_id AND strpos(c.data::text,target_substitution_id)>0) THEN
  RAISE EXCEPTION 'Existem registros financeiros ou da Central vinculados; regularize antes de excluir.';
 END IF;
 INSERT INTO wefrotas_private.removed_substitutions(organization_id,source_id,substitution_id,removed_by) VALUES(target_organization_id,source_vehicle_id,target_substitution_id,auth.uid());
 SELECT jsonb_set(v,'{vehicleSubstitutions}',coalesce(jsonb_agg(e.value ORDER BY e.ord) FILTER (WHERE e.value->>'id'<>target_substitution_id),'[]'::jsonb)) INTO result_data FROM jsonb_array_elements(v->'vehicleSubstitutions') WITH ORDINALITY e(value,ord);
 UPDATE public.wefrotas_vehicles SET data=result_data WHERE organization_id=target_organization_id AND entity_id=source_vehicle_id;
 RETURN public.wefrotas_commit_changes(target_organization_id,jsonb_build_object('vehicles',jsonb_build_object('upserts',jsonb_build_array(result_data),'deletes','[]'::jsonb)));
END; $$;
REVOKE ALL ON FUNCTION wefrotas_private.remove_substitution(uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA wefrotas_private TO authenticated;
GRANT EXECUTE ON FUNCTION wefrotas_private.remove_substitution(uuid,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.wefrotas_remove_substitution(target_organization_id uuid, source_vehicle_id text, target_substitution_id text)
RETURNS bigint LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT wefrotas_private.remove_substitution(target_organization_id,source_vehicle_id,target_substitution_id); $$;
REVOKE ALL ON FUNCTION public.wefrotas_remove_substitution(uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.wefrotas_remove_substitution(uuid,text,text) TO authenticated;
NOTIFY pgrst,'reload schema';