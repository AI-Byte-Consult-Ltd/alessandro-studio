import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ChevronDown, Loader2, RefreshCw } from "lucide-react";
import { VISITS_API } from "@/data/shop";
import { PRODUCTS } from "@/data/products";
import { AuthError, errorText, getToken, setToken } from "./api";

interface Row { name: string; n: number }
interface StatsData {
  since: string | null;
  own_week: number;
  periods: { days: number; visitors: number; views: number; orders: number }[];
  days: { day: string; visitors: number; views: number }[];
  lists: Partial<Record<"refs" | "zones" | "pages" | "devices" | "langs", Row[]>>;
  products: { id: string; opened: number; carted: number }[];
  path: { visitors: number; product: number; cart: number; checkout: number };
  orders: { all: number; waiting: number; paid: number; cancelled: number; revenue: number };
  phones: number;
  latest: { ts: string; path: string; ref: string | null; tz: string | null; device: string | null }[];
}

const num = (n: number) => Number(n).toLocaleString("ru-RU");
const DEVICE: Record<string, string> = { mobile: "телефон", tablet: "планшет", desktop: "компьютер" };
const PERIOD: Record<number, string> = { 1: "Сегодня", 7: "7 дней", 30: "30 дней" };
const refName = (s: string) => (s === "direct" ? "напрямую / по ссылке" : s);
/** "Europe/Sofia" → "Sofia, Europe" */
const zoneName = (s: string) => {
  const p = s.split("/");
  return p.length < 2 ? s : `${p[p.length - 1].replace(/_/g, " ")}, ${p[0]}`;
};
const productName = (id: string) => PRODUCTS.find((p) => p.id === id)?.name.ru ?? id;
const when = (s: string) =>
  new Date(s).toLocaleString("ru-RU", { timeZone: "Europe/Sofia", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Which groups are open (kept in this browser); everything is folded at first.
const OPEN_KEY = "as_admin_stats_open";
const loadOpen = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(OPEN_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

const List = ({ rows, label = (s) => s }: { rows?: Row[]; label?: (s: string) => string }) => {
  if (!rows?.length) return <p className="text-sm text-muted-foreground">Пока нет данных.</p>;
  const max = Math.max(...rows.map((r) => r.n));
  return (
    <ul className="space-y-2 text-sm">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="flex justify-between gap-3">
            <span className="min-w-0 break-words">{label(r.name)}</span>
            <span className="font-bold tabular-nums">{num(r.n)}</span>
          </div>
          <div className="mt-0.5 h-1.5 rounded-full bg-pine" style={{ width: `${Math.max(1, (r.n / max) * 100)}%` }} aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
};

/** Visitors per day: one column a day, the number above it. */
const Days = ({ days }: { days: StatsData["days"] }) => {
  const max = Math.max(1, ...days.map((d) => d.visitors));
  return (
    <ul className="flex items-end gap-0.5 sm:gap-1.5">
      {days.map((d) => {
        const [, m, dd] = d.day.split("-");
        const text = `${dd}.${m}: посетителей ${num(d.visitors)}, просмотров ${num(d.views)}`;
        return (
          <li key={d.day} title={text} aria-label={text} className="group min-w-0 flex-1 text-center text-[11px] tabular-nums sm:text-xs">
            <span className="font-bold">{d.visitors}</span>
            <div className="mx-auto flex h-24 max-w-6 items-end">
              <div className="w-full rounded-t bg-pine group-hover:bg-holly" style={{ height: `${(d.visitors / max) * 100}%`, minHeight: 2 }} />
            </div>
            <span className="text-muted-foreground">{dd}</span>
          </li>
        );
      })}
    </ul>
  );
};

const Stats = ({ onAuth }: { onAuth: () => void }) => {
  const [d, setD] = useState<StatsData | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState<string[]>(loadOpen);

  const load = useCallback(async () => {
    setErr("");
    setBusy(true);
    try {
      const res = await fetch(VISITS_API, { method: "POST", body: JSON.stringify({ action: "stats", token: getToken() }) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setToken("");
        throw new AuthError("auth");
      }
      if (!res.ok || !data.ok) throw new Error(String(data.error || res.status));
      setD(data);
    } catch (e) {
      if (e instanceof AuthError) return onAuth();
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }, [onAuth]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = (k: string) =>
    setOpened((list) => {
      const next = list.includes(k) ? list.filter((x) => x !== k) : [...list, k];
      localStorage.setItem(OPEN_KEY, JSON.stringify(next));
      return next;
    });

  const group = (key: string, title: string, hint: string, body: ReactNode) => {
    const on = opened.includes(key);
    return (
      <div key={key} className="rounded-xl border-2 border-border bg-white">
        <button onClick={() => toggle(key)} aria-expanded={on} className="flex w-full items-center gap-2 px-3 py-2.5 text-left">
          <span className="font-bold">{title}</span>
          <span className="ml-auto min-w-0 truncate text-sm text-muted-foreground">{hint}</span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-holly transition-transform ${on ? "rotate-180" : ""}`} />
        </button>
        {on && <div className="border-t-2 border-border p-3">{body}</div>}
      </div>
    );
  };

  const first = (rows: Row[] | undefined, label: (s: string) => string = (s) => s) => (rows?.length ? `${label(rows[0].name)}: ${num(rows[0].n)}` : "нет данных");
  const l = d?.lists ?? {};
  const steps = d
    ? [
        ["Зашли на сайт", d.path.visitors],
        ["Открыли товар", d.path.product],
        ["Положили в корзину", d.path.cart],
        ["Начали оформление", d.path.checkout],
      ] as const
    : [];

  return (
    <section className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <button onClick={() => toggle("all")} aria-expanded={opened.includes("all")} className="flex items-center gap-2 text-left">
          <h2 className="text-xl font-extrabold text-holly">Статистика</h2>
          <ChevronDown className={`h-5 w-5 text-holly transition-transform ${opened.includes("all") ? "rotate-180" : ""}`} />
        </button>
        <button onClick={load} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-border bg-white px-4 py-2 text-sm font-bold disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Обновить
        </button>
      </div>
      {err && <p className="text-sm font-semibold text-holly">{err}</p>}
      {!d && !err && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Загрузка…</p>}
      {d && (
        <div className="grid grid-cols-3 gap-2">
          {d.periods.map((p) => (
            <div key={p.days} className="rounded-xl border-2 border-border bg-white p-2.5 sm:p-3">
              <p className="text-xs font-bold text-muted-foreground sm:text-sm">{PERIOD[p.days]}</p>
              <p className="text-2xl font-extrabold">{num(p.visitors)}</p>
              <p className="text-xs text-muted-foreground">посетителей<br />просмотров: {num(p.views)}<br />заказов: {num(p.orders)}</p>
            </div>
          ))}
        </div>
      )}
      {d && opened.includes("all") && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Свой счётчик, без cookies: посетитель считается один раз в день, IP-адрес не хранится. Страна видна по часовому поясу браузера. Списки ниже за 30 дней.
            {d.since ? ` Считаем с ${when(d.since)}.` : " Посещений ещё не было."} Ваши просмотры за неделю, в цифры не входят: {num(d.own_week)}.
          </p>
          {group("days", "Последние 14 дней", `сегодня: ${num(d.days[d.days.length - 1]?.visitors ?? 0)}`, <Days days={d.days} />)}
          {group("refs", "Откуда пришли", first(l.refs, refName), <List rows={l.refs} label={refName} />)}
          {group("path", "Путь покупателя", `заказов: ${num(d.orders.all)}, оплачено: ${num(d.orders.paid)}`, (
            <div className="space-y-3 text-sm">
              <ul className="space-y-1">
                {steps.map(([name, n]) => (
                  <li key={name} className="flex justify-between gap-3">
                    <span>{name}</span>
                    <span className="tabular-nums"><b>{num(n)}</b>{d.path.visitors > 0 && ` · ${Math.round((n / d.path.visitors) * 100)}%`}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-border pt-2">
                Заказы за 30 дней, с сайта и из приложения: {num(d.orders.all)}. Оплачено: {num(d.orders.paid)} на €{Number(d.orders.revenue).toFixed(2)}, ждут оплаты: {num(d.orders.waiting)}, отменено: {num(d.orders.cancelled)}.
              </p>
            </div>
          ))}
          {group("products", "Интерес к товарам", d.products.length ? `${productName(d.products[0].id)}: ${num(d.products[0].opened)}` : "нет данных", d.products.length ? (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted-foreground"><th className="pb-1 font-semibold">Товар</th><th className="pb-1 pl-3 text-right font-semibold">Открыли</th><th className="pb-1 pl-3 text-right font-semibold">В корзину</th></tr></thead>
              <tbody>
                {d.products.map((p) => (
                  <tr key={p.id} className="border-t border-border"><td className="py-1">{productName(p.id)}</td><td className="text-right tabular-nums">{num(p.opened)}</td><td className="text-right tabular-nums">{num(p.carted)}</td></tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-sm text-muted-foreground">Пока нет данных.</p>)}
          {group("zones", "Часовой пояс (страна)", first(l.zones, zoneName), <List rows={l.zones} label={zoneName} />)}
          {group("pages", "Страницы", first(l.pages), <List rows={l.pages} />)}
          {group("devices", "Устройства", first(l.devices, (s) => DEVICE[s] ?? s), <List rows={l.devices} label={(s) => DEVICE[s] ?? s} />)}
          {group("langs", "Язык браузера", first(l.langs), <List rows={l.langs} />)}
          {group("app", "Приложение Android", `телефонов с пушами: ${num(d.phones)}`, (
            <p className="text-sm">Разрешили уведомления: <b>{num(d.phones)}</b>. Посещения внутри приложения не считаются, установки видны в Play Console.</p>
          ))}
          {group("latest", "Последние просмотры", d.latest.length ? when(d.latest[0].ts) : "нет данных", d.latest.length ? (
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-sm">
                <thead><tr className="text-left text-muted-foreground">{["Когда", "Страница", "Откуда", "Часовой пояс", "Устройство"].map((h) => <th key={h} className="pb-1 pr-3 font-semibold">{h}</th>)}</tr></thead>
                <tbody>
                  {d.latest.map((v, i) => (
                    <tr key={i} className="border-t border-border">
                      <td className="py-1 pr-3">{when(v.ts)}</td><td className="pr-3">{v.path}</td><td className="pr-3">{v.ref ? refName(v.ref) : "внутри сайта"}</td><td className="pr-3">{zoneName(v.tz ?? "?")}</td><td>{DEVICE[v.device ?? ""] ?? "?"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-sm text-muted-foreground">Пока нет данных.</p>)}
        </div>
      )}
    </section>
  );
};

export default Stats;
