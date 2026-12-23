import { HelmetProvider } from "react-helmet-async";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Snow from "@/components/Snow";
import IdeaForm from "@/components/IdeaForm";
import HeroSlider from "@/components/HeroSlider";
import Catalog, { CategoryTabs, type CatKey } from "@/components/shop/Catalog";
import CartSheet from "@/components/shop/CartSheet";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { CartProvider } from "@/contexts/CartContext";
import { ShopProvider, useShop } from "@/contexts/ShopContext";
import { fmtEur } from "@/data/shop";
import { isVideo } from "@/data/products";
import { fill } from "@/i18n";
import { catFromUrl, pathForCat } from "@/data/categoryPaths";
import { track } from "@/lib/visits";

const Shop = () => {
  // The open section lives in the address (/halloween/), so a link to a section can be shared.
  // "/" opens the Christmas section, as before.
  const [cat, setCat] = useState<CatKey>(() => catFromUrl(window.location) ?? "christmas");
  const [routed, setRouted] = useState(() => catFromUrl(window.location) !== null);
  const { lang, t } = useLanguage();
  const scrollToStalls = () => document.getElementById("stalls")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const pick = (c: CatKey) => {
    if (window.location.pathname + window.location.search !== pathForCat(c)) {
      window.history.pushState(null, "", pathForCat(c));
      track("view");
    }
    setCat(c);
    setRouted(true);
    scrollToStalls();
  };
  useEffect(() => {
    // A shared section link opens at the catalogue, not at the top of the page.
    if (routed) scrollToStalls();
    track("view");
    const onPop = () => {
      const c = catFromUrl(window.location);
      setCat(c ?? "christmas");
      setRouted(c !== null);
      track("view");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { shipping: SHIPPING, open: SHOP_OPEN, loaded, products, catName } = useShop();
  const SITE = "https://alessandro-studio.eu";
  const abs = (u: string) => (u.startsWith("http") ? u : SITE + u);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Alessandro Studio Christmas Market",
    itemListElement: products
      .filter((p) => p.price !== null)
      .map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: p.title,
          description: t.kindText[p.kind],
          image: p.images.filter((s) => !isVideo(s)).map(abs),
          brand: { "@type": "Brand", name: "Alessandro Studio" },
          // One offer per size.
          offers: {
            "@type": "AggregateOffer",
            lowPrice: Math.min(...p.sizes.map((s) => s.price)).toFixed(2),
            highPrice: Math.max(...p.sizes.map((s) => s.price)).toFixed(2),
            offerCount: p.sizes.length,
            priceCurrency: "EUR",
            availability: SHOP_OPEN ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
            url: SITE + "/",
            seller: { "@type": "Organization", name: "Alessandro Studio" },
          },
        },
      })),
  };
  const shippingKnown = SHIPPING.bg !== null && SHIPPING.eu !== null;

  return (
    <>
      <SEO
        title={
          routed
            ? `${cat === "all" ? t.all : cat === "popular" ? t.popular : catName(cat, lang)} · Alessandro Studio, 3D-printed gifts from Bulgaria`
            : "Alessandro Studio · Christmas Market of 3D-printed gifts in Bulgaria"
        }
        description="Christmas market of cheerful 3D-printed gifts from Bulgaria: figures with moving eyes, Christmas ornaments and forest animals. Коледен базар на 3D принтирани подаръци, доставка в България."
        canonical={routed ? SITE + pathForCat(cat) : SITE + "/"}
        jsonLd={[
          { "@context": "https://schema.org", "@type": "Store", name: "Alessandro Studio", url: SITE + "/", image: SITE + "/og-image.jpg", address: { "@type": "PostalAddress", addressCountry: "BG" } },
          ...(itemList.itemListElement.length ? [itemList] : []),
        ]}
      />
      <Snow />
      <div id="top" className="relative min-h-screen">
        <Header />
        <main>
          <section className="night-sky relative z-10 -mt-6 overflow-hidden pb-16 pt-16 text-center text-white">
            <div className="lights absolute inset-x-0 top-6" aria-hidden="true" />
            <div className="container mx-auto max-w-3xl space-y-6 px-4 pt-8">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-gold">★ {t.tagline} ★</p>
              <h1 className="text-5xl leading-tight sm:text-6xl">{t.heroTitle}</h1>
              <HeroSlider
                onNew={() => pick("halloween")}
              />
              <p className="text-lg text-white/85">{t.heroText}</p>
              <CategoryTabs
                cat={cat}
                onPick={pick}
              />
            </div>
          </section>

          <div className="relative z-10 container mx-auto mt-8 max-w-3xl space-y-3 px-4 text-center">
            {loaded && !SHOP_OPEN && (
              <p className="rounded-2xl border-2 border-dashed border-holly/40 bg-card px-4 py-3 font-semibold text-holly">{t.openingSoon}</p>
            )}
            <p className="text-sm text-muted-foreground">
              {shippingKnown
                ? fill(t.shippingFixed, { bg: fmtEur(SHIPPING.bg!), eu: fmtEur(SHIPPING.eu!) })
                : SHIPPING.bg !== null
                  ? fill(t.shippingBgOnly, { bg: fmtEur(SHIPPING.bg) })
                  : t.shippingSoon}
            </p>
          </div>

          <Catalog cat={cat} />
          <IdeaForm />
        </main>
        <Footer />
      </div>
      {SHOP_OPEN && <CartSheet />}
    </>
  );
};

const App = () => (
  <HelmetProvider>
    <LanguageProvider>
      <ShopProvider>
        <CartProvider>
          <Shop />
        </CartProvider>
      </ShopProvider>
    </LanguageProvider>
  </HelmetProvider>
);

export default App;
