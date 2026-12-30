import { Building2, Clock, MapPin, Phone, PlusCircle } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { FeaturedBranchCard } from './FeaturedBranchCard';
import { GoldRule, Reveal } from './Reveal';

export function BranchesSection({ embedded = false }: { embedded?: boolean }) {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { fellowshipChurches, regionalBranches } = useChurchContent();

  const isAndhraBranch = (city?: string, cityTa?: string) => {
    const c = `${city || ''} ${cityTa || ''}`.toLowerCase();
    return c.includes('andhra') || c.includes('ஆந்திர');
  };

  const tamilNaduBranches = regionalBranches.filter(
    (b) => !isAndhraBranch(b.city, b.cityTa)
  );
  const andhraBranches = regionalBranches.filter((b) =>
    isAndhraBranch(b.city, b.cityTa)
  );

  const HeadingTag = embedded ? 'h2' : 'h1';

  return (
    <section
      id="branches"
      className={
        embedded
          ? 'mt-12 border-t border-slate-200/80 pt-10 transition-colors duration-200 sm:mt-14 sm:pt-12 dark:border-[#E5B52E]/20'
          : 'bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]'
      }
    >
      <div className={embedded ? 'w-full' : 'w-full px-4 sm:px-6 lg:px-10 xl:px-14'}>
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Fellowship Network', 'திருச்சபை கிளை அமைப்பு')}
            </p>
            <HeadingTag className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
              {embedded
                ? t('Our Branch Churches', 'எங்கள் கிளைத் திருச்சபைகள்')
                : t('Branch Churches', 'கிளைத் திருச்சபைகள்')}
            </HeadingTag>
            <GoldRule className="mt-4" />
            <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'Hebron Ministries have multiple branch churches located in both Tamil Nadu and Andhra Pradesh.',
                'தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேசம் ஆகிய இரு மாநிலங்களிலும் எபிரோன் ஊழியங்களின் பல கிளைத் திருச்சபைகள் உள்ளன.'
              )}
            </p>
          </div>
        </Reveal>

        {/* Dynamic Fellowship Network → Branch Churches (Admin CMS managed, large centered image) */}
        {fellowshipChurches.length > 0 && (
          <div
            className={
              fellowshipChurches.length === 1
                ? 'mx-auto mt-8 max-w-4xl'
                : 'mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2'
            }
          >
            {fellowshipChurches.map((church) => (
              <FeaturedBranchCard key={church.id} church={church} />
            ))}
          </div>
        )}

        {/* Premium Card-Based Directory: Tamil Nadu & Andhra Pradesh */}
        <div className="mt-10 space-y-8">
          {/* Tamil Nadu Branches (Admin-managed branches + directory locations) */}
          <Reveal delay={0.05}>
            <div className="rounded-3xl border border-slate-200/90 bg-[#F5F7FA]/90 p-6 sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-[#E5B52E]/20">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('REGIONAL FELLOWSHIP DIRECTORY', 'மண்டல சபைகளின் பட்டியல்')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                    {t('Tamil Nadu Branches', 'தமிழ்நாடு கிளை சபைகள்')}
                  </h2>
                </div>
                <span className="rounded-full bg-white px-3.5 py-1 font-mono text-xs font-bold text-[#1D4E89] shadow-xs dark:bg-[#10234F] dark:text-[#E5B52E]">
                  {tamilNaduBranches.length} {t('Locations', 'இடங்கள்')}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tamilNaduBranches.map((branch) => {
                  const branchName = lang === 'ta' ? branch.nameTa : branch.name;
                  const branchCity = lang === 'ta' ? branch.cityTa : branch.city;
                  const branchAddress = lang === 'ta' ? branch.addressTa : branch.address;
                  return (
                    <article
                      key={branch.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#E5B52E] hover:shadow-md dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1D4E89]/10 text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                            <MapPin className="h-4 w-4" aria-hidden="true" />
                          </span>
                          {branchCity && (
                            <span className="font-tamil text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {branchCity}
                            </span>
                          )}
                        </div>
                        <div className="mt-3">
                          <h3 className="font-tamil font-display text-base font-bold text-[#0B1E47] dark:text-white">
                            {branchName}
                          </h3>
                          {branchAddress && (
                            <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {branchAddress}
                            </p>
                          )}
                        </div>
                      </div>

                      {(branch.serviceTimingPlaceholder || branch.phone) && (
                        <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 font-tamil text-[11px] text-slate-600 dark:border-[#E5B52E]/15 dark:text-slate-300">
                          {branch.serviceTimingPlaceholder && (
                            <p className="flex items-center gap-1.5">
                              <Clock
                                className="h-3 w-3 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                                aria-hidden="true"
                              />
                              <span>
                                {lang === 'ta'
                                  ? branch.serviceTimingPlaceholderTa
                                  : branch.serviceTimingPlaceholder}
                              </span>
                            </p>
                          )}
                          {branch.phone && (
                            <p className="flex items-center gap-1.5">
                              <Phone
                                className="h-3 w-3 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                                aria-hidden="true"
                              />
                              <a
                                href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`}
                                className="font-semibold text-[#0B1E47] hover:underline dark:text-white"
                              >
                                {branch.phone}
                              </a>
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Andhra Pradesh Branches */}
          <Reveal delay={0.08}>
            <div className="rounded-3xl border border-slate-200/90 bg-[#F5F7FA]/90 p-6 sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-[#E5B52E]/20">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('REGIONAL FELLOWSHIP DIRECTORY', 'மண்டல சபைகளின் பட்டியல்')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                    {t('Andhra Pradesh Branches', 'ஆந்திரப் பிரதேச கிளை சபைகள்')}
                  </h2>
                </div>
                <span className="rounded-full bg-white px-3.5 py-1 font-mono text-xs font-bold text-[#1D4E89] shadow-xs dark:bg-[#10234F] dark:text-[#E5B52E]">
                  {andhraBranches.length} {t('Locations', 'இடங்கள்')}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {andhraBranches.map((branch) => {
                  const branchName = lang === 'ta' ? branch.nameTa : branch.name;
                  const branchCity = lang === 'ta' ? branch.cityTa : branch.city;
                  const branchAddress = lang === 'ta' ? branch.addressTa : branch.address;
                  return (
                    <article
                      key={branch.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#E5B52E] hover:shadow-md dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1D4E89]/10 text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                            <Building2 className="h-4 w-4" aria-hidden="true" />
                          </span>
                          {branchCity && (
                            <span className="font-tamil text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {branchCity}
                            </span>
                          )}
                        </div>
                        <div className="mt-3">
                          <h3 className="font-tamil font-display text-base font-bold text-[#0B1E47] dark:text-white">
                            {branchName}
                          </h3>
                          {branchAddress && (
                            <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {branchAddress}
                            </p>
                          )}
                        </div>
                      </div>

                      {(branch.serviceTimingPlaceholder || branch.phone) && (
                        <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 font-tamil text-[11px] text-slate-600 dark:border-[#E5B52E]/15 dark:text-slate-300">
                          {branch.serviceTimingPlaceholder && (
                            <p className="flex items-center gap-1.5">
                              <Clock
                                className="h-3 w-3 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                                aria-hidden="true"
                              />
                              <span>
                                {lang === 'ta'
                                  ? branch.serviceTimingPlaceholderTa
                                  : branch.serviceTimingPlaceholder}
                              </span>
                            </p>
                          )}
                          {branch.phone && (
                            <p className="flex items-center gap-1.5">
                              <Phone
                                className="h-3 w-3 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                                aria-hidden="true"
                              />
                              <a
                                href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`}
                                className="font-semibold text-[#0B1E47] hover:underline dark:text-white"
                              >
                                {branch.phone}
                              </a>
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Footer CTA Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
          <span className="inline-flex items-center gap-2 font-tamil text-xs text-slate-600 dark:text-slate-300">
            <PlusCircle className="h-4 w-4 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
            <span>
              {t(
                'Contact our main sanctuary office in Nungambakkam for additional branch fellowship locations and timings.',
                'மேலும் கிளை சபை விவரங்கள் மற்றும் ஆராதனை நேரங்களுக்கு நுங்கம்பாக்கம் தலைமை அலுவலகத்தைத் தொடர்பு கொள்ளவும்.'
              )}
            </span>
          </span>
          <button
            type="button"
            onClick={() => navigateTo('contact')}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
          >
            {t('Contact Main Sanctuary →', 'பிரதான ஆலயத்தைத் தொடர்பு கொள்ள →')}
          </button>
        </div>
      </div>
    </section>
  );
}
