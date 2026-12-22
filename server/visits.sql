-- Visitor counter of alessandro-studio.eu (n8n workflow "[81 SHOP] Alessandro Studio Visits").
-- No cookies. The IP address and the browser name only build the visitor key, together with a random
-- key of the day. The key of the day is deleted the next day, so a visitor cannot be recognised later
-- and the IP address is never stored. Safe to run again.
CREATE TABLE IF NOT EXISTS alessandro_visits (
  id bigserial PRIMARY KEY,
  ts timestamptz NOT NULL DEFAULT now(),
  day date NOT NULL,
  visitor text NOT NULL,
  kind text NOT NULL,          -- view | product | cart | checkout
  path text NOT NULL DEFAULT '/',
  ref text,                    -- only on the first view of a visit
  tz text,
  lang text,
  device text,
  product text,
  own boolean NOT NULL DEFAULT false   -- a browser that has signed in to the admin panel
);
CREATE INDEX IF NOT EXISTS alessandro_visits_day ON alessandro_visits (day, own, kind);
CREATE INDEX IF NOT EXISTS alessandro_visits_visitor ON alessandro_visits (visitor);
CREATE TABLE IF NOT EXISTS alessandro_visit_keys (day date PRIMARY KEY, key text NOT NULL);

CREATE OR REPLACE FUNCTION alessandro_visits(q jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  today date := (now() AT TIME ZONE 'Europe/Sofia')::date;
  k text;
  v text;
  res jsonb;
BEGIN
  IF q->>'action' = 'hit' THEN
    SELECT key INTO k FROM alessandro_visit_keys WHERE day = today;
    IF k IS NULL THEN
      INSERT INTO alessandro_visit_keys (day, key) VALUES (today, gen_random_uuid()::text || gen_random_uuid()::text) ON CONFLICT (day) DO NOTHING;
      SELECT key INTO k FROM alessandro_visit_keys WHERE day = today;
      DELETE FROM alessandro_visit_keys WHERE day < today;
      DELETE FROM alessandro_visits WHERE day < today - 400;
    END IF;
    v := left(encode(sha256(convert_to(k || '|' || COALESCE(q->>'ip', '') || '|' || COALESCE(q->>'ua', ''), 'UTF8')), 'hex'), 24);
    -- Limits against flooding.
    IF (SELECT count(*) FROM alessandro_visits WHERE visitor = v) >= 400 OR (SELECT count(*) FROM alessandro_visits WHERE day = today) >= 50000 THEN
      RETURN jsonb_build_object('ok', true);
    END IF;
    INSERT INTO alessandro_visits (day, visitor, kind, path, ref, tz, lang, device, product, own)
    VALUES (today, v, q->>'kind', q->>'path', NULLIF(q->>'ref', ''), NULLIF(q->>'tz', ''), NULLIF(q->>'lang', ''), NULLIF(q->>'device', ''), NULLIF(q->>'product', ''), COALESCE((q->>'own')::boolean, false));
    RETURN jsonb_build_object('ok', true);
  END IF;

  IF q->>'action' <> 'stats' OR NOT EXISTS (
    SELECT 1 FROM alessandro_admin_sessions WHERE token_hash = encode(sha256(convert_to(COALESCE(q->>'token', ''), 'UTF8')), 'hex') AND expires_at > now()
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN q->>'action' = 'stats' THEN 'auth' ELSE 'request' END, 'status', CASE WHEN q->>'action' = 'stats' THEN 401 ELSE 400 END);
  END IF;

  -- Lists cover the last 30 days, our own visits left out.
  WITH e AS MATERIALIZED (SELECT * FROM alessandro_visits WHERE day > today - 30 AND NOT own),
  o AS MATERIALIZED (SELECT * FROM alessandro_orders WHERE (created_at AT TIME ZONE 'Europe/Sofia')::date > today - 30),
  top AS (
    SELECT 'refs' AS list, ref AS name, count(DISTINCT visitor) AS n FROM e WHERE kind = 'view' AND ref IS NOT NULL GROUP BY ref
    UNION ALL SELECT 'zones', COALESCE(tz, '?'), count(DISTINCT visitor) FROM e WHERE kind = 'view' GROUP BY 2
    UNION ALL SELECT 'pages', path, count(*) FROM e WHERE kind = 'view' GROUP BY 2
    UNION ALL SELECT 'devices', COALESCE(device, '?'), count(DISTINCT visitor) FROM e WHERE kind = 'view' GROUP BY 2
    UNION ALL SELECT 'langs', COALESCE(lang, '?'), count(DISTINCT visitor) FROM e WHERE kind = 'view' GROUP BY 2
  ),
  ranked AS (SELECT *, row_number() OVER (PARTITION BY list ORDER BY n DESC, name) AS r FROM top),
  prod AS (
    SELECT product AS id, count(DISTINCT visitor) FILTER (WHERE kind = 'product') AS opened, count(DISTINCT visitor) FILTER (WHERE kind = 'cart') AS carted
    FROM e WHERE product IS NOT NULL GROUP BY product ORDER BY 2 DESC, 3 DESC, 1 LIMIT 15
  )
  SELECT jsonb_build_object(
    'ok', true,
    'since', (SELECT min(ts) FROM alessandro_visits),
    'own_week', (SELECT count(*) FROM alessandro_visits WHERE own AND kind = 'view' AND day > today - 7),
    'periods', (SELECT jsonb_agg(jsonb_build_object('days', p.d,
        'visitors', (SELECT count(DISTINCT visitor) FROM e WHERE kind = 'view' AND day > today - p.d),
        'views', (SELECT count(*) FROM e WHERE kind = 'view' AND day > today - p.d),
        'orders', (SELECT count(*) FROM o WHERE (created_at AT TIME ZONE 'Europe/Sofia')::date > today - p.d)) ORDER BY p.d)
      FROM (VALUES (1), (7), (30)) p(d)),
    'days', (SELECT jsonb_agg(jsonb_build_object('day', g::date,
        'visitors', (SELECT count(DISTINCT visitor) FROM e WHERE kind = 'view' AND day = g::date),
        'views', (SELECT count(*) FROM e WHERE kind = 'view' AND day = g::date)) ORDER BY g)
      FROM generate_series(today - 13, today, interval '1 day') g),
    'lists', (SELECT COALESCE(jsonb_object_agg(list, items), '{}'::jsonb) FROM (SELECT list, jsonb_agg(jsonb_build_object('name', name, 'n', n) ORDER BY r) AS items FROM ranked WHERE r <= 12 GROUP BY list) x),
    'products', (SELECT COALESCE(jsonb_agg(to_jsonb(prod)), '[]'::jsonb) FROM prod),
    'path', jsonb_build_object(
      'visitors', (SELECT count(DISTINCT visitor) FROM e WHERE kind = 'view'),
      'product', (SELECT count(DISTINCT visitor) FROM e WHERE kind = 'product'),
      'cart', (SELECT count(DISTINCT visitor) FROM e WHERE kind = 'cart'),
      'checkout', (SELECT count(DISTINCT visitor) FROM e WHERE kind = 'checkout')),
    'orders', jsonb_build_object(
      'all', (SELECT count(*) FROM o),
      'waiting', (SELECT count(*) FROM o WHERE status = 'awaiting_payment'),
      'paid', (SELECT count(*) FROM o WHERE status IN ('paid', 'shipped')),
      'cancelled', (SELECT count(*) FROM o WHERE status = 'cancelled'),
      'revenue', (SELECT COALESCE(sum(total), 0) FROM o WHERE status IN ('paid', 'shipped'))),
    'phones', (SELECT count(*) FROM alessandro_push_devices),
    'latest', (SELECT COALESCE(jsonb_agg(jsonb_build_object('ts', ts, 'path', path, 'ref', ref, 'tz', tz, 'device', device) ORDER BY id DESC), '[]'::jsonb) FROM (SELECT * FROM e WHERE kind = 'view' ORDER BY id DESC LIMIT 25) l)
  ) INTO res;
  RETURN res;
END
$fn$;
