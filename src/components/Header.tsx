import { ShoppingBasket } from "lucide-react";
import Awning from "@/components/Awning";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { LANGS, LANG_LABEL } from "@/i18n";
import { useShop } from "@/contexts/ShopContext";

const Header = () => {
  const { lang, setLang, t } = useLanguage();
  const { count, setOpen } = useCart();
  const { open: shopOpen } = useShop();

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-pine-dark text-white">
        <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4">
          <a href="#top" className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-9 w-9 rounded-lg" />
            <span className="leading-tight">
              <span className="block font-festive text-2xl">Alessandro Studio</span>
              <span className="block text-[11px] uppercase tracking-[0.2em] text-gold">{t.tagline}</span>
            </span>
          </a>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-white/10 p-0.5 text-xs font-bold">
              {LANGS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`rounded-full px-2.5 py-1 transition-colors ${l === lang ? "bg-gold text-pine-dark" : "text-white/80 hover:text-white"}`}
                  aria-pressed={l === lang}
                >
                  {LANG_LABEL[l]}
                </button>
              ))}
            </div>
            {shopOpen && (
              <button
                onClick={() => setOpen(true)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-holly hover:brightness-110"
                aria-label={t.basket}
              >
                <ShoppingBasket className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-pine-dark">
                    {count}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
      <Awning />
    </header>
  );
};

export default Header;
