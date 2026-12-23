import { useState } from "react";
import { FolderPlus, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { categoryName, type CatalogCategory } from "@/contexts/ShopContext";
import type { Category, Product } from "@/data/products";
import { AuthError, catalogCall, errorText } from "./api";

const input = "w-full rounded-lg border-2 border-border bg-white px-3 py-2 text-sm focus:border-holly focus:outline-none";
const btn = "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50";

/** Russian for "N товаров". */
export const pieces = (n: number) => {
  const d = n % 10;
  const h = n % 100;
  return `${n} ${d === 1 && h !== 11 ? "товар" : d >= 2 && d <= 4 && (h < 12 || h > 14) ? "товара" : "товаров"}`;
};

interface Props {
  categories: CatalogCategory[];
  /** Every product that is not deleted, with its current section. */
  products: Product[];
  /** Deleted products, to bring back. */
  deleted: { id: string; title: string }[];
  /** Reads the catalogue again after a change. */
  onChange: () => Promise<void>;
  /** A new product was made: show it in the list. */
  onAdded: (id: string, category: Category) => void;
  onAuth: () => void;
}

/** Sections of the shop: add, delete, bring back, and add a product to one of them. */
const Sections = ({ categories, products, deleted, onChange, onAdded, onAuth }: Props) => {
  const [en, setEn] = useState("");
  const [bg, setBg] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const live = categories.filter((c) => !c.deleted);
  const gone = categories.filter((c) => c.deleted);
  const label = (c: CatalogCategory) => categoryName(c.id, "ru", categories);
  const count = (id: string) => products.filter((p) => p.category === id).length;

  const run = async (fn: () => Promise<string>) => {
    setBusy(true);
    setMsg("");
    try {
      const done = await fn();
      await onChange();
      setMsg(done);
    } catch (e) {
      if (e instanceof AuthError) return onAuth();
      setMsg(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const addSection = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await catalogCall("category_add", { name_en: en, name_bg: bg });
      setEn("");
      setBg("");
      return "Рубрика добавлена ✓ На сайте она появится, когда в ней будет хотя бы один открытый товар.";
    });
  };
  const removeSection = (c: CatalogCategory) => {
    const n = count(c.id);
    const more = n ? ` В ней ${pieces(n)}: они тоже пропадут с сайта и из этого списка.` : "";
    if (!window.confirm(`Удалить рубрику «${label(c)}»?${more} Рубрику можно вернуть в блоке «Удалённое».`)) return;
    void run(async () => {
      await catalogCall("category_delete", { id: c.id });
      return `Рубрика «${label(c)}» удалена.`;
    });
  };
  const restore = (action: "category_restore" | "product_restore", id: string, name: string) =>
    void run(async () => {
      await catalogCall(action, { id });
      return `«${name}» снова на месте ✓`;
    });
  const addProduct = (c: CatalogCategory) =>
    void run(async () => {
      const r = await catalogCall<{ id: string }>("product_add", { category: c.id });
      onAdded(r.id, c.id);
      return "Товар добавлен ✓ Он скрыт, пока вы его не откроете.";
    });

  return (
    <section className="space-y-3 rounded-2xl border-2 border-border bg-card p-4" aria-label="Рубрики">
      <h2 className="text-xl font-extrabold text-holly">Рубрики ({live.length})</h2>
      <ul className="divide-y divide-border">
        {live.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-2 py-2">
            <span className="min-w-0 flex-1 break-words text-sm font-semibold">
              {label(c)} <span className="font-normal text-muted-foreground">· {pieces(count(c.id))}</span>
            </span>
            <button onClick={() => addProduct(c)} disabled={busy} className={`${btn} border-2 border-border bg-white`}>
              <Plus className="h-4 w-4" /> Товар
            </button>
            <button onClick={() => removeSection(c)} disabled={busy} className={`${btn} border-2 border-border bg-white !px-3 text-holly`} aria-label={`Удалить рубрику «${label(c)}»`} title="Удалить рубрику">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={addSection} className="flex flex-wrap items-end gap-2">
        <label className="min-w-40 flex-1 text-sm font-semibold">
          Новая рубрика, English
          <input value={en} onChange={(e) => setEn(e.target.value)} maxLength={60} placeholder="например Cars" className={input} />
        </label>
        <label className="min-w-40 flex-1 text-sm font-semibold">
          Български
          <input value={bg} onChange={(e) => setBg(e.target.value)} maxLength={60} placeholder="например Коли" className={input} />
        </label>
        <button type="submit" disabled={busy || (!en.trim() && !bg.trim())} className={`${btn} bg-holly text-white`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FolderPlus className="h-4 w-4" />} Добавить рубрику
        </button>
      </form>
      {msg && <p className="text-sm font-semibold text-muted-foreground" role="status">{msg}</p>}

      {(gone.length > 0 || deleted.length > 0) && (
        <details className="rounded-xl border-2 border-dashed border-border p-3">
          <summary className="cursor-pointer text-sm font-bold">Удалённое ({gone.length + deleted.length})</summary>
          <ul className="mt-2 divide-y divide-border">
            {gone.map((c) => (
              <li key={c.id} className="flex items-center gap-2 py-2 text-sm">
                <span className="min-w-0 flex-1 break-words">Рубрика «{label(c)}» · {pieces(count(c.id))}</span>
                <button onClick={() => restore("category_restore", c.id, label(c))} disabled={busy} className={`${btn} border-2 border-border bg-white`}>
                  <RotateCcw className="h-4 w-4" /> Вернуть
                </button>
              </li>
            ))}
            {deleted.map((p) => (
              <li key={p.id} className="flex items-center gap-2 py-2 text-sm">
                <span className="min-w-0 flex-1 break-words">{p.title}</span>
                <button onClick={() => restore("product_restore", p.id, p.title)} disabled={busy} className={`${btn} border-2 border-border bg-white`}>
                  <RotateCcw className="h-4 w-4" /> Вернуть
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
};

export default Sections;
