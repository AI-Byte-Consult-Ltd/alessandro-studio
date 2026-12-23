-- Shop catalogue of alessandro-studio.eu: sections, products added by the owner and sizes per product.
-- Used by n8n [77 SHOP] (public catalogue), [76 SHOP] (orders) and [82 SHOP] (admin panel).
-- Deleting is soft: a deleted product or section can be restored in the admin panel. Safe to run again.

CREATE TABLE IF NOT EXISTS alessandro_categories (
  id text PRIMARY KEY,
  name_en text NOT NULL,
  name_bg text NOT NULL,
  sort int NOT NULL DEFAULT 1000,
  deleted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE alessandro_products ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE alessandro_products ADD COLUMN IF NOT EXISTS name_bg text;          -- name in orders and e-mails for the pieces listed in the site code
ALTER TABLE alessandro_products ADD COLUMN IF NOT EXISTS sizes jsonb;           -- [{"s": cm, "p": EUR}], NULL = standard 5/10/15 cm at 5/10/15 EUR
ALTER TABLE alessandro_products ADD COLUMN IF NOT EXISTS popular boolean;       -- NULL = as in the site code
ALTER TABLE alessandro_products ADD COLUMN IF NOT EXISTS deleted boolean NOT NULL DEFAULT false;
ALTER TABLE alessandro_products ADD COLUMN IF NOT EXISTS created_at timestamptz;

INSERT INTO alessandro_categories (id, name_en, name_bg, sort) VALUES
  ('christmas', 'Christmas', 'Коледа', 10),
  ('winter', 'Winter forest', 'Зимна гора', 20),
  ('autumn', 'Autumn', 'Есен', 30),
  ('halloween', 'Halloween', 'Хелоуин', 40),
  ('animals', 'Animals', 'Животни', 50),
  ('heroes', 'Heroes', 'Герои', 60),
  ('decor', 'Sculptures', 'Скулптури', 70),
  ('gifts', 'Small gifts', 'Малки подаръци', 80)
ON CONFLICT (id) DO NOTHING;

-- Section and Bulgarian name of the pieces listed in the site code (only where not set yet).
UPDATE alessandro_products p SET category = COALESCE(p.category, v.category), name_bg = COALESCE(p.name_bg, v.name_bg)
FROM (VALUES
  ('nutcracker', 'christmas', 'Лешникотрошачка'),
  ('santa', 'christmas', 'Дядо Коледа'),
  ('reindeer', 'christmas', 'Еленче'),
  ('christmas-tree', 'christmas', 'Коледна елха'),
  ('snowman', 'christmas', 'Снежко'),
  ('gingerbread-man', 'christmas', 'Човече от меденка'),
  ('candy-cane', 'christmas', 'Захарен бастун'),
  ('bauble', 'christmas', 'Коледна топка'),
  ('bauble-2', 'christmas', 'Коледна топка №2'),
  ('bauble-3', 'christmas', 'Коледна топка №3'),
  ('wreath', 'christmas', 'Коледен венец'),
  ('present-1', 'christmas', 'Подарък №1'),
  ('present-2', 'christmas', 'Подарък №2'),
  ('hot-chocolate', 'christmas', 'Чаша горещ шоколад'),
  ('christmas-star', 'christmas', 'Коледна звезда'),
  ('santa-hat', 'christmas', 'Шапка на Дядо Коледа'),
  ('pinecone', 'winter', 'Шишарка'),
  ('little-fawn', 'winter', 'Сърничка'),
  ('hedgehog', 'winter', 'Таралежче'),
  ('chestnut', 'winter', 'Кестен'),
  ('mushroom', 'autumn', 'Гъбка'),
  ('acorn', 'autumn', 'Жълъд'),
  ('leaf', 'autumn', 'Есенно листо'),
  ('turkey', 'autumn', 'Пуйка'),
  ('roast-turkey', 'autumn', 'Печена пуйка'),
  ('pigeon', 'autumn', 'Гълъб'),
  ('pumpkin', 'halloween', 'Тиква'),
  ('ghost', 'halloween', 'Призрак'),
  ('witch', 'halloween', 'Вещица'),
  ('witch-hat', 'halloween', 'Вещерска шапка'),
  ('black-cat', 'halloween', 'Черна котка'),
  ('bat', 'halloween', 'Прилепче'),
  ('vampire', 'halloween', 'Вампир'),
  ('skeleton', 'halloween', 'Скелет'),
  ('mummy', 'halloween', 'Мумия'),
  ('zombie', 'halloween', 'Зомби'),
  ('werewolf', 'halloween', 'Върколак'),
  ('grim-reaper', 'halloween', 'Смърт с коса'),
  ('candle', 'halloween', 'Свещ'),
  ('scarecrow', 'halloween', 'Плашило'),
  ('gravestones', 'halloween', 'Надгробни камъни'),
  ('grim-reaper-statue', 'halloween', 'Статуетка Смърт с коса'),
  ('dr-doom', 'halloween', 'Доктор Дуум'),
  ('cat', 'animals', 'Коте'),
  ('dog', 'animals', 'Кученце'),
  ('fox', 'animals', 'Лисичка'),
  ('raccoon', 'animals', 'Миеща мечка'),
  ('squirrel', 'animals', 'Катеричка'),
  ('owl', 'animals', 'Бухалче'),
  ('penguin', 'animals', 'Пингвин'),
  ('panda', 'animals', 'Панда'),
  ('koala', 'animals', 'Коала'),
  ('capybara', 'animals', 'Капибара'),
  ('axolotl', 'animals', 'Аксолотъл'),
  ('dragon', 'animals', 'Драконче'),
  ('triceratops', 'animals', 'Трицератопс'),
  ('turtle', 'animals', 'Костенурка'),
  ('frog', 'animals', 'Жабка'),
  ('duck', 'animals', 'Патенце'),
  ('goose', 'animals', 'Гъска'),
  ('chicken', 'animals', 'Пиленце'),
  ('pig', 'animals', 'Прасенце'),
  ('cow', 'animals', 'Кравичка'),
  ('highland-cow', 'animals', 'Шотландска крава'),
  ('sheep', 'animals', 'Овчица'),
  ('goat', 'animals', 'Козле'),
  ('llama', 'animals', 'Лама'),
  ('horse', 'animals', 'Конче'),
  ('elephant', 'animals', 'Слонче'),
  ('giraffe', 'animals', 'Жираф'),
  ('rhino', 'animals', 'Носорог'),
  ('hippo', 'animals', 'Хипопотам'),
  ('monkey', 'animals', 'Маймунка'),
  ('beaver', 'animals', 'Бобър'),
  ('platypus', 'animals', 'Птицечовка'),
  ('mouse', 'animals', 'Мишле'),
  ('bear-mom', 'animals', 'Мама мечка'),
  ('bear-heart', 'animals', 'Мече със сърце'),
  ('exotic-cat', 'animals', 'Екзотична котка'),
  ('pug', 'animals', 'Мопс'),
  ('french-bulldog', 'animals', 'Френски булдог'),
  ('boston-terrier', 'animals', 'Бостън териер'),
  ('chameleon', 'animals', 'Хамелеон'),
  ('snail', 'animals', 'Охлювче'),
  ('worm', 'animals', 'Червейче'),
  ('spider', 'animals', 'Паяче'),
  ('crab', 'animals', 'Раче'),
  ('octopus', 'animals', 'Октопод'),
  ('jellyfish', 'animals', 'Медуза'),
  ('shark', 'animals', 'Акула'),
  ('pufferfish', 'animals', 'Риба балон'),
  ('blobfish', 'animals', 'Риба капка'),
  ('flamingo', 'animals', 'Фламинго'),
  ('moai', 'animals', 'Моаи'),
  ('flexi-chameleon', 'animals', 'Гъвкав хамелеон'),
  ('flexi-goose', 'animals', 'Мини гъвкава гъска'),
  ('flexi-octopus', 'animals', 'Мини гъвкав октопод'),
  ('flexi-dog', 'animals', 'Мини гъвкаво кученце'),
  ('flexi-cat', 'animals', 'Мини гъвкаво коте'),
  ('flexi-snake', 'animals', 'Гъвкаво змийче'),
  ('flexi-brontosaurus', 'animals', 'Гъвкав бронтозавър'),
  ('flexi-snake-long', 'animals', 'Гъвкава змия'),
  ('cute-swan', 'animals', 'Лебедче'),
  ('spiral-butterfly', 'decor', 'Спирална пеперуда'),
  ('spiral-wolf', 'decor', 'Спирален вълк'),
  ('spiral-phoenix', 'decor', 'Спирален феникс'),
  ('twisted-rose', 'decor', 'Спирална роза'),
  ('twisted-lily', 'decor', 'Спирална лилия'),
  ('spiral-tulip', 'decor', 'Спирално лале'),
  ('spiral-daisy', 'decor', 'Спирална маргаритка'),
  ('twisted-sunflower', 'decor', 'Спирален слънчоглед'),
  ('calla-lily', 'decor', 'Кала'),
  ('spiral-rabbit', 'decor', 'Спирален заек'),
  ('line-rabbit', 'decor', 'Линеен заек'),
  ('minimal-rabbit', 'decor', 'Минималистичен заек'),
  ('box-butterfly', 'decor', 'Пеперуда в кутия'),
  ('deer-decor', 'decor', 'Декоративен елен'),
  ('lowpoly-doberman', 'decor', 'Нискополигонален доберман'),
  ('dino-cave', 'decor', 'Пещера на динозаври'),
  ('ice-cave', 'decor', 'Ледена пещера'),
  ('orange-cave', 'decor', 'Оранжева пещерка'),
  ('floating-heart-keychain', 'gifts', 'Ключодържател с плаващо сърце'),
  ('heartbeat-keychain', 'gifts', 'Ключодържател «Сърдечен ритъм»'),
  ('ghosts-in-love', 'gifts', 'Влюбени призраци'),
  ('double-bowl', 'gifts', 'Двойна купичка'),
  ('easter-bunny', 'animals', 'Великденско зайче'),
  ('sleeping-bunny-egg', NULL, 'Спящо зайче с яйце'),
  ('sleeping-bunny', NULL, 'Спящо зайче'),
  ('spiral-egg', NULL, 'Спирално великденско яйце'),
  ('cute-bunny', NULL, 'Сладко зайче'),
  ('crystal-bunny', NULL, 'Кристално зайче'),
  ('bunny-egg-silhouette', NULL, 'Яйце със силует на заек'),
  ('bunny-egg-silhouette-classic', NULL, 'Яйце със силует на заек (класика)'),
  ('hero-1', 'heroes', 'Герой 1'),
  ('hero-2', 'heroes', 'Герой 2'),
  ('hero-3', 'heroes', 'Герой 3'),
  ('hero-4', 'heroes', 'Герой 4'),
  ('hero-5', 'heroes', 'Герой 5'),
  ('hero-6', 'heroes', 'Герой 6'),
  ('hero-7', 'heroes', 'Герой 7'),
  ('hero-8', 'heroes', 'Герой 8'),
  ('hero-9', 'heroes', 'Герой 9'),
  ('hero-10', 'heroes', 'Герой 10'),
  ('hero-11', 'heroes', 'Герой 11'),
  ('hero-12', 'heroes', 'Герой 12'),
  ('hero-13', 'heroes', 'Герой 13'),
  ('hero-14', 'heroes', 'Герой 14'),
  ('hero-15', 'heroes', 'Герой 15'),
  ('hero-16', 'heroes', 'Герой 16'),
  ('hero-17', 'heroes', 'Герой 17'),
  ('hero-18', 'heroes', 'Герой 18'),
  ('hero-19', 'heroes', 'Герой 19'),
  ('hero-20', 'heroes', 'Герой 20')
) AS v(id, category, name_bg)
WHERE p.id = v.id AND (p.category IS NULL OR p.name_bg IS NULL);

-- "off" = not shown and not for sale, for whatever reason.
CREATE OR REPLACE VIEW alessandro_products_state AS
SELECT p.id, p.title, p.description, p.price, p.hidden, p.images, p.stock_status, p.stock_qty,
       p.category, p.name_bg, p.sizes, p.popular, p.deleted, p.created_at,
       (p.hidden OR p.deleted OR COALESCE(c.deleted, false)) AS off
FROM alessandro_products p LEFT JOIN alessandro_categories c ON c.id = p.category;

-- Public catalogue. "hidden" is the final answer for the site and for older versions of the Android app;
-- "own_hidden" is the switch set by the owner, for the admin panel.
CREATE OR REPLACE FUNCTION alessandro_catalog() RETURNS json LANGUAGE sql STABLE AS $fn$
  SELECT json_build_object(
    'products', COALESCE((SELECT json_object_agg(id, json_build_object(
        'title', title, 'description', description, 'price', price, 'hidden', off, 'own_hidden', hidden, 'deleted', deleted,
        'images', images, 'stock_status', stock_status, 'stock_qty', stock_qty,
        'category', category, 'sizes', sizes, 'popular', popular) ORDER BY created_at NULLS FIRST, id)
      FROM alessandro_products_state), '{}'::json),
    'categories', COALESCE((SELECT json_agg(json_build_object('id', id, 'name_en', name_en, 'name_bg', name_bg, 'deleted', deleted)
        ORDER BY sort, created_at, id) FROM alessandro_categories), '[]'::json),
    'settings', COALESCE((SELECT json_object_agg(key, value) FROM alessandro_shop_settings
        WHERE key IN ('shipping_bg', 'shipping_eu', 'shop_open', 'contact_email')), '{}'::json));
$fn$;

-- Everything the order service needs. Server side only: the settings include the private order e-mail.
CREATE OR REPLACE FUNCTION alessandro_shop_data() RETURNS json LANGUAGE sql STABLE AS $fn$
  SELECT json_build_object(
    'products', COALESCE((SELECT json_object_agg(id, json_build_object(
        'name', CASE WHEN id LIKE 'hero-%' OR id LIKE 'p-%' THEN COALESCE(title, name_bg, id) ELSE COALESCE(name_bg, title, id) END,
        'price', CASE WHEN off THEN NULL ELSE price END, 'sizes', sizes, 'category', category))
      FROM alessandro_products_state), '{}'::json),
    'settings', COALESCE((SELECT json_object_agg(key, value) FROM alessandro_shop_settings), '{}'::json),
    'stock', COALESCE((SELECT json_object_agg(id, json_build_object('s', stock_status, 'q', stock_qty))
      FROM alessandro_products WHERE stock_status IS NOT NULL), '{}'::json));
$fn$;

-- Sizes sent by the admin panel: sorted and rounded. The JSON string "standard" for the standard set, NULL when they are not valid.
CREATE OR REPLACE FUNCTION alessandro_sizes(v jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE AS $fn$
DECLARE r jsonb; n int; d int; ok boolean;
BEGIN
  IF v IS NULL OR jsonb_typeof(v) <> 'array' OR jsonb_array_length(v) NOT BETWEEN 1 AND 12 THEN RETURN NULL; END IF;
  SELECT bool_and(COALESCE(jsonb_typeof(x->'s') = 'number' AND jsonb_typeof(x->'p') = 'number', false)) INTO ok FROM jsonb_array_elements(v) x;
  IF NOT ok THEN RETURN NULL; END IF;
  SELECT jsonb_agg(jsonb_build_object('s', trim_scale(s), 'p', trim_scale(p)) ORDER BY s), count(*), count(DISTINCT s),
         bool_and(s BETWEEN 0.5 AND 200 AND p BETWEEN 0.5 AND 10000)
    INTO r, n, d, ok
    FROM (SELECT round((x->>'s')::numeric, 1) AS s, round((x->>'p')::numeric, 2) AS p FROM jsonb_array_elements(v) x) t;
  IF NOT ok OR n <> d THEN RETURN NULL; END IF;
  IF r = '[{"s": 5, "p": 5}, {"s": 10, "p": 10}, {"s": 15, "p": 15}]'::jsonb THEN RETURN '"standard"'::jsonb; END IF;
  RETURN r;
END;
$fn$;

CREATE OR REPLACE FUNCTION alessandro_catalog_admin(tok text, q jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(q->>'action', '');
  pid text := left(COALESCE(q->>'id', ''), 60);
  row_ alessandro_products%ROWTYPE;
  sz jsonb;
  st text; qty int;
  t text; t2 text;
  hid boolean;
  img uuid;
  list jsonb;
  slug text; n int;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM alessandro_admin_sessions
      WHERE token_hash = encode(sha256(convert_to(COALESCE(tok, ''), 'UTF8')), 'hex') AND expires_at > now()) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'auth', 'status', 401);
  END IF;

  IF act = 'product_add' THEN
    IF NOT EXISTS (SELECT 1 FROM alessandro_categories WHERE id = q->>'category' AND NOT deleted) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'category', 'status', 400);
    END IF;
    IF (SELECT count(*) FROM alessandro_products) >= 1000 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'too_many', 'status', 400);
    END IF;
    pid := 'p-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
    -- The price is stored at once, so the new piece can be ordered and paid as soon as it is shown.
    INSERT INTO alessandro_products (id, price, hidden, category, created_at, updated_at) VALUES (pid, 5, true, q->>'category', now(), now());
    RETURN jsonb_build_object('ok', true, 'id', pid);
  END IF;

  IF act = 'category_add' THEN
    t := left(trim(COALESCE(q->>'name_en', '')), 60);
    t2 := left(trim(COALESCE(q->>'name_bg', '')), 60);
    IF t = '' THEN t := t2; END IF;
    IF t2 = '' THEN t2 := t; END IF;
    IF t = '' THEN RETURN jsonb_build_object('ok', false, 'error', 'name', 'status', 400); END IF;
    IF EXISTS (SELECT 1 FROM alessandro_categories WHERE NOT deleted AND (lower(name_en) = lower(t) OR lower(name_bg) = lower(t2))) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'category_exists', 'status', 400);
    END IF;
    IF (SELECT count(*) FROM alessandro_categories WHERE NOT deleted) >= 40 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'too_many', 'status', 400);
    END IF;
    slug := left(trim(BOTH '-' FROM regexp_replace(lower(t), '[^a-z0-9]+', '-', 'g')), 40);
    IF slug = '' OR slug IN ('popular', 'all') OR EXISTS (SELECT 1 FROM alessandro_categories WHERE id = slug) THEN
      slug := trim(BOTH '-' FROM slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    END IF;
    SELECT COALESCE(max(sort), 0) + 10 INTO n FROM alessandro_categories;
    INSERT INTO alessandro_categories (id, name_en, name_bg, sort) VALUES (slug, t, t2, n);
    RETURN jsonb_build_object('ok', true, 'id', slug);
  END IF;

  IF act IN ('category_delete', 'category_restore') THEN
    UPDATE alessandro_categories SET deleted = (act = 'category_delete') WHERE id = pid;
    IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'id', 'status', 400); END IF;
    RETURN jsonb_build_object('ok', true);
  END IF;

  -- Everything below works on one existing product.
  SELECT * INTO row_ FROM alessandro_products WHERE id = pid FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'id', 'status', 400); END IF;

  IF act IN ('product_delete', 'product_restore') THEN
    UPDATE alessandro_products SET deleted = (act = 'product_delete'), updated_at = now() WHERE id = pid;
    RETURN jsonb_build_object('ok', true);
  END IF;

  IF act = 'product_save' THEN
    sz := alessandro_sizes(q->'sizes');
    IF sz IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'sizes', 'status', 400); END IF;
    IF sz = '"standard"'::jsonb THEN sz := NULL; END IF;
    IF q->>'category' IS DISTINCT FROM row_.category
       AND NOT EXISTS (SELECT 1 FROM alessandro_categories WHERE id = q->>'category' AND NOT deleted) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'category', 'status', 400);
    END IF;
    st := COALESCE(q->>'stock_status', '');
    IF st NOT IN ('', 'in_stock', 'sold_out', 'available', 'coming_soon') THEN RETURN jsonb_build_object('ok', false, 'error', 'stock', 'status', 400); END IF;
    IF st = 'available' THEN
      IF COALESCE(q->>'stock_qty', '') !~ '^\d{1,4}\Z' THEN RETURN jsonb_build_object('ok', false, 'error', 'stock', 'status', 400); END IF;
      qty := (q->>'stock_qty')::int;
      IF qty = 0 THEN st := 'sold_out'; END IF;
    END IF;
    hid := COALESCE((q->>'hidden')::boolean, true);
    t := NULLIF(left(trim(COALESCE(q->>'title', '')), 200), '');
    IF NOT hid AND (pid LIKE 'hero-%' OR pid LIKE 'p-%') AND (t IS NULL OR jsonb_array_length(COALESCE(row_.images, '[]'::jsonb)) = 0) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'incomplete', 'status', 400);
    END IF;
    UPDATE alessandro_products SET title = t, description = NULLIF(left(trim(COALESCE(q->>'description', '')), 5000), ''),
      hidden = hid, category = q->>'category', sizes = sz, popular = COALESCE((q->>'popular')::boolean, popular),
      price = COALESCE(price, (sz->0->>'p')::numeric, 5),
      stock_status = NULLIF(st, ''), stock_qty = qty, updated_at = now()
    WHERE id = pid;
    RETURN jsonb_build_object('ok', true);
  END IF;

  IF act = 'upload' THEN
    IF COALESCE(q->>'mime', '') NOT IN ('image/jpeg', 'image/webp', 'image/png') THEN RETURN jsonb_build_object('ok', false, 'error', 'mime', 'status', 400); END IF;
    IF length(COALESCE(q->>'data', '')) NOT BETWEEN 100 AND 3000000 OR q->>'data' !~ '^[A-Za-z0-9+/]+=*\Z' THEN
      RETURN jsonb_build_object('ok', false, 'error', 'image', 'status', 400);
    END IF;
    IF jsonb_array_length(COALESCE(row_.images, '[]'::jsonb)) >= 8 THEN RETURN jsonb_build_object('ok', false, 'error', 'too_many_images', 'status', 400); END IF;
    INSERT INTO alessandro_images (product_id, mime, data) VALUES (pid, q->>'mime', q->>'data') RETURNING id INTO img;
    UPDATE alessandro_products SET images = COALESCE(images, '[]'::jsonb) || jsonb_build_array(img::text), updated_at = now() WHERE id = pid RETURNING images INTO list;
    RETURN jsonb_build_object('ok', true, 'image_id', img, 'images', list);
  END IF;

  IF act = 'images' THEN
    IF jsonb_typeof(q->'images') IS DISTINCT FROM 'array' THEN RETURN jsonb_build_object('ok', false, 'error', 'images', 'status', 400); END IF;
    SELECT COALESCE(jsonb_agg(x ORDER BY ord), '[]'::jsonb) INTO list
      FROM jsonb_array_elements_text(q->'images') WITH ORDINALITY AS a(x, ord) WHERE COALESCE(row_.images, '[]'::jsonb) ? x;
    IF list = '[]'::jsonb AND NOT row_.hidden AND (pid LIKE 'hero-%' OR pid LIKE 'p-%') THEN
      RETURN jsonb_build_object('ok', false, 'error', 'last_photo', 'status', 400);
    END IF;
    UPDATE alessandro_products SET images = list, updated_at = now() WHERE id = pid;
    DELETE FROM alessandro_images WHERE product_id = pid AND NOT (list ? id::text);
    RETURN jsonb_build_object('ok', true, 'images', list);
  END IF;

  RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400);
END;
$fn$;
