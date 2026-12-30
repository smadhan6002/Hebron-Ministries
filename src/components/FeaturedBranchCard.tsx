import { useState } from 'react';
import {
  Building2,
  Clock,
  ExternalLink,
  Info,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import {
  formatBranchCityBadge,
  formatFullBranchAddress,
  isSafeHttpUrl,
  type FeaturedBranchChurch,
} from '../lib/fellowshipChurches';
import { useLanguage } from '../context/LanguageContext';

interface FeaturedBranchCardProps {
  church: FeaturedBranchChurch;
  /** Optional override for live admin preview image object URL */
  previewImageUrl?: string | null;
  className?: string;
}

export function FeaturedBranchCard({
  church,
  previewImageUrl,
  className = '',
}: FeaturedBranchCardProps) {
  const { t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  const imageSrc =
    previewImageUrl !== undefined ? previewImageUrl : church.imageUrl;
  const showImage = Boolean(imageSrc) && !imgFailed;
  const cityBadge = formatBranchCityBadge(church);
  const fullAddress = formatFullBranchAddress(church);
  const hasValidMapUrl = isSafeHttpUrl(church.googleMapsUrl);
  const hasMeta =
    Boolean(church.pastorName?.trim()) ||
    Boolean(church.serviceTiming?.trim()) ||
    Boolean(church.phone?.trim()) ||
    Boolean(church.email?.trim()) ||
    Boolean(church.additionalInfo?.trim()) ||
    hasValidMapUrl;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-[#E5B52E] hover:shadow-xl dark:border-[#E5B52E]/25 dark:bg-[#172B4D] ${className}`}
    >
      {/* Large, Centered Church Image */}
      {showImage && (
        <div className="w-full bg-slate-50/90 px-4 pt-5 pb-2 sm:px-8 sm:pt-7 dark:bg-[#10234F]/70">
          <div className="mx-auto aspect-[16/10] w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
            <img
              src={imageSrc || ''}
              alt={church.imageAlt || church.name}
              onError={() => setImgFailed(true)}
              loading="eager"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>
        </div>
      )}

      {/* Church Details */}
      <div className="flex flex-1 flex-col items-center px-6 py-6 text-center sm:px-8 sm:py-7">
        {cityBadge && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3.5 py-1 font-tamil text-xs font-semibold text-[#1D4E89] dark:bg-[#10234F] dark:text-[#E5B52E]">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{cityBadge}</span>
          </div>
        )}

        <h3 className="mt-3 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
          {church.name}
        </h3>

        {church.description?.trim() && (
          <p className="mt-3 max-w-2xl whitespace-pre-line font-tamil text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-200">
            {church.description.trim()}
          </p>
        )}

        {fullAddress && (
          <div className="mt-4 inline-flex max-w-2xl items-start justify-center gap-2 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            <Building2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
              aria-hidden="true"
            />
            <span>{fullAddress}</span>
          </div>
        )}

        {hasMeta && (
          <div className="mt-6 w-full max-w-2xl space-y-3 border-t border-slate-100 pt-5 dark:border-[#E5B52E]/15">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 font-tamil text-xs text-slate-600 sm:text-sm dark:text-slate-300">
              {church.pastorName?.trim() && (
                <span className="inline-flex items-center gap-1.5">
                  <User
                    className="h-4 w-4 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                    aria-hidden="true"
                  />
                  <span>{church.pastorName.trim()}</span>
                </span>
              )}

              {church.serviceTiming?.trim() && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock
                    className="h-4 w-4 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                    aria-hidden="true"
                  />
                  <span>{church.serviceTiming.trim()}</span>
                </span>
              )}

              {church.phone?.trim() && (
                <a
                  href={`tel:${church.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0B1E47] hover:underline dark:text-white"
                >
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                    aria-hidden="true"
                  />
                  <span>{church.phone.trim()}</span>
                </a>
              )}

              {church.email?.trim() && (
                <a
                  href={`mailto:${church.email.trim()}`}
                  className="inline-flex items-center gap-1.5 text-[#1D4E89] hover:underline dark:text-[#E5B52E]"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{church.email.trim()}</span>
                </a>
              )}
            </div>

            {church.additionalInfo?.trim() && (
              <p className="inline-flex max-w-xl items-start justify-center gap-1.5 font-tamil text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{church.additionalInfo.trim()}</span>
              </p>
            )}

            {hasValidMapUrl && (
              <div className="pt-2">
                <a
                  href={church.googleMapsUrl!.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-6 py-2.5 font-tamil text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#f0c650]"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>{t('View Location', 'இடத்தைப் பார்க்க')}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
