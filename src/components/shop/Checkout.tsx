import { useState } from "react";
import { CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { fill } from "@/i18n";
import { EU_COUNTRIES, ORDER_API, fmtEur, type ShippingZone } from "@/data/shop";
import { useShop } from "@/contexts/ShopContext";

interface Saved {
  ref: string;
  total: number;
  payUrl: string | null;
}

const Checkout = ({ onDone }: { onDone: () => void }) => {
  const { lines, subtotal, clear } = useCart();
  const { lang, t } = useLanguage();
  const { shipping: SHIPPING } = useShop();
  const [zone, setZone] = useState<ShippingZone>("bg");
  const [f, setF] = useState({ name: "", email: "", phone: "", country: "", city: "", zip: "", address: "", note: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);

  const shipping = SHIPPING[zone] ?? 0;
  const total = subtotal + shipping;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const res = await fetch(ORDER_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ id: l.product.id, qty: l.qty })),
          zone,
          ...f,
          country: zone === "bg" ? "Bulgaria" : f.country,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || "server");
      setSaved({ ref: data.ref, total: data.total, payUrl: data.payUrl ?? null });
      clear();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  if (saved) {
    return (
      <div className="space-y-5 py-2 text-center">
        <DialogHeader>
          <CheckCircle2 className="mx-auto mb-2 h-12 w-12 text-pine" />
          <DialogTitle className="font-festive text-3xl text-holly">{fill(t.orderSaved, { ref: saved.ref })}</DialogTitle>
          <DialogDescription className="leading-relaxed">
            {saved.payUrl
              ? fill(t.payText, { total: fmtEur(saved.total), ref: saved.ref })
              : fill(t.payLater, { total: fmtEur(saved.total) })}
          </DialogDescription>
        </DialogHeader>
        {saved.payUrl && (
          <a href={saved.payUrl} target="_blank" rel="noopener noreferrer" className="block">
            <Button size="lg" className="w-full rounded-full bg-holly text-white hover:bg-holly/90">
              <CreditCard className="mr-2 h-4 w-4" />
              {t.payButton} · {fmtEur(saved.total)}
            </Button>
          </a>
        )}
        <Button variant="ghost" onClick={onDone}>{t.close}</Button>
      </div>
    );
  }

  const field = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`co-${k}`}>{label}</Label>
      <Input id={`co-${k}`} value={f[k]} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle className="font-festive text-3xl text-holly">{t.checkout}</DialogTitle>
        <DialogDescription className="sr-only">{t.checkout}</DialogDescription>
      </DialogHeader>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">{t.zone}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["bg", "eu"] as const).map((z) => (
            <label key={z} className={`rounded-xl border-2 p-3 text-sm ${SHIPPING[z] === null ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${zone === z ? "border-holly bg-holly/5" : "border-border"}`}>
              <input type="radio" name="zone" value={z} checked={zone === z} disabled={SHIPPING[z] === null} onChange={() => setZone(z)} className="sr-only" />
              <span className="block font-bold">{z === "bg" ? t.zoneBg : t.zoneEu}</span>
              <span className="text-muted-foreground">{SHIPPING[z] === null ? t.comingSoon : fmtEur(SHIPPING[z]!)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {zone === "eu" && (
        <div className="space-y-1.5">
          <Label htmlFor="co-country">{t.country}</Label>
          <select id="co-country" required value={f.country} onChange={set("country")} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="" />
            {EU_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}

      {field("name", t.name, { required: true, minLength: 2, maxLength: 80, autoComplete: "name" })}
      <div className="grid grid-cols-2 gap-3">
        {field("email", t.email, { required: true, type: "email", maxLength: 120, autoComplete: "email" })}
        {field("phone", t.phone, { required: true, type: "tel", maxLength: 40, autoComplete: "tel" })}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">{field("city", t.city, { required: true, maxLength: 60, autoComplete: "address-level2" })}</div>
        {field("zip", t.zip, { required: true, maxLength: 12, autoComplete: "postal-code" })}
      </div>
      {field("address", t.address, { required: true, minLength: 5, maxLength: 200, autoComplete: "street-address" })}
      <div className="space-y-1.5">
        <Label htmlFor="co-note">{t.note}</Label>
        <Textarea id="co-note" rows={2} maxLength={300} value={f.note} onChange={set("note")} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} className="hidden" />

      <div className="space-y-1.5 rounded-xl bg-muted/60 p-4 text-sm">
        <div className="flex justify-between"><span>{t.subtotal}</span><span>{fmtEur(subtotal)}</span></div>
        <div className="flex justify-between text-muted-foreground"><span>{t.shipping}</span><span>{fmtEur(shipping)}</span></div>
        <div className="flex justify-between border-t border-border pt-1.5 text-base font-bold"><span>{t.total}</span><span>{fmtEur(total)}</span></div>
      </div>

      {error && <p className="text-sm text-destructive">{t.orderError}</p>}

      <Button type="submit" size="lg" disabled={busy} className="w-full rounded-full bg-holly text-white hover:bg-holly/90">
        {busy ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t.placing}</>) : t.placeOrder}
      </Button>
    </form>
  );
};

export default Checkout;
