import { useEffect, useState } from "react";
import { Check, CheckCircle2, Copy, CreditCard, Loader2, MapPin } from "lucide-react";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { fill } from "@/i18n";
import { ORDER_API, fmtEur } from "@/data/shop";
import { useShop } from "@/contexts/ShopContext";

interface Locker {
  id: string;
  address: string;
  postal: string;
  name: string;
}

const BOXNOW_ORIGIN = /^https:\/\/(widget-v5\.boxnow\.(bg|gr|cy|hr)|(map|widget-new)\.boxnow\.[a-z0-9-]+)$/;

interface Saved {
  ref: string;
  total: number;
  payUrl: string | null;
}

// Fallback only: the Revolut Pro page itself (checkout.revolut.com/pay/...) has no amount, the buyer types it in.
// Normally the server sends a fixed-amount payment-link instead.
const needsManualAmount = (url: string) => /^https:\/\/checkout\.revolut\.com\/pay\//.test(url);

const CopyRow = ({ label, value, copyLabel, copiedLabel }: { label: string; value: string; copyLabel: string; copiedLabel: string }) => {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      /* clipboard blocked: the value stays visible to copy by hand */
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left">
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-mono text-lg font-bold tracking-wide">{value}</div>
      </div>
      <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={copy}>
        {done ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
        {done ? copiedLabel : copyLabel}
      </Button>
    </div>
  );
};

const Checkout = ({ onDone }: { onDone: () => void }) => {
  const { lines, subtotal, gifts, clear } = useCart();
  const { lang, t } = useLanguage();
  const { shipping: SHIPPING } = useShop();
  const [f, setF] = useState({ name: "", email: "", phone: "", note: "", website: "" });
  const [locker, setLocker] = useState<Locker | null>(null);
  const [picking, setPicking] = useState(false);
  const [lockerMissing, setLockerMissing] = useState(false);

  // BOX NOW map widget posts the chosen locker (or a close event) from its own origin.
  useEffect(() => {
    if (!picking) return;
    const onMessage = (event: MessageEvent) => {
      if (!BOXNOW_ORIGIN.test(event.origin)) return;
      const d = event.data;
      if (d === "closeIframe" || (d && typeof d === "object" && d.boxnowClose === "yes")) {
        setPicking(false);
        return;
      }
      if (d && typeof d === "object" && d.boxnowLockerId != null && d.boxnowLockerId !== "") {
        setLocker({
          id: String(d.boxnowLockerId).slice(0, 20),
          address: [d.boxnowLockerAddressLine1, d.boxnowLockerAddressLine2].filter(Boolean).map(String).join(", ").slice(0, 200),
          postal: String(d.boxnowLockerPostalCode ?? "").slice(0, 12),
          name: String(d.boxnowLockerName ?? "").slice(0, 120),
        });
        setLockerMissing(false);
        setPicking(false);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [picking]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<false | "stock" | "other">(false);
  const [saved, setSaved] = useState<Saved | null>(null);

  const shipping = SHIPPING.bg ?? 0;
  const total = subtotal + shipping;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!locker) {
      setLockerMissing(true);
      return;
    }
    setBusy(true);
    setError(false);
    try {
      const res = await fetch(ORDER_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ id: l.product.id, size: l.size, price: l.price, qty: l.qty })),
          zone: "bg",
          ...f,
          lockerId: locker.id,
          lockerAddress: [locker.name, locker.address].filter(Boolean).join(", "),
          lockerPostal: locker.postal,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || "server");
      setSaved({ ref: data.ref, total: data.total, payUrl: data.payUrl ?? null });
      clear();
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setError(["stock", "unavailable", "changed"].includes(code) ? "stock" : "other");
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
              ? fill(needsManualAmount(saved.payUrl) ? t.payManual : t.payText, { total: fmtEur(saved.total), ref: saved.ref })
              : fill(t.payLater, { total: fmtEur(saved.total) })}
          </DialogDescription>
        </DialogHeader>
        {saved.payUrl && needsManualAmount(saved.payUrl) && (
          <div className="space-y-2">
            <CopyRow label={t.payAmount} value={saved.total.toFixed(2)} copyLabel={t.copy} copiedLabel={t.copied} />
            <CopyRow label={t.payRef} value={saved.ref} copyLabel={t.copy} copiedLabel={t.copied} />
          </div>
        )}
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

      <div className="space-y-2">
        <p className="text-sm font-semibold">{t.locker} · {SHIPPING.bg !== null ? fmtEur(SHIPPING.bg) : ""}</p>
        {locker && !picking && (
          <div className="flex items-start gap-2 rounded-xl border-2 border-holly bg-holly/5 p-3 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-holly" />
            <span className="flex-1">
              {locker.name && <span className="block font-bold">{locker.name}</span>}
              <span className="block">{locker.address}{locker.postal ? `, ${locker.postal}` : ""}</span>
            </span>
          </div>
        )}
        {picking ? (
          <div className="h-[70dvh] max-h-[560px] overflow-hidden rounded-xl border-2 border-border">
            <iframe
              title={t.lockerPick}
              src={`https://widget-v5.boxnow.bg/popup.html?partnerId=0&gps=yes&autoselect=no&autoclose=yes&language=${lang === "bg" ? "bg" : "en"}`}
              allow="geolocation"
              className="h-full w-full border-0"
            />
          </div>
        ) : (
          <Button type="button" variant="outline" onClick={() => setPicking(true)} className={`w-full rounded-full border-2 ${lockerMissing ? "border-destructive" : "border-holly"} text-holly`}>
            <MapPin className="mr-2 h-4 w-4" /> {locker ? t.lockerChange : t.lockerPick}
          </Button>
        )}
        {lockerMissing && <p className="text-sm text-destructive">{t.lockerNeeded}</p>}
        <p className="text-xs text-muted-foreground">{t.lockerHint}</p>
      </div>

      {field("name", t.name, { required: true, minLength: 2, maxLength: 80, autoComplete: "name" })}
      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
        {field("email", t.email, { required: true, type: "email", maxLength: 120, autoComplete: "email" })}
        {field("phone", t.phone, { required: true, type: "tel", maxLength: 40, autoComplete: "tel", placeholder: "+359" })}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="co-note">{t.note}</Label>
        <Textarea id="co-note" rows={2} maxLength={300} value={f.note} onChange={set("note")} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} className="hidden" />

      <div className="space-y-1.5 rounded-xl bg-muted/60 p-4 text-sm">
        <div className="flex justify-between"><span>{t.subtotal}</span><span>{fmtEur(subtotal)}</span></div>
        {gifts > 0 && (
          <div className="flex justify-between font-semibold text-holly"><span>🎁 {t.giftLine} × {gifts}</span><span>{t.giftFree}</span></div>
        )}
        <div className="flex justify-between text-muted-foreground"><span>{t.shipping}</span><span>{fmtEur(shipping)}</span></div>
        <div className="flex justify-between border-t border-border pt-1.5 text-base font-bold"><span>{t.total}</span><span>{fmtEur(total)}</span></div>
      </div>

      {error && <p className="text-sm text-destructive">{error === "stock" ? t.stockError : t.orderError}</p>}

      <Button type="submit" size="lg" disabled={busy} className="w-full rounded-full bg-holly text-white hover:bg-holly/90">
        {busy ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t.placing}</>) : t.placeOrder}
      </Button>
    </form>
  );
};

export default Checkout;
