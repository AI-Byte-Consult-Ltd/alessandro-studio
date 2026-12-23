import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, ImagePlus, Loader2, LogOut, MapPin, Plus, RefreshCw, Trash2 } from "lucide-react";
import { STANDARD_SIZES, descFor, isAdded, isBlank, type Category, type Product } from "@/data/products";
import { CATALOG_API, imageUrl } from "@/data/shop";
import { allCategories, allProducts, categoryName, sizesOf, type CatalogCategory, type CatalogOverride, type CatalogResponse } from "@/contexts/ShopContext";
import { DICT } from "@/i18n";

import { AuthError, adminCall, catalogCall, errorText, getToken, preparePhoto, setToken } from "./api";
import Stats from "./Stats";
import Sections from "./Sections";
import { OWN_KEY } from "@/lib/visits";

const input = "w-full rounded-lg border-2 border-border bg-white px-3 py-2 text-sm focus:border-holly focus:outline-none";
const btn = "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50";

// ---------- Orders ----------
interface OrderItem { id: string; name: string; qty: number; price: number }
interface Order {
  ref: string;
  created_at: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  customer_name: string;
  email: string;
  phone: string;
  locker_id: string;
  locker_address: string;
  locker_postal: string | null;
  note: string | null;
  status: string;
  email_sent: boolean;
}
const STATUS: Record<string, { label: string; cls: string }> = {
  awaiting_payment: { label: "Ждёт оплаты", cls: "bg-amber-100 text-amber-900" },
  paid: { label: "Оплачен", cls: "bg-green-100 text-green-900" },
  shipped: { label: "Отправлен", cls: "bg-sky-100 text-sky-900" },
  cancelled: { label: "Отменён", cls: "bg-gray-200 text-gray-700" },
};
const eur = (n: number) => "€" + Number(n).toFixed(2);

