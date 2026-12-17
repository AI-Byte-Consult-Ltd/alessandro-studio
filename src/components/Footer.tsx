import { useLanguage } from "@/contexts/LanguageContext";
import { useShop } from "@/contexts/ShopContext";

const Footer = () => {
  const { t } = useLanguage();
  const { contactEmail } = useShop();
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 mt-20 bg-pine-dark text-white/80">
      <div className="lights" aria-hidden="true" />
      <div className="container mx-auto space-y-6 px-4 py-12 text-center">
        <p className="font-festive text-3xl text-white">Alessandro Studio</p>
        <p>{t.footerAbout}</p>
        {contactEmail && (
          <a href={`mailto:${contactEmail}`} className="inline-block text-gold hover:underline">
            {contactEmail}
          </a>
        )}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <span>© {year} Alessandro Studio. {t.rights}</span>
          <a href="/privacy/" className="hover:text-white">{t.privacy}</a>
          <a href="https://aibyteconsult.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">
            {t.poweredBy} AI Byte Consult
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
