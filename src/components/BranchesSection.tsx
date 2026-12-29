import { useState } from 'react';
import { Building2, Clock, MapPin, Phone, PlusCircle } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { GoldRule, Reveal, RevealMedia, StaggerGrid } from './Reveal';

interface RegionalBranchEntry {
  nameEn: string;
  nameTa: string;
}

const TAMIL_NADU_BRANCHES: RegionalBranchEntry[] = [
  { nameEn: 'Chidambaram', nameTa: 'சிதம்பரம்' },
  { nameEn: 'Kattumannar koil', nameTa: 'காட்டுமன்னார்கோவில்' },
  { nameEn: 'Royapuram', nameTa: 'ராயபுரம்' },
  { nameEn: 'Keelkandai', nameTa: 'கீழ்கண்டை' },
  { nameEn: 'Vandavasi', nameTa: 'வந்தவாசி' },
  { nameEn: 'Madhuranthagam', nameTa: 'மதுராந்தகம்' },
  { nameEn: 'Kunrathoor', nameTa: 'குன்றத்தூர்' },
  { nameEn: 'Tittakudi', nameTa: 'திட்டக்குடி' },
];

const ANDHRA_PRADESH_BRANCHES: RegionalBranchEntry[] = [
  { nameEn: 'Vadamalapet', nameTa: 'வடமாலப்பேட்டை' },
  { nameEn: 'Thirupathi Rural', nameTa: 'திருப்பதி ஊரகம்' },
  { nameEn: 'Sri kalasthri', nameTa: 'ஸ்ரீ காளஹஸ்தி' },
  { nameEn: 'Akkurti', nameTa: 'அக்குர்த்தி' },
  { nameEn: 'Nagalapuram', nameTa: 'நாகலாபுரம்' },
  { nameEn: 'Puttoor mandal', nameTa: 'புத்தூர் மண்டல்' },
];

