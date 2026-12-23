import { ArrowLeft, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation, type PageId } from '../context/NavigationContext';

const PAGE_LABELS: Record<Exclude<PageId, 'home'>, { en: string; ta: string }> = {
  about: { en: 'About Us & Leadership', ta: 'எங்களைப் பற்றி & தலைமை' },
  services: { en: 'Sunday Worship Services', ta: 'ஞாயிறு ஆராதனைகள்' },
  sermons: { en: 'Sermons & Word Ministry', ta: 'தேவ செய்திகள்' },
  songs: { en: 'Hebron Songs & Worship', ta: 'எபிரோன் பாடல்கள்' },
  ministries: { en: 'Our Ministries', ta: 'எங்கள் ஊழியங்கள்' },
  publications: { en: 'Books & Magazine', ta: 'நூல்கள் & இதழ்' },
  membership: { en: 'Membership Details & Branches', ta: 'அங்கத்துவ விவரங்கள் & கிளைகள்' },
  testimonies: { en: 'Faith Testimonies', ta: 'விசுவாச சாட்சிகள்' },
  'prayer-request': { en: 'The Altar of Prayer', ta: 'ஜெப பலிபீடம்' },
  offering: { en: 'Offerings & Giving', ta: 'காணிக்கை & தசமபாகம்' },
  contact: { en: 'Contact & Locations', ta: 'தொடர்பு & முகவரிகள்' },
  admin: { en: 'Admin Portal', ta: 'நிர்வாகப் பக்கம்' },
};

export function SubPageBar() {
  const { lang, t } = useLanguage();
  const { currentPage, navigateTo } = useNavigation();

  if (currentPage === 'home') return null;

  const label = PAGE_LABELS[currentPage];

  return (
    <div className="border-b border-slate-200/80 bg-[#F8FAFC]/90 transition-colors duration-200 dark:border-[#F4B41A]/20 dark:bg-[#081636]/90">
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
                className="inline-flex shrink-0 items-center gap-1.5 font-tamil font-semibold text-slate-700 transition-colors hover:text-[#1B5CE6] dark:text-slate-300 dark:hover:text-[#F4B41A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Home', 'முகப்பு')}</span>
              </a>
            </li>
            <li aria-hidden="true" className="text-amber-300 dark:text-[#F4B41A]/40">
              /
            </li>
            <li
              aria-current="page"
              className="truncate font-tamil font-semibold text-[#1B5CE6] dark:text-[#F4B41A]"
            >
              {lang === 'ta' ? label.ta : label.en}
            </li>
          </ol>
        </nav>

        {currentPage !== 'prayer-request' && (
          <a
            href="/prayer-request"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('prayer-request');
            }}
            className="hidden shrink-0 items-center gap-1.5 font-tamil text-xs font-semibold text-slate-700 transition-colors hover:text-[#1B5CE6] sm:inline-flex dark:text-slate-200 dark:hover:text-[#F4B41A]"
          >
            <HeartHandshake className="h-3.5 w-3.5 text-[#B47D00] dark:text-[#F4B41A]" aria-hidden="true" />
            <span>{t('Prayer Altar', 'ஜெப பலிபீடம்')}</span>
          </a>
        )}
      </div>
    </div>
  );
}
