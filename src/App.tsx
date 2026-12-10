import { HelmetProvider } from "react-helmet-async";
import { Gift, Snowflake, Truck } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Snow from "@/components/Snow";
import IdeaForm from "@/components/IdeaForm";
import HeroFigures from "@/components/HeroFigures";
import Catalog from "@/components/shop/Catalog";
import CartSheet from "@/components/shop/CartSheet";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { CartProvider } from "@/contexts/CartContext";
import { ShopProvider, useShop } from "@/contexts/ShopContext";
import { fmtEur } from "@/data/shop";
import { fill } from "@/i18n";

const POINT_ICONS = [Gift, Snowflake, Truck];

const Shop = () => {
  const { t } = useLanguage();
  const { shipping: SHIPPING, open: SHOP_OPEN, loaded, products } = useShop();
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
          image: p.images.map(abs),
          brand: { "@type": "Brand", name: "Alessandro Studio" },
          offers: {
            "@type": "Offer",
            price: (p.price as number).toFixed(2),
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
        title="Alessandro Studio · Christmas Market of 3D-printed gifts in Bulgaria"
        description="Christmas market of cheerful 3D-printed gifts from Bulgaria: figures with moving eyes, Christmas ornaments and forest animals. Коледен базар на 3D принтирани подаръци, доставка в България."
        canonical="https://alessandro-studio.eu/"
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
              <HeroFigures />
              <div className="space-y-1">
                <p className="font-festive text-3xl text-gold sm:text-4xl">{t.promoTitle}</p>
                <p className="text-sm text-white/85 sm:text-base">{t.promoText}</p>
              </div>
              <p className="text-lg text-white/85">{t.heroText}</p>
              <a href="#stalls" className="inline-block rounded-full bg-holly px-8 py-3 text-lg font-bold shadow-lg hover:brightness-110">
                {t.heroCta}
              </a>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {t.points.map((p, i) => {
                  const Icon = POINT_ICONS[i];
                  return (
                    <span key={p} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm">
                      <Icon className="h-4 w-4 text-gold" /> {p}
                    </span>
                  );
                })}
              </div>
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

          <Catalog />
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
