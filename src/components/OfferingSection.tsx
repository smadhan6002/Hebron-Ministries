import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Copy,
  CreditCard,
  Globe,
  HandHeart,
  Landmark,
  MapPin,
  Phone,
  QrCode,
  Smartphone,
  Zap,
} from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { CHURCH_INFO } from '../data/churchData';
import { GoldRule, Reveal } from './Reveal';

interface BankAccount {
  id: string;
  bankName: string;
  branchSubtitle: string;
  badge: string;
  badgeType: 'india' | 'international';
  accountNumber: string;
  accountName: string;
  ifscCode: string;
  branchOrSwiftLabel: string;
  branchOrSwiftValue: string;
}

const DRAFT_ACCOUNTS: BankAccount[] = [
  {
    id: 'india-bank',
    bankName: 'HDFC Bank',
    branchSubtitle: 'Nungambakkam Branch (Draft)',
    badge: 'Within India',
    badgeType: 'india',
    accountNumber: '0000 0000 0000 00',
    accountName: 'HEBRON CASTLE CHURCH',
    ifscCode: 'HDFC0000000',
    branchOrSwiftLabel: 'Branch',
    branchOrSwiftValue: 'Nungambakkam, Chennai',
  },
  {
    id: 'intl-bank',
    bankName: 'ICICI Bank',
    branchSubtitle: 'Nungambakkam Branch (Draft)',
    badge: 'International wire',
    badgeType: 'international',
    accountNumber: '0000 0000 0000',
    accountName: 'HEBRON CASTLE CHURCH',
    ifscCode: 'ICIC0000000',
    branchOrSwiftLabel: 'SWIFT code',
    branchOrSwiftValue: 'ICICINBBXXX',
  },
];