const Orders = ({ onAuth }: { onAuth: () => void }) => {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  // Statuses the owner chose to hide (kept in this browser).
  const [hidden, setHidden] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem("as_admin_hidden_status") || "[]");
      return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  });
  const toggleHidden = (k: string) =>
    setHidden((list) => {
      const next = list.includes(k) ? list.filter((x) => x !== k) : [...list, k];
      localStorage.setItem("as_admin_hidden_status", JSON.stringify(next));
      return next;
    });

  const load = useCallback(async () => {
    setErr("");
    try {
      const r = await adminCall<{ orders: Order[] }>("orders");
      setOrders(r.orders ?? []);
    } catch (e) {
      if (e instanceof AuthError) return onAuth();
      setErr(errorText(e));
    }
  }, [onAuth]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (ref: string, status: string) => {
    setBusy(ref);
    try {
      await adminCall("order_status", { ref, status });
      setOrders((list) => (list ?? []).map((o) => (o.ref === ref ? { ...o, status } : o)));
    } catch (e) {
      if (e instanceof AuthError) return onAuth();
      setErr(errorText(e));
    } finally {
      setBusy("");
    }
  };

  const waiting = (orders ?? []).filter((o) => o.status === "awaiting_payment").length;
  const count = (k: string) => (orders ?? []).filter((o) => o.status === k).length;
  const shown = (orders ?? []).filter((o) => !hidden.includes(o.status));

  return (
    <section className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-holly">
          Заказы {orders ? `(${orders.length}${waiting ? `, ждут оплаты: ${waiting}` : ""})` : ""}
        </h2>
        <button onClick={load} className={`${btn} border-2 border-border bg-white`}>
          <RefreshCw className="h-4 w-4" /> Обновить
        </button>
      </div>
      {orders && orders.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Показывать:</span>
          {Object.entries(STATUS).map(([k, v]) => {
            const on = !hidden.includes(k);
            return (
              <button
                key={k}
                onClick={() => toggleHidden(k)}
                aria-pressed={on}
                className={`rounded-full border-2 px-3 py-1 font-bold ${on ? `border-transparent ${v.cls}` : "border-border bg-white text-muted-foreground line-through"}`}
              >
                {v.label} ({count(k)})
              </button>
            );
          })}
        </div>
      )}
      {err && <p className="text-sm font-semibold text-holly">{err}</p>}
      {!orders && !err && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Загрузка…</p>}
      {orders && orders.length === 0 && <p className="text-sm text-muted-foreground">Заказов пока нет.</p>}
      {orders && orders.length > 0 && shown.length === 0 && <p className="text-sm text-muted-foreground">Все заказы скрыты фильтром.</p>}
      <div className="space-y-3">
        {shown.map((o) => {
          const st = STATUS[o.status] ?? { label: o.status, cls: "bg-gray-100" };
          return (
            <article key={o.ref} className="space-y-2 rounded-xl border-2 border-border bg-white p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold">{o.ref}</span>
                <span className="text-muted-foreground">{new Date(o.created_at).toLocaleString("ru-RU", { timeZone: "Europe/Sofia" })}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${st.cls}`}>{st.label}</span>
              </div>
              <ul className="space-y-0.5">
                {o.items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-2">
                    <span>{it.name} × {it.qty}</span>
                    <span className="tabular-nums">{it.price ? eur(it.price * it.qty) : "бесплатно"}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-2 text-muted-foreground"><span>Доставка BOX NOW</span><span className="tabular-nums">{eur(o.shipping)}</span></li>
                <li className="flex justify-between gap-2 font-extrabold"><span>Итого</span><span className="tabular-nums">{eur(o.total)}</span></li>
              </ul>
              <p className="flex gap-1.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-holly" /><span>{o.locker_address}{o.locker_postal ? `, ${o.locker_postal}` : ""} <span className="text-muted-foreground">(автомат {o.locker_id})</span></span></p>
              <p>{o.customer_name} · <a className="underline" href={`tel:${o.phone}`}>{o.phone}</a> · <a className="underline" href={`mailto:${o.email}`}>{o.email}</a></p>
              {o.note && <p className="text-muted-foreground">«{o.note}»</p>}
              <p className="text-xs text-muted-foreground">{o.email_sent ? "Письмо покупателю отправлено" : "Письмо покупателю не ушло"}</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(STATUS).map(([k, v]) => (
                  <button
                    key={k}
                    disabled={busy === o.ref || o.status === k}
                    onClick={() => setStatus(o.ref, k)}
                    className={`${btn} border-2 ${o.status === k ? "border-holly bg-holly text-white" : "border-border bg-white"}`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

// ---------- Login ----------
const Login = ({ onIn }: { onIn: () => void }) => {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const r = await adminCall<{ token: string }>("login", { password: pw });
      setToken(r.token);
      setPw("");
      onIn();
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-24 max-w-sm space-y-4 rounded-2xl border-2 border-border bg-card p-6">
      <h1 className="font-festive text-3xl text-holly">Alessandro Studio</h1>
      <p className="text-sm text-muted-foreground">Вход для администратора.</p>
      <input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Пароль" className={input} autoFocus />
      {err && <p className="text-sm font-semibold text-holly">{err}</p>}
      <button disabled={busy || !pw} className={`${btn} w-full bg-holly text-white`}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Войти
      </button>
    </form>
  );
};

// ---------- Shop settings ----------
const Settings = ({ settings, onAuth }: { settings: Record<string, string>; onAuth: () => void }) => {
  const [bg, setBg] = useState(settings.shipping_bg ?? "");
  const [eu, setEu] = useState(settings.shipping_eu ?? "");
  const [email, setEmail] = useState(settings.contact_email ?? "");
  const [owner, setOwner] = useState<string | null>(null);
  useEffect(() => {
    adminCall<{ owner_email?: string }>("check")
      .then((r) => setOwner(r.owner_email ?? ""))
      .catch(() => setOwner(""));
  }, []);
  const [open, setOpen] = useState(settings.shop_open === "true");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setMsg("");
    try {
      await adminCall("settings", { shipping_bg: bg.replace(",", "."), shipping_eu: eu.replace(",", "."), contact_email: email, shop_open: open, ...(owner === null ? {} : { owner_email: owner }) });
      setMsg("Сохранено ✓");
    } catch (e) {
      if (e instanceof AuthError) return onAuth();
      setMsg(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
      <h2 className="text-xl font-extrabold text-holly">Магазин</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">
          Доставка по Болгарии, €
          <input value={bg} onChange={(e) => setBg(e.target.value)} inputMode="decimal" className={input} placeholder="например 5" />
        </label>
        <label className="text-sm font-semibold">
          Доставка по ЕС, €
          <input value={eu} onChange={(e) => setEu(e.target.value)} inputMode="decimal" className={input} placeholder="например 12" />
        </label>
        <label className="text-sm font-semibold">
          E-mail магазина (в подвале сайта)
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className={input} placeholder="необязательно" />
        </label>
      </div>
      <label className="block text-sm font-semibold">
        E-mail для уведомлений о новых заказах (не показывается на сайте)
        <input value={owner ?? ""} onChange={(e) => setOwner(e.target.value)} disabled={owner === null} type="email" className={input} placeholder="ваш e-mail" />
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} className="h-5 w-5 accent-[hsl(var(--holly))]" />
        Магазин открыт: покупатели могут оформлять заказы (нужна доставка по Болгарии; без суммы по ЕС зона ЕС показывается «ожидается»; товар без цены заказать нельзя)
      </label>
      <div className="flex items-center gap-3">
        <button onClick={save} disabled={busy} className={`${btn} bg-holly text-white`}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Сохранить
        </button>
        <span className="text-sm text-muted-foreground">{msg}</span>
      </div>
    </section>
  );
};

// ---------- One product ----------
interface SizeRow {
  size: string;
  price: string;
}
const rowsOf = (list: { size: number; price: number }[]): SizeRow[] => list.map((s) => ({ size: String(s.size), price: String(s.price) }));
const decimal = (s: string) => Number(s.trim().replace(",", "."));

const STOCK_LABEL: Record<string, string> = {
  "": "Обычная продажа (без надписи)",
  in_stock: "В наличии (надпись, без количества)",
  available: "В наличии: указать количество",
  sold_out: "Sold Out (купить нельзя)",
  coming_soon: "Coming Soon (цена видна, купить нельзя)",
};

interface EditorProps {
  p: Product;
  raw?: CatalogOverride;
  categories: CatalogCategory[];
  /** Reads the catalogue again after a change. */
  onChange: () => Promise<void>;
  onAuth: () => void;
}

const ProductEditor = ({ p, raw, categories, onChange, onAuth }: EditorProps) => {
  const initial = useMemo(
    () => ({
      title: raw?.title?.trim() || p.title,
      // Pre-filled with exactly what the site shows now (owner's word 10.12): his own text or the standard one.
      descEn: descFor(raw?.description, "en") || (isBlank(p) ? "" : DICT.en.kindText[p.kind]),
      descBg: descFor(raw?.description, "bg") || (isBlank(p) ? "" : DICT.bg.kindText[p.kind]),
      category: raw?.category || p.category,
      popular: raw?.popular ?? p.popular,
      // Kept as text, so the fields can be edited freely and compared with the saved ones.
      sizes: JSON.stringify(rowsOf(sizesOf(raw) ?? p.sizes)),
      hidden: raw ? !!(raw.own_hidden ?? raw.hidden) : p.hidden,
      stock: ["in_stock", "sold_out", "available", "coming_soon"].includes(raw?.stock_status ?? "") ? (raw?.stock_status as string) : "",
      qty: raw?.stock_qty === null || raw?.stock_qty === undefined ? "" : String(raw.stock_qty),
    }),
    [raw, p],
  );
  const [f, setF] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [images, setImages] = useState<string[]>(raw?.images ?? []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const sizes = JSON.parse(f.sizes) as SizeRow[];
  const setSizes = (list: SizeRow[]) => setF({ ...f, sizes: JSON.stringify(list) });
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  // A field changed since the last save is highlighted, so it is clear what is being edited.
  const ed = (k: keyof typeof f) => (f[k] !== saved[k] ? " !border-amber-500 !bg-amber-50" : "");

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg("");
    try {
      await fn();
    } catch (e) {
      if (e instanceof AuthError) return onAuth();
      setMsg(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      if (isBlank(p) && !f.hidden && (!f.title.trim() || images.length === 0)) {
        throw new Error("incomplete");
      }
      const list = sizes.map((s) => ({ s: decimal(s.size), p: decimal(s.price) })).sort((a, b) => a.s - b.s);
      if (!list.length || list.some((x) => !(x.s >= 0.5 && x.s <= 200 && x.p >= 0.5 && x.p <= 10000)) || new Set(list.map((x) => x.s)).size < list.length) {
        throw new Error("sizes");
      }
      let next = f;
      const qty = Number(f.qty.trim());
      if (f.stock === "available" && (f.qty.trim() === "" || !Number.isInteger(qty) || qty < 0 || qty > 9999)) {
        throw new Error("Укажите количество в наличии: целое число от 0 до 9999");
      }
      // 0 pieces left = Sold Out, as on the site.
      if (f.stock === "available" && qty === 0) next = { ...f, stock: "sold_out", qty: "0" };
      if (f.stock !== "available" && next.stock !== "sold_out") next = { ...next, qty: "" };
      const en = f.descEn.trim();
      const bg = f.descBg.trim();
      // Unchanged standard texts are stored as empty, so the site keeps its own per-language text.
      const description =
        en === DICT.en.kindText[p.kind] && bg === DICT.bg.kindText[p.kind] ? "" : en === bg ? en : JSON.stringify({ en, bg });
      next = { ...next, sizes: JSON.stringify(list.map((x) => ({ size: String(x.s), price: String(x.p) }))) };
      await catalogCall("product_save", {
        id: p.id, title: f.title, description, sizes: list, category: f.category, popular: f.popular, hidden: f.hidden,
        stock_status: f.stock, ...(f.stock === "available" ? { stock_qty: qty } : {}),
      });
      setF(next);
      setSaved(next);
      setMsg("Сохранено ✓");
      await onChange();
    });

  const removeProduct = () => {
    if (!window.confirm(`Удалить товар «${saved.title || p.name.ru}»? Он пропадёт с сайта. Вернуть его можно в блоке «Удалённое».`)) return;
    void run(async () => {
      await catalogCall("product_delete", { id: p.id });
      await onChange();
    });
  };

  const upload = (files: FileList | null) =>
    run(async () => {
      if (!files) return;
      let list = images;
      for (const file of Array.from(files)) {
        if (list.length >= 8) throw new Error("too_many_images");
        setMsg(`Загружаю ${file.name}…`);
        const photo = await preparePhoto(file);
        const r = await catalogCall<{ images: string[] }>("upload", { id: p.id, ...photo });
        list = r.images;
        setImages(list);
      }
      setMsg("Фото загружено ✓");
    });

  const setOrder = (next: string[]) =>
    run(async () => {
      const r = await catalogCall<{ images: string[] }>("images", { id: p.id, images: next });
      setImages(r.images ?? next);
    });

  const move = (i: number, d: -1 | 1) => {
    const next = [...images];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const remove = (i: number) => {
    if (!window.confirm("Удалить это фото?")) return;
    setOrder(images.filter((_, n) => n !== i));
  };

  return (
    <li className={`space-y-3 rounded-2xl border-2 bg-card p-4 ${f.hidden ? "border-dashed border-muted-foreground/40 opacity-75" : "border-border"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {categoryName(raw?.category || p.category, "ru", categories)} · {isAdded(p.id) ? saved.title || p.name.ru : p.name.ru} · <code>{p.id}</code>
        </p>
        {p.mw > 0 && <a href={`https://makerworld.com/en/models/${p.mw}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-holly underline">
          Модель на MakerWorld <ExternalLink className="h-3 w-3" />
        </a>}
      </div>

      <div className="flex flex-wrap gap-2">
        {images.map((id, i) => (
          <div key={id} className="relative h-24 w-24 overflow-hidden rounded-lg border-2 border-border">
            <img src={imageUrl(id)} alt="" className="h-full w-full object-cover" loading="lazy" />
            {i === 0 && <span className="absolute left-1 top-1 rounded bg-holly px-1 text-[10px] font-bold text-white">главное</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 text-white">
              <button onClick={() => move(i, -1)} disabled={busy || i === 0} className="p-1 disabled:opacity-30" aria-label="Левее">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button onClick={() => remove(i)} disabled={busy} className="p-1" aria-label="Удалить">
                <Trash2 className="h-4 w-4" />
              </button>
              <button onClick={() => move(i, 1)} disabled={busy || i === images.length - 1} className="p-1 disabled:opacity-30" aria-label="Правее">
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {images.length === 0 && !isBlank(p) && (
          <div className="relative h-24 w-24 overflow-hidden rounded-lg border-2 border-border">
            <img src={`/products/${p.id}.webp`} alt="" className="h-full w-full object-cover" loading="lazy" />
            <span className="absolute left-1 top-1 rounded bg-holly px-1 text-[10px] font-bold text-white">на сайте сейчас</span>
          </div>
        )}
        {images.length < 8 && (
          <label className={`flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-holly/50 text-xs font-bold text-holly ${busy ? "pointer-events-none opacity-50" : ""}`}>
            <ImagePlus className="h-6 w-6" /> Добавить фото
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => (upload(e.target.files), (e.target.value = ""))} />
          </label>
        )}
      </div>

      {images.length === 0 && (
        <p className="text-xs text-muted-foreground">{isBlank(p) ? "Пустой товар: добавьте название и фото, снимите галочку «Скрыть с сайта» и нажмите «Сохранить»." : "Сейчас на сайте стандартное фото модели. Загрузите своё, и оно заменит его."}</p>
      )}

      <label className="block text-sm font-semibold">
        Название
        <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={200} className={input + ed("title")} />
      </label>
      <label className="block text-sm font-semibold">
        Описание, English
        <textarea value={f.descEn} onChange={(e) => setF({ ...f, descEn: e.target.value })} maxLength={2400} rows={3} placeholder={isBlank(p) ? DICT.en.kindText[p.kind] : undefined} className={input + ed("descEn")} />
      </label>
      <label className="block text-sm font-semibold">
        Описание, Български
        <textarea value={f.descBg} onChange={(e) => setF({ ...f, descBg: e.target.value })} maxLength={2400} rows={3} placeholder={isBlank(p) ? DICT.bg.kindText[p.kind] : undefined} className={input + ed("descBg")} />
      </label>
      {dirty && <p className="text-xs font-semibold text-amber-700">Есть несохранённые изменения (выделены жёлтым). Нажмите «Сохранить».</p>}
      <div className="flex flex-wrap items-end gap-4">
        <fieldset className="w-full space-y-2">
          <legend className="text-sm font-semibold">Размеры и цены</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s, i) => (
              <div key={i} className={`flex items-center gap-1 rounded-xl border-2 border-border bg-white px-2 py-1 text-sm${ed("sizes")}`}>
                <input
                  value={s.size}
                  onChange={(e) => setSizes(sizes.map((x, n) => (n === i ? { ...x, size: e.target.value } : x)))}
                  inputMode="decimal"
                  aria-label={`Размер ${i + 1}, см`}
                  className="w-12 rounded border border-border px-1 py-1 text-center focus:border-holly focus:outline-none"
                />
                см =
                <input
                  value={s.price}
                  onChange={(e) => setSizes(sizes.map((x, n) => (n === i ? { ...x, price: e.target.value } : x)))}
                  inputMode="decimal"
                  aria-label={`Цена размера ${i + 1}, €`}
                  className="w-14 rounded border border-border px-1 py-1 text-center focus:border-holly focus:outline-none"
                />
                €
                <button
                  type="button"
                  onClick={() => setSizes(sizes.filter((_, n) => n !== i))}
                  disabled={sizes.length === 1}
                  title={sizes.length === 1 ? "Нужен хотя бы один размер" : "Удалить размер"}
                  aria-label={`Удалить размер ${s.size} см`}
                  className="p-1 text-holly disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSizes([...sizes, { size: "", price: "" }])} disabled={sizes.length >= 12} className={`${btn} border-2 border-border bg-white`}>
              <Plus className="h-4 w-4" /> Добавить размер
            </button>
            {f.sizes !== JSON.stringify(rowsOf(STANDARD_SIZES)) && (
              <button type="button" onClick={() => setSizes(rowsOf(STANDARD_SIZES))} className={`${btn} border-2 border-border bg-white`}>
                Вернуть 5, 10 и 15 см
              </button>
            )}
          </div>
        </fieldset>
        <label className="text-sm font-semibold">
          Рубрика
          <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className={`${input} w-auto${ed("category")}`}>
            {categories.filter((c) => !c.deleted).map((c) => (
              <option key={c.id} value={c.id}>{categoryName(c.id, "ru", categories)}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Наличие
          <select value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} className={`${input} w-auto`}>
            {Object.entries(STOCK_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        {f.stock === "available" && (
          <label className="text-sm font-semibold">
            Осталось, шт.
            <input value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value.replace(/\D/g, "") })} inputMode="numeric" placeholder="например 5" className={`${input} w-28`} />
          </label>
        )}
        <label className="flex items-center gap-2 pb-2 text-sm font-semibold">
          <input type="checkbox" checked={f.popular} onChange={(e) => setF({ ...f, popular: e.target.checked })} className="h-5 w-5" />
          Показывать и в «Популярных»
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm font-semibold">
          <input type="checkbox" checked={f.hidden} onChange={(e) => setF({ ...f, hidden: e.target.checked })} className="h-5 w-5" />
          Скрыть с сайта
        </label>
        <button onClick={save} disabled={busy || !dirty} className={`${btn} bg-holly text-white`}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Сохранить
        </button>
        <button onClick={removeProduct} disabled={busy} className={`${btn} border-2 border-border bg-white text-holly`}>
          <Trash2 className="h-4 w-4" /> Удалить товар
        </button>
        <span className="pb-2 text-sm text-muted-foreground" role="status">{msg}</span>
      </div>
    </li>
  );
};

// ---------- Page ----------
const AdminApp = () => {
  const [authed, setAuthed] = useState(!!getToken());
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [q, setQ] = useState("");
  // The product just added stays first in the list.
  const [added, setAdded] = useState("");
  const [only, setOnly] = useState<"" | "nophoto" | "hidden" | "in_stock" | "sold_out" | "available" | "coming_soon">("");

  const onAuth = useCallback(() => {
    setToken("");
    setAuthed(false);
  }, []);

  const load = useCallback(async () => {
    try {
      setData(await fetch(CATALOG_API, { cache: "no-store" }).then((r) => r.json()));
      setLoadErr("");
    } catch {
      setLoadErr("Не удалось загрузить каталог. Обновите страницу.");
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    // This browser is the owner's: its visits are left out of the statistics.
    try {
      localStorage.setItem(OWN_KEY, "1");
    } catch {
      /* storage unavailable */
    }
    adminCall("check").catch((e) => e instanceof AuthError && onAuth());
    void load();
  }, [authed, onAuth, load]);

  if (!authed) return <Login onIn={() => setAuthed(true)} />;

  const logout = async () => {
    try {
      await adminCall("logout");
    } catch {
      /* ignore */
    }
    onAuth();
  };

  const raw = data?.products ?? {};
  const categories = allCategories(data);
  const known = allProducts(data).map((p) => ({ ...p, category: raw[p.id]?.category || p.category }));
  const titleOf = (p: Product) => (isBlank(p) && raw[p.id]?.title?.trim()) || p.name.ru;
  const kept = known.filter((p) => !raw[p.id]?.deleted);
  const deletedCats = new Set(categories.filter((c) => c.deleted).map((c) => c.id));
  const editable = kept.filter((p) => !deletedCats.has(p.category));
  const needle = q.trim().toLowerCase();
  const list = editable.filter((p) => {
    const r = raw[p.id];
    if (cat !== "all" && p.category !== cat) return false;
    if (only === "nophoto" && (r?.images?.length ?? 0) > 0) return false;
    if (only === "hidden" && !(r ? (r.own_hidden ?? r.hidden) : p.hidden)) return false;
    if ((only === "in_stock" || only === "sold_out" || only === "available" || only === "coming_soon") && r?.stock_status !== only) return false;
    if (!needle) return true;
    return [p.id, p.title, r?.title ?? "", p.name.ru, p.name.en, p.name.bg].some((s) => s.toLowerCase().includes(needle));
  }).sort((a, b) => Number(b.id === added) - Number(a.id === added));

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-festive text-3xl text-holly">Alessandro Studio · админка</h1>
          <a href="/" target="_blank" rel="noopener noreferrer" className="text-sm text-holly underline">
            Открыть сайт
          </a>
        </div>
        <button onClick={logout} className={`${btn} border-2 border-border bg-card`}>
          <LogOut className="h-4 w-4" /> Выйти
        </button>
      </header>

      {loadErr && <p className="font-semibold text-holly">{loadErr}</p>}
      {!data && !loadErr && (
        <p className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Загрузка…
        </p>
      )}

      {data && (
        <>
          <Orders onAuth={onAuth} />
          <Stats onAuth={onAuth} productName={(id) => { const p = known.find((x) => x.id === id); return p ? titleOf(p) : id; }} />
          <Settings settings={data.settings ?? {}} onAuth={onAuth} />

          <Sections
            categories={categories}
            products={kept}
            deleted={known.filter((p) => raw[p.id]?.deleted).map((p) => ({ id: p.id, title: titleOf(p) }))}
            onChange={load}
            onAdded={(id, category) => {
              setAdded(id);
              setCat(category);
              setQ("");
              setOnly("");
              setTimeout(() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }), 600);
            }}
            onAuth={onAuth}
          />

          <section id="products" className="scroll-mt-4 space-y-3">
            <h2 className="text-xl font-extrabold text-holly">Товары ({list.length} из {editable.length})</h2>
            <p className="text-sm text-muted-foreground">
              У каждого товара по умолчанию стоит фото автора (разрешение есть); свои фото заменяют его. Изменения видны на сайте сразу после «Сохранить» (обновите страницу сайта).
            </p>
            <div className="flex flex-wrap gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по названию" className={`${input} max-w-xs`} />
              <select value={cat} onChange={(e) => setCat(e.target.value as Category | "all")} className={`${input} w-auto`}>
                <option value="all">Все разделы</option>
                {categories.filter((c) => !c.deleted).map((c) => (
                  <option key={c.id} value={c.id}>
                    {categoryName(c.id, "ru", categories)}
                  </option>
                ))}
              </select>
              <select value={only} onChange={(e) => setOnly(e.target.value as typeof only)} className={`${input} w-auto`}>
                <option value="">Все товары</option>
                <option value="nophoto">Без фото</option>
                <option value="hidden">Скрытые</option>
                <option value="in_stock">В наличии (без количества)</option>
                <option value="available">В наличии (с остатком)</option>
                <option value="sold_out">Sold Out</option>
                <option value="coming_soon">Coming Soon</option>
              </select>
            </div>
            <ul className="space-y-4">
              {list.map((p) => (
                <ProductEditor key={p.id} p={p} raw={raw[p.id]} categories={categories} onChange={load} onAuth={onAuth} />
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
};

export default AdminApp;
