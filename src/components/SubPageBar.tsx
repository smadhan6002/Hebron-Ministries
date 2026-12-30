import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation, type PageId } from '../context/NavigationContext';

const PAGE_LABELS: Record<Exclude<PageId, 'home'>, { en: string; ta: string }> = {
  about: { en: 'About Us & Leadership', ta: 'எங்களைப் பற்றி & தலைமை' },
  branches: { en: 'Branch Churches', ta: 'கிளைத் திருச்சபைகள்' },
  services: { en: 'Sunday Worship Services', ta: 'ஞாயிறு ஆராதனைகள்' },
  sermons: { en: 'Sermons & Word Ministry', ta: 'தேவ செய்திகள்' },
  songs: { en: 'Hebron Songs & Worship', ta: 'எபிரோன் பாடல்கள்' },
  ministries: { en: 'Our Ministries', ta: 'எங்கள் ஊழியங்கள்' },
  publications: { en: 'Books & Magazine', ta: 'நூல்கள் & இதழ்' },
  membership: { en: 'Membership Registration', ta: 'அங்கத்துவப் பதிவு' },
  testimonies: { en: 'Faith Testimonies', ta: 'விசுவாச சாட்சிகள்' },
  'prayer-request': { en: 'Prayer Request', ta: 'ஜெப விண்ணப்பம்' },
  offering: { en: 'Offerings & Giving', ta: 'காணிக்கை & தசமபாகம்' },
  contact: { en: 'Contact & Locations', ta: 'தொடர்பு & முகவரிகள்' },
  admin: { en: 'Admin Portal', ta: 'நிர்வாகப் பக்கம்' },
};

export function SubPageBar() {
  const { lang, t } = useLanguage();
  const { currentPage, navigateTo } = useNavigation();

  // Breadcrumb / top-left back navigation removed across all public frontend pages.
  // Preserved strictly for the Admin Dashboard.
  if (currentPage !== 'admin') return null;

  const label = PAGE_LABELS[currentPage];

  return (
    <div className="border-b border-slate-200/80 bg-[#F5F7FA]/95 transition-colors duration-200 dark:border-[#E5B52E]/20 dark:bg-[#172B4D]/95">
      <div className="flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10 xl:px-14">
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-2.5 text-xs">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('home');
                }}
                className="inline-flex shrink-0 items-center gap-1.5 font-tamil font-semibold text-slate-700 transition-colors hover:text-[#1D4E89] dark:text-slate-300 dark:hover:text-[#E5B52E]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Home', 'முகப்பு')}</span>
              </a>
            </li>
            <li aria-hidden="true" className="text-[#1D4E89]/40 dark:text-[#E5B52E]/40">
              /
            </li>
            <li
              aria-current="page"
              className="truncate font-tamil font-semibold text-[#1D4E89] dark:text-[#E5B52E]"
            >
              {lang === 'ta' ? label.ta : label.en}
            </li>
          </ol>
        </nav>
      </div>
    </div>
  );
}