export function BranchesSection() {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { branches } = useChurchContent();
  const [failedBranchImg, setFailedBranchImg] = useState<Record<string, boolean>>({});

  return (
    <section
      id="branches"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Fellowship Network', 'திருச்சபை கிளை அமைப்பு')}
            </p>
            <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
              {t('Branch Churches', 'கிளைத் திருச்சபைகள்')}
            </h1>
            <GoldRule className="mt-4" />
            <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'Hebron Ministries have multiple branch churches located in both Tamil Nadu and Andhra Pradesh.',
                'தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேசம் ஆகிய இரு மாநிலங்களிலும் எபிரோன் ஊழியங்களின் பல கிளைத் திருச்சபைகள் உள்ளன.'
              )}
            </p>
          </div>
        </Reveal>

        {/* Featured & Managed Branch Church Cards with Compact Proportioned Photographs */}
        {branches.length > 0 && (
          <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {branches.map((branch) => {
              const titleText = branch.isCustom
                ? lang === 'ta'
                  ? branch.nameTa
                  : branch.name
                : t('Hebron Church – Kooduvelichavadi', 'எபிரோன் தேவாலயம் – கூடுவெளிச்சாவடி');
              const cityText = branch.isCustom
                ? lang === 'ta'
                  ? branch.cityTa
                  : branch.city
                : t('Kooduvelichavadi, Tamil Nadu', 'கூடுவெளிச்சாவடி, தமிழ்நாடு');
              const addressText = branch.isCustom
                ? lang === 'ta'
                  ? branch.addressTa
                  : branch.address
                : t(
                    'Hebron Church (எபிரோன் தேவாலயம்), Kooduvelichavadi',
                    'எபிரோன் தேவாலயம், கூடுவெளிச்சாவடி'
                  );

              return (
                <article
                  key={branch.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-[#E5B52E] hover:shadow-md sm:flex-row dark:border-[#E5B52E]/25 dark:bg-[#172B4D]"
                >
                  {/* Slightly reduced, well-proportioned photograph box */}
                  <div className="w-full shrink-0 overflow-hidden bg-[#10234F] sm:w-52 md:w-56">
                    {branch.image && !failedBranchImg[branch.id] ? (
                      <RevealMedia className="h-44 w-full sm:h-full">
                        <img
                          src={branch.image}
                          alt={branch.imageAlt || titleText}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedBranchImg((prev) => ({
                              ...prev,
                              [branch.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-editorial hover:scale-[1.03]"
                        />
                      </RevealMedia>
                    ) : (
                      <div className="flex h-44 w-full items-center justify-center bg-[#F5F7FA] text-[#1D4E89] sm:h-full dark:bg-[#172B4D] dark:text-[#E5B52E]">
                        <Building2 className="h-8 w-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4E89]/10 px-3 py-0.5 font-tamil text-[11px] font-semibold text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        <span>{cityText}</span>
                      </span>

                      <h2 className="mt-2.5 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                        {titleText}
                      </h2>

                      <p className="mt-2 flex items-start gap-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        <Building2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                          aria-hidden="true"
                        />
                        <span>{addressText}</span>
                      </p>
                    </div>

                    {(branch.phone || branch.serviceTimingPlaceholder) && (
                      <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 font-tamil text-xs text-slate-600 dark:border-[#E5B52E]/15 dark:text-slate-300">
                        {branch.serviceTimingPlaceholder && (
                          <p className="flex items-center gap-2">
                            <Clock
                              className="h-3.5 w-3.5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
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
                          <p className="flex items-center gap-2">
                            <Phone
                              className="h-3.5 w-3.5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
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
                  </div>
                </article>
              );
            })}
          </StaggerGrid>
        )}

        {/* Premium Card-Based Directory: Tamil Nadu & Andhra Pradesh */}
        <div className="mt-10 space-y-8">
          {/* Tamil Nadu Branches */}
          <Reveal delay={0.05}>
            <div className="rounded-3xl border border-slate-200/90 bg-[#F5F7FA]/90 p-6 sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-[#E5B52E]/20">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Regional Fellowship Directory', 'மண்டல சபைகளின் பட்டியல்')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                    {t('Tamil Nadu Branches', 'தமிழ்நாடு கிளை சபைகள்')}
                  </h2>
                </div>
                <span className="rounded-full bg-white px-3.5 py-1 font-mono text-xs font-bold text-[#1D4E89] shadow-xs dark:bg-[#10234F] dark:text-[#E5B52E]">
                  {TAMIL_NADU_BRANCHES.length} {t('Locations', 'இடங்கள்')}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {TAMIL_NADU_BRANCHES.map((item) => (
                  <article
                    key={item.nameEn}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#E5B52E] hover:shadow-md dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1D4E89]/10 text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-tamil text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {t('Tamil Nadu', 'தமிழ்நாடு')}
                      </span>
                    </div>
                    <div className="mt-3">
                      <h3 className="font-tamil font-display text-base font-bold text-[#0B1E47] dark:text-white">
                        {lang === 'ta' ? `எபிரோன் சபை — ${item.nameTa}` : `Hebron Church — ${item.nameEn}`}
                      </h3>
                      <p className="mt-1 font-tamil text-xs text-slate-600 dark:text-slate-300">
                        {lang === 'ta' ? `${item.nameTa}, தமிழ்நாடு` : `${item.nameEn}, Tamil Nadu`}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Andhra Pradesh Branches */}
          <Reveal delay={0.08}>
            <div className="rounded-3xl border border-slate-200/90 bg-[#F5F7FA]/90 p-6 sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-[#E5B52E]/20">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Regional Fellowship Directory', 'மண்டல சபைகளின் பட்டியல்')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                    {t('Andhra Pradesh Branches', 'ஆந்திரப் பிரதேச கிளை சபைகள்')}
                  </h2>
                </div>
                <span className="rounded-full bg-white px-3.5 py-1 font-mono text-xs font-bold text-[#1D4E89] shadow-xs dark:bg-[#10234F] dark:text-[#E5B52E]">
                  {ANDHRA_PRADESH_BRANCHES.length} {t('Locations', 'இடங்கள்')}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ANDHRA_PRADESH_BRANCHES.map((item) => (
                  <article
                    key={item.nameEn}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#E5B52E] hover:shadow-md dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1D4E89]/10 text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-tamil text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {t('Andhra Pradesh', 'ஆந்திரப் பிரதேசம்')}
                      </span>
                    </div>
                    <div className="mt-3">
                      <h3 className="font-tamil font-display text-base font-bold text-[#0B1E47] dark:text-white">
                        {lang === 'ta' ? `எபிரோன் சபை — ${item.nameTa}` : `Hebron Church — ${item.nameEn}`}
                      </h3>
                      <p className="mt-1 font-tamil text-xs text-slate-600 dark:text-slate-300">
                        {lang === 'ta' ? `${item.nameTa}, ஆந்திரப் பிரதேசம்` : `${item.nameEn}, Andhra Pradesh`}
                      </p>
                    </div>
                  </article>
                ))}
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
