import { useState } from "react";
import { Loader2, Send, Snowflake } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { FEEDBACK_API } from "@/data/shop";

type Kind = "idea" | "order" | "other";

/** "Letter to the workshop" at the bottom of the page: visitors send an idea or a wish; it reaches the owner by e-mail. */
const IdeaForm = () => {
  const { lang, t } = useLanguage();
  const [kind, setKind] = useState<Kind>("idea");
  const [f, setF] = useState({ name: "", email: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");

  // E-mail is required (owner's word 10.12): without it we cannot answer.
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim());
  const ready = f.message.trim().length >= 3 && emailOk;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "busy" || !ready) return;
    setState("busy");
    try {
      const res = await fetch(FEEDBACK_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, kind, lang }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error("server");
      setState("sent");
    } catch {
      setState("error");
    }
  };

  const chips: [Kind, string][] = [
    ["idea", t.ideaKindIdea],
    ["order", t.ideaKindOrder],
    ["other", t.ideaKindOther],
  ];
  const field = "mt-1 w-full rounded-xl border-2 border-border bg-white/80 px-3 py-2 text-base outline-none focus:border-holly";

  return (
    <section id="idea" className="relative z-10 container mx-auto max-w-2xl px-4 pb-16 pt-14">
      <div className="airmail relative rounded-3xl p-[10px] shadow-xl">
        <div className="relative rounded-[1.1rem] bg-[#fffaf0] px-5 pb-6 pt-7 sm:px-8">
          {/* Stamp */}
          <div className="absolute right-4 top-4 flex h-16 w-14 rotate-6 flex-col items-center justify-center rounded-sm border-2 border-dashed border-holly/60 bg-holly/10 text-holly" aria-hidden="true">
            <Snowflake className="h-7 w-7" />
            <span className="text-[9px] font-extrabold tracking-wider">2026</span>
          </div>

          {state === "sent" ? (
            <div className="space-y-3 py-6 text-center">
              <p className="font-festive text-4xl text-holly">{t.ideaThanksTitle}</p>
              <p className="text-muted-foreground">{t.ideaThanksText}</p>
              <button onClick={() => (setF({ name: "", email: "", message: "", website: "" }), setState("idle"))} className="text-sm font-bold text-holly underline">
                {t.ideaAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="pr-16">
                <h2 className="font-festive text-3xl leading-tight text-holly sm:text-4xl">{t.ideaTitle}</h2>
                <p className="mt-1 text-sm text-muted-foreground sm:text-base">{t.ideaText}</p>
              </div>

              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.ideaTitle}>
                {chips.map(([k, label]) => (
                  <button
                    type="button"
                    key={k}
                    role="radio"
                    aria-checked={kind === k}
                    onClick={() => setKind(k)}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors ${
                      kind === k ? "border-holly bg-holly text-white" : "border-border bg-white hover:border-holly/50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label className="block text-sm font-semibold">
                {t.ideaMessage}
                <textarea
                  required
                  minLength={3}
                  maxLength={2000}
                  rows={5}
                  value={f.message}
                  onChange={(e) => setF({ ...f, message: e.target.value })}
                  placeholder={t.ideaPlaceholder}
                  className={`${field} letter-lines resize-y leading-8`}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  {t.ideaName}
                  <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} autoComplete="name" className={field} />
                </label>
                <label className="block text-sm font-semibold">
                  {t.ideaEmail}
                  <input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={120} autoComplete="email" required className={field} />
                </label>
              </div>
              {/* Honeypot for bots: hidden from people. */}
              <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} className="hidden" name="website" />

              {state === "error" && <p className="text-sm font-semibold text-destructive">{t.ideaError}</p>}

              <button
                type="submit"
                disabled={state === "busy" || !ready}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-holly px-6 py-3 text-lg font-bold text-white shadow-lg hover:brightness-110 disabled:opacity-60 sm:w-auto"
              >
                {state === "busy" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />} {t.ideaSend}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default IdeaForm;
