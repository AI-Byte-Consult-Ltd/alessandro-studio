import { ShoppingBasket } from "lucide-react";
import Awning from "@/components/Awning";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { LANGS, LANG_LABEL } from "@/i18n";
import { useShop } from "@/contexts/ShopContext";
import { HeaderCountdown } from "@/components/Countdown";

const Header = () => {
  const { lang, setLang, t } = useLanguage();
  const { count, setOpen } = useCart();
  const { open: shopOpen } = useShop();

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-pine-dark text-white">
        <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
          <a href="#top" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <img src="/favicon.svg" alt="" className="h-9 w-9 shrink-0 rounded-lg" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-festive text-base min-[360px]:text-lg min-[400px]:text-xl sm:text-2xl">Alessandro Studio</span>
              <span className="block truncate text-[10px] uppercase tracking-[0.15em] text-gold sm:text-[11px] sm:tracking-[0.2em]">{t.tagline}</span>
            </span>
          </a>
          <HeaderCountdown className="hidden flex-1 justify-center md:flex" />
          <div className="flex shrink-0 items-center gap-2">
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
        <HeaderCountdown className="flex justify-center pb-1.5 md:hidden" />
      </div>
      <Awning />
    </header>
  );
};

export default Header;