export function OfferingSection() {
  const { t } = useLanguage();
  const { siteSettings } = useChurchContent();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [razorpayNotice, setRazorpayNotice] = useState(false);

  const phoneDisplay = siteSettings.phoneDisplay || CHURCH_INFO.address.phoneDisplay;
  const phoneHref = siteSettings.phoneDisplay
    ? `tel:${siteSettings.phoneDisplay.replace(/[^+\d]/g, '')}`
    : CHURCH_INFO.address.phoneHref;

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const copyAllAccount = (acc: BankAccount) => {
    const summary = [
      `Bank: ${acc.bankName} (${acc.branchSubtitle})`,
      `Account Number: ${acc.accountNumber}`,
      `Account Name: ${acc.accountName}`,
      `IFSC Code: ${acc.ifscCode}`,
      `${acc.branchOrSwiftLabel}: ${acc.branchOrSwiftValue}`,
    ].join('\n');
    void copyText(`${acc.id}-all`, summary);
  };

  return (
    <section
      id="offering"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#0B1E47]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="text-center">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {t('Tithes, Offerings & Kingdom Support', 'தசமபாகம் & காணிக்கைகள்')}
            </p>
            <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] sm:text-4xl dark:text-white">
              {siteSettings.offeringHeading || t('Give Generously', 'உங்கள் காணிக்கையைச் செலுத்துங்கள்')}
            </h1>
            <GoldRule className="mx-auto mt-4" />
            <p className="mx-auto mt-4 max-w-xl font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {siteSettings.offeringIntro ||
                t(
                  'Partner with Hebron Castle Church in worship, outreach, and ministry across Chennai and beyond. Giving takes less than a minute.',
                  'எபிரோன் கோட்டை திருச்சபையின் ஊழியங்களில் பங்கெடுக்க கீழே உள்ள வழிகளில் உங்கள் காணிக்கையைச் செலுத்தலாம்.'
                )}
            </p>
          </div>
        </Reveal>

        {/* Top 2 Cards: Razorpay + Fastest UPI QR */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: Give through Razorpay */}
          <Reveal delay={0.04}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-gradient-to-br from-[#0B1E47] via-[#0F2A5F] to-[#081636] p-7 text-white shadow-lg sm:p-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
                  <MapPin className="h-3.5 w-3.5 text-[#F4B41A]" aria-hidden="true" />
                  <span>{t('Inside India', 'இந்தியாவிற்குள்')}</span>
                </span>

                <h3 className="mt-5 font-tamil font-display text-2xl font-bold text-white">
                  {t('Give through Razorpay', 'Razorpay மூலம் செலுத்த')}
                </h3>
                <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-300">
                  {t(
                    'One secure page for every way you like to pay.',
                    'அனைத்து கட்டண முறைகளுக்கும் ஒரே பாதுகாப்பான தளம்.'
                  )}
                </p>

                <ul className="mt-6 space-y-3 font-tamil text-sm text-slate-200">
                  <li className="flex items-center gap-3">
                    <CreditCard className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                    <span>{t('Credit & debit cards', 'கிரெடிட் & டெபிட் கார்டுகள்')}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Smartphone className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                    <span>{t('UPI & wallets', 'UPI & வாலெட்டுகள்')}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Landmark className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                    <span>{t('Netbanking', 'நெட்பேங்கிங்')}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setRazorpayNotice((prev) => !prev)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0EA5E9] px-6 py-3 font-tamil text-sm font-bold text-white shadow-md transition-colors hover:bg-[#0284C7]"
                >
                  <span>{t('Give now', 'இப்போது செலுத்த')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                {razorpayNotice && (
                  <p className="mt-3 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-center font-tamil text-xs text-slate-200">
                    {t(
                      'Draft Preview — Razorpay payment link will be connected once church details are shared.',
                      'மாதிரி வடிவம் — தேவாலய விவரங்கள் கிடைத்ததும் Razorpay இணைப்பு சேர்க்கப்படும்.'
                    )}
                  </p>
                )}
              </div>
            </div>
          </Reveal>

          {/* Card 2: Fastest UPI QR */}
          <Reveal delay={0.08}>
            <div className="flex h-full flex-col items-center justify-between rounded-3xl border border-slate-200 bg-gradient-to-br from-[#0F2A24] via-[#0B1E47] to-[#081636] p-7 text-center text-white shadow-lg sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F4B41A]/35 bg-[#F4B41A]/15 px-3.5 py-1 text-xs font-semibold text-[#F4B41A]">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Fastest · UPI', 'விரைவான · UPI')}</span>
              </span>

              <div className="my-6 flex h-52 w-52 flex-col items-center justify-center rounded-2xl border-2 border-[#F4B41A]/60 bg-white p-4 text-[#0B1E47] shadow-inner">
                <QrCode className="h-28 w-28 text-[#0B1E47]" aria-hidden="true" />
                <p className="mt-2 font-tamil text-[11px] font-semibold text-slate-500">
                  {t('Church UPI QR Placeholder', 'UPI QR குறியீடு இங்கே')}
                </p>
              </div>

              <div>
                <h3 className="font-tamil font-display text-xl font-bold text-white">
                  {t('Scan & give in seconds', 'ஸ்கேன் செய்து நொடிகளில் செலுத்தவும்')}
                </h3>
                <p className="mt-1.5 font-tamil text-xs leading-relaxed text-slate-300">
                  {t(
                    'Works with GPay, PhonePe, Paytm and every UPI app.',
                    'GPay, PhonePe, Paytm மற்றும் அனைத்து UPI செயலிகளிலும் செயல்படும்.'
                  )}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Bank Transfer Section */}
        <Reveal delay={0.1} className="mt-14">
          <div className="text-center">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {t('Bank Transfer', 'வங்கி பரிமாற்றம்')}
            </p>
            <h3 className="mt-2 font-tamil font-display text-2xl font-bold text-[#0B1E47] sm:text-3xl dark:text-white">
              {t('Give directly to our accounts', 'எங்கள் வங்கிக் கணக்கில் நேரடியாகச் செலுத்த')}
            </h3>
            <p className="mt-2 font-tamil text-sm text-slate-500 dark:text-slate-300">
              {t('Tap any detail below to copy it.', 'நகலெடுக்க கீழே உள்ள விவரங்களைத் தட்டவும்.')}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {DRAFT_ACCOUNTS.map((acc) => (
              <div
                key={acc.id}
                className={`flex flex-col justify-between rounded-3xl border p-6 text-white shadow-lg sm:p-7 ${
                  acc.badgeType === 'india'
                    ? 'border-slate-200/20 bg-gradient-to-br from-[#131D3B] via-[#172554] to-[#0B1E47]'
                    : 'border-slate-200/20 bg-gradient-to-br from-[#2B1723] via-[#1E1B3A] to-[#0B1E47]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                        <Building2 className="h-5 w-5 text-[#F4B41A]" aria-hidden="true" />
                      </span>
                      <div>
                        <h4 className="font-display text-lg font-bold text-white">
                          {acc.bankName}
                        </h4>
                        <p className="text-xs text-slate-300">{acc.branchSubtitle}</p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-slate-200">
                      {acc.badgeType === 'india' ? (
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Globe className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{acc.badge}</span>
                    </span>
                  </div>

                  {/* Account Number Box */}
                  <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        {t('Account Number', 'கணக்கு எண்')}
                      </p>
                      <p className="mt-1 font-mono text-lg font-bold tracking-wide text-white sm:text-xl">
                        {acc.accountNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyText(`${acc.id}-num`, acc.accountNumber)}
                      aria-label={`Copy ${acc.bankName} account number`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                      {copiedKey === `${acc.id}-num` ? (
                        <Check className="h-4 w-4 text-[#F4B41A]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Account Details Rows */}
                  <div className="mt-4 divide-y divide-white/10 text-sm">
                    {[
                      { key: 'name', label: t('Account name', 'கணக்குப் பெயர்'), value: acc.accountName },
                      { key: 'ifsc', label: t('IFSC code', 'IFSC குறியீடு'), value: acc.ifscCode },
                      { key: 'extra', label: acc.branchOrSwiftLabel, value: acc.branchOrSwiftValue },
                    ].map((row) => (
                      <div key={row.key} className="flex items-center justify-between gap-3 py-3">
                        <span className="text-xs text-slate-400">{row.label}</span>
                        <div className="flex items-center gap-2.5">
                          <span className="font-medium text-white">{row.value}</span>
                          <button
                            type="button"
                            onClick={() => void copyText(`${acc.id}-${row.key}`, row.value)}
                            aria-label={`Copy ${row.label}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                          >
                            {copiedKey === `${acc.id}-${row.key}` ? (
                              <Check className="h-3.5 w-3.5 text-[#F4B41A]" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyAllAccount(acc)}
                  className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {copiedKey === `${acc.id}-all` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#F4B41A]" aria-hidden="true" />
                      <span>{t('All details copied', 'அனைத்து விவரங்களும் நகலெடுக்கப்பட்டன')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Copy all details', 'அனைத்து விவரங்களையும் நகலெடு')}</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>

          <p className="mt-8 flex flex-wrap items-center justify-center gap-1.5 text-center font-tamil text-sm text-slate-600 dark:text-slate-300">
            <HandHeart className="h-4 w-4 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
            <span>{t('Need a hand with your gift? Call us at', 'காணிக்கை தொடர்பான உதவிக்கு அழைக்கவும்:')}</span>
            <a
              href={phoneHref}
              className="font-semibold text-[#1B5CE6] underline-offset-2 hover:underline dark:text-[#F4B41A]"
            >
              <Phone className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {phoneDisplay}
            </a>
            <span>— {t('we would love to help.', 'உதவ மகிழ்ச்சியடைகிறோம்.')}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
