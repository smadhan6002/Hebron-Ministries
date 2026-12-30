import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Monitor,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import {
  DEFAULT_SLIDER_BG,
  ORIGINAL_THEME_CONFIG,
  ORIGINAL_THEME_ID,
  SLIDER_BG_PRESETS,
  THEME_COLOR_FIELDS,
  THEME_PRESETS,
  areThemeColorsEqual,
  getContrastingTextColor,
  isValidHexColor,
  normalizeHex,
  type SavedCustomTheme,
  type ThemeColors,
  type ThemePreset,
  type WebsiteThemeConfig,
} from '../../lib/themeConfig';
import {
  deleteSavedCustomTheme,
  fetchSavedCustomThemes,
  publishWebsiteTheme,
  resetWebsiteThemeToOriginal,
  saveNamedCustomTheme,
} from '../../services/themeService';

function ThemeSwatchStrip({ colors }: { colors: ThemeColors }) {
  const swatches = [
    colors.primary,
    colors.secondary,
    colors.accent,
    colors.sectionBg,
    colors.footerBg,
  ];
  return (
    <div className="flex overflow-hidden rounded-lg border border-slate-200/80 shadow-xs">
      {swatches.map((hex, i) => (
        <span
          key={`${hex}-${i}`}
          className="h-6 flex-1"
          style={{ backgroundColor: hex }}
          title={hex}
        />
      ))}
    </div>
  );
}

function LiveThemePreview({
  draft,
  mode,
}: {
  draft: WebsiteThemeConfig;
  mode: 'desktop' | 'mobile';
}) {
  const { colors } = draft;
  const accentText = getContrastingTextColor(colors.accent);
  const navText = getContrastingTextColor(colors.navBg);
  const footerText = getContrastingTextColor(colors.footerBg);
  const isMobile = mode === 'mobile';

  return (
    <div
      id="theme-preview-frame"
      className={`mx-auto overflow-hidden rounded-2xl border-2 border-slate-300 shadow-lg transition-all duration-300 ${
        isMobile ? 'w-[320px] max-w-full' : 'w-full'
      }`}
      style={{ backgroundColor: colors.pageBg, color: colors.textMain }}
    >
      {/* Preview Browser Chrome */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-1.5 text-[10px] font-medium text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-slate-300" />
          <span className="h-2 w-2 rounded-full bg-slate-300" />
          <span className="h-2 w-2 rounded-full bg-slate-300" />
        </div>
        <span className="truncate font-mono">
          {isMobile ? 'Mobile Preview (320px)' : 'Desktop Preview'} · {draft.name}
        </span>
      </div>

      {/* Preview Header */}
      <div
        className="border-b border-slate-200/80"
        style={{ backgroundColor: colors.pageBg }}
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold"
              style={{
                backgroundColor: colors.primary,
                color: colors.accent,
              }}
            >
              HC
            </span>
            <span
              className={`truncate font-bold tracking-wide ${
                isMobile ? 'text-[11px]' : 'text-sm'
              }`}
              style={{ color: colors.primary }}
            >
              HEBRON MINISTRIES
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span
              className="rounded-full px-2.5 py-1 text-[10px] font-bold"
              style={{
                backgroundColor: colors.secondary,
                color: colors.buttonText,
              }}
            >
              Offering
            </span>
            {!isMobile && (
              <span
                className="rounded-full px-2.5 py-1 text-[10px] font-bold"
                style={{
                  backgroundColor: colors.accent,
                  color: accentText,
                }}
              >
                Register
              </span>
            )}
          </div>
        </div>

        {/* Preview Navigation Bar */}
        <div
          className={`flex items-center gap-3 overflow-hidden px-3 py-1.5 text-[10px] font-semibold ${
            isMobile ? 'justify-between' : 'justify-center gap-5'
          }`}
          style={{ backgroundColor: colors.navBg, color: navText }}
        >
          <span
            className="border-b-2 pb-0.5"
            style={{ borderColor: colors.accent }}
          >
            Home
          </span>
          <span>About Us</span>
          <span>Services</span>
          {!isMobile && (
            <>
              <span>Ministries</span>
              <span>Branches</span>
              <span>Contact</span>
            </>
          )}
        </div>
      </div>

      {/* Preview Hero Section */}
      <div
        className="relative px-4 py-6 text-center"
        style={{
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
          color: colors.buttonText,
        }}
      >
        <p
          className="text-[9px] font-semibold tracking-[0.2em] uppercase"
          style={{ color: colors.accent }}
        >
          Hebron Castle Church · Chennai
        </p>
        <p
          className={`mt-1 font-bold ${isMobile ? 'text-base' : 'text-lg'}`}
          style={{ color: colors.buttonText }}
        >
          United Praise & Sanctuary Worship
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span
            className="rounded-full px-3.5 py-1.5 text-[10px] font-bold shadow-xs"
            style={{
              backgroundColor: colors.accent,
              color: accentText,
            }}
          >
            Join Our Worship
          </span>
          <span
            className="rounded-full border px-3.5 py-1.5 text-[10px] font-semibold"
            style={{
              backgroundColor: colors.pageBg,
              borderColor: colors.secondary,
              color: colors.textMain,
            }}
          >
            Plan a Visit
          </span>
        </div>
      </div>

      {/* Preview Sample Content Section & Cards */}
      <div
        className="px-4 py-4"
        style={{ backgroundColor: colors.sectionBg }}
      >
        <p
          className="text-center text-[9px] font-bold tracking-[0.18em] uppercase"
          style={{ color: colors.secondary }}
        >
          Faith & Praise Reports
        </p>
        <p
          className="mt-0.5 text-center text-sm font-bold"
          style={{ color: colors.textMain }}
        >
          Sample Ministry Sections
        </p>
        <div
          className="mx-auto mt-1.5 h-0.5 w-10 rounded-full"
          style={{ backgroundColor: colors.accent }}
        />

        <div
          className={`mt-3 grid gap-2.5 ${
            isMobile ? 'grid-cols-1' : 'grid-cols-3'
          }`}
        >
          {[
            { tag: 'Daily Manna', title: 'Promise Word', btn: 'Read More' },
            { tag: 'Sunday', title: 'Testimonies', btn: 'View All' },
            { tag: 'Worship', title: 'Hebron Songs', btn: 'Listen Now' },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-xl border p-3 shadow-xs"
              style={{
                backgroundColor: colors.pageBg,
                borderColor: `${colors.secondary}26`,
              }}
            >
              <span
                className="text-[9px] font-bold uppercase tracking-wider"
                style={{ color: colors.secondary }}
              >
                {card.tag}
              </span>
              <p
                className="mt-1 text-xs font-bold"
                style={{ color: colors.textMain }}
              >
                {card.title}
              </p>
              <span
                className="mt-2 inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold"
                style={{
                  backgroundColor: colors.secondary,
                  color: colors.buttonText,
                }}
              >
                {card.btn}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Preview Footer */}
      <div
        className="border-t-2 px-4 py-3 text-[10px]"
        style={{
          backgroundColor: colors.footerBg,
          borderTopColor: colors.accent,
          color: footerText,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-bold" style={{ color: colors.accent }}>
              HEBRON MINISTRIES
            </p>
            <p className="text-[9px] opacity-80">
              Nungambakkam · Chennai
            </p>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-[9px] font-bold"
            style={{
              backgroundColor: colors.accent,
              color: accentText,
            }}
          >
            Prayer Request
          </span>
        </div>
      </div>
    </div>
  );
}

export function AdminThemeCustomizerPanel() {
  const { lang, t } = useLanguage();
  const { activeWebsiteTheme, setPublishedWebsiteTheme } = useTheme();

  // Draft preview state — strictly separate from activeWebsiteTheme!
  const [draft, setDraft] = useState<WebsiteThemeConfig>(() => ({
    ...activeWebsiteTheme,
    colors: { ...activeWebsiteTheme.colors },
  }));
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [savedThemes, setSavedThemes] = useState<SavedCustomTheme[]>([]);
  const [savedLoading, setSavedLoading] = useState(true);

  const [customThemeName, setCustomThemeName] = useState('');
  const [savingCustom, setSavingCustom] = useState(false);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [hexInputs, setHexInputs] = useState<ThemeColors>(() => ({
    ...activeWebsiteTheme.colors,
  }));

  useEffect(() => {
    let mounted = true;
    fetchSavedCustomThemes()
      .then((list) => {
        if (mounted) setSavedThemes(list);
      })
      .catch(() => {
        // Non-fatal on initial load
      })
      .finally(() => {
        if (mounted) setSavedLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const hasUnsavedDraftChanges = !areThemeColorsEqual(
    draft.colors,
    activeWebsiteTheme.colors
  );

  const selectPreset = (preset: ThemePreset) => {
    setErrorMessage('');
    setStatusMessage('');
    setDraft({
      presetId: preset.id,
      name: preset.name,
      colors: { ...preset.colors },
    });
    setHexInputs({ ...preset.colors });
  };

  const selectSavedTheme = (saved: SavedCustomTheme) => {
    setErrorMessage('');
    setStatusMessage('');
    setDraft({
      presetId: saved.id,
      name: saved.name,
      colors: { ...saved.colors },
    });
    setHexInputs({ ...saved.colors });
  };

  const updateDraftColor = (key: keyof ThemeColors, value: string) => {
    setErrorMessage('');
    setStatusMessage('');
    const upper = value.toUpperCase();
    setHexInputs((prev) => ({ ...prev, [key]: upper }));
    if (isValidHexColor(upper)) {
      setDraft((prev) => ({
        ...prev,
        presetId: 'custom',
        name:
          prev.presetId === 'custom'
            ? prev.name
            : `${prev.name} (Custom)`,
        colors: { ...prev.colors, [key]: upper },
      }));
    }
  };

  const handleSaveCustomTheme = async () => {
    setErrorMessage('');
    setStatusMessage('');
    const trimmed = customThemeName.trim();
    if (trimmed.length < 2) {
      setErrorMessage(
        t(
          'Please enter a custom theme name (at least 2 characters).',
          'தீம் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துகள்).'
        )
      );
      return;
    }

    setSavingCustom(true);
    try {
      const updated = await saveNamedCustomTheme(trimmed, draft.colors);
      setSavedThemes(updated);
      setCustomThemeName('');
      setDraft((prev) => ({ ...prev, name: trimmed }));
      setStatusMessage(
        t(
          `Saved "${trimmed}" to Custom Themes. Click "Apply Theme" whenever you want to publish it live.`,
          `"${trimmed}" தனிப்பயன் தீமாகச் சேமிக்கப்பட்டது. வெளியிட "Apply Theme" பொத்தானை அழுத்தவும்.`
        )
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to save custom theme.'
      );
    } finally {
      setSavingCustom(false);
    }
  };

  const handleDeleteSavedTheme = async (id: string, name: string) => {
    setErrorMessage('');
    setStatusMessage('');
    try {
      const updated = await deleteSavedCustomTheme(id);
      setSavedThemes(updated);
      setStatusMessage(
        t(`Removed saved theme "${name}".`, `"${name}" தீம் நீக்கப்பட்டது.`)
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to delete saved theme.'
      );
    }
  };

  const handleConfirmApply = async () => {
    setPublishing(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const published = await publishWebsiteTheme(draft);
      setPublishedWebsiteTheme(published);
      setDraft({ ...published, colors: { ...published.colors } });
      setHexInputs({ ...published.colors });
      setApplyModalOpen(false);
      setStatusMessage(
        t('Website theme successfully updated!', 'இணையதள தீம் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது!')
      );
    } catch (err) {
      setApplyModalOpen(false);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : t(
              'Failed to update website theme. The previous active theme remains unchanged.',
              'தீம் புதுப்பிப்பு தோல்வியடைந்தது. முந்தைய தீம் மாற்றப்படவில்லை.'
            )
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleConfirmReset = async () => {
    setPublishing(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const restored = await resetWebsiteThemeToOriginal();
      setPublishedWebsiteTheme(restored);
      setDraft({ ...restored, colors: { ...restored.colors } });
      setHexInputs({ ...restored.colors });
      setResetModalOpen(false);
      setStatusMessage(
        t(
          'Website theme successfully updated!',
          'இணையதள தீம் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது!'
        )
      );
    } catch (err) {
      setResetModalOpen(false);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : t(
              'Failed to reset website theme. The previous active theme remains unchanged.',
              'தீம் மீட்டமைப்பு தோல்வியடைந்தது.'
            )
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1D4E89]/10 text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
              <Palette className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                {t('Admin Theme Studio', 'நிர்வாகி தீம் வடிவமைப்பு')}
              </p>
              <h2 className="mt-0.5 font-tamil font-display text-xl font-bold text-[#10234F] sm:text-2xl dark:text-white">
                {t('Theme Customization', 'இணையதள தீம் தனிப்பயனாக்கம்')}
              </h2>
              <p className="mt-1 font-tamil text-xs text-slate-600 dark:text-slate-300">
                {t(
                  'Choose a preset or customize colours below. Changes only appear in Live Preview until you click Apply Theme and confirm.',
                  'முன்-வடிவமைக்கப்பட்ட தீமைத் தேர்வு செய்யவும் அல்லது நிறங்களை மாற்றவும். Confirm செய்யும் வரை நேரடி இணையதளம் மாறாது.'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/35 dark:bg-[#10234F] dark:text-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Reset to Original Theme', 'மூல தீமிற்கு மீட்டமை')}</span>
            </button>

            <button
              type="button"
              onClick={() => setApplyModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Apply Theme', 'Apply Theme')}</span>
            </button>
          </div>
        </div>

        {/* Status Indicator Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 text-xs dark:border-[#E5B52E]/15">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t('Published Live:', 'வெளியிடப்பட்ட தீம்:')} {activeWebsiteTheme.name}
            </span>
          </span>
          {hasUnsavedDraftChanges && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <span>
                {t(
                  `Previewing draft: "${draft.name}" (not published yet)`,
                  `முன்னோட்டம் மட்டுமே: "${draft.name}"`
                )}
              </span>
            </span>
          )}
        </div>

        {statusMessage && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 font-tamil text-xs font-semibold text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 font-tamil text-xs font-semibold text-rose-700 dark:border-rose-500/35 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Main Split Grid: Presets & Color Pickers | Live Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column: Presets + Saved Custom Themes + Color Pickers */}
        <div className="space-y-6 xl:col-span-6">
          {/* 1. Ready-Made Colour Themes */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <h3 className="font-tamil text-sm font-bold text-[#10234F] dark:text-white">
              {t('1. Ready-Made Colour Themes', '1. தயார்நிலை நிறத் தீம்கள்')}
            </h3>
            <p className="mt-0.5 font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t(
                'Click any preset to preview it instantly on the right.',
                'எந்த தீமையும் கிளிக் செய்து உடனே முன்னோட்டத்தில் பார்க்கவும்.'
              )}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {THEME_PRESETS.map((preset) => {
                const isSelected = draft.presetId === preset.id;
                const isLive =
                  activeWebsiteTheme.presetId === preset.id &&
                  areThemeColorsEqual(activeWebsiteTheme.colors, preset.colors);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className={`group rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#1D4E89] bg-[#F5F7FA] ring-2 ring-[#1D4E89]/20 dark:border-[#E5B52E] dark:bg-[#10234F]'
                        : 'border-slate-200 bg-white hover:border-[#E5B52E] dark:border-[#E5B52E]/20 dark:bg-[#10234F]/70'
                    }`}
                  >
                    <ThemeSwatchStrip colors={preset.colors} />
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="font-tamil text-xs font-bold text-[#10234F] dark:text-white">
                        {lang === 'ta' ? preset.nameTa : preset.name}
                      </span>
                      {isLive ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {t('Live', 'செயலில்')}
                        </span>
                      ) : isSelected ? (
                        <Check className="h-3.5 w-3.5 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="mt-1 font-tamil text-[11px] leading-snug text-slate-500 dark:text-slate-300">
                      {lang === 'ta' ? preset.descriptionTa : preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Custom Colour Pickers */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <h3 className="font-tamil text-sm font-bold text-[#10234F] dark:text-white">
              {t('2. Custom Colour Picker', '2. தனிப்பயன் நிறத் தேர்வு')}
            </h3>
            <p className="mt-0.5 font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t(
                'Adjust individual colours visually or enter a HEX code.',
                'ஒவ்வொரு நிறத்தையும் தனித்தனியாகத் தேர்வு செய்யவும் அல்லது HEX குறியீடு உள்ளிடவும்.'
              )}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {THEME_COLOR_FIELDS.map((field) => {
                const value = draft.colors[field.key] ?? DEFAULT_SLIDER_BG;
                const hexInput = hexInputs[field.key] ?? value;
                const invalid = !isValidHexColor(hexInput);
                return (
                  <div
                    key={field.key}
                    className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-3 dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
                  >
                    <label
                      htmlFor={`theme-color-${field.key}`}
                      className="block font-tamil text-xs font-bold text-[#10234F] dark:text-white"
                    >
                      {lang === 'ta' ? field.labelTa : field.labelEn}
                    </label>
                    <p className="mt-0.5 font-tamil text-[10px] text-slate-500 dark:text-slate-300">
                      {lang === 'ta' ? field.helperTa : field.helperEn}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        id={`theme-color-${field.key}`}
                        type="color"
                        value={value}
                        onChange={(e) => updateDraftColor(field.key, e.target.value)}
                        className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5"
                      />
                      <input
                        type="text"
                        value={hexInput}
                        onChange={(e) => updateDraftColor(field.key, e.target.value)}
                        maxLength={7}
                        aria-label={`${field.labelEn} HEX value`}
                        className={`h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs font-semibold uppercase text-[#10234F] focus:outline-none dark:bg-[#172B4D] dark:text-white ${
                          invalid ? 'border-rose-500' : 'border-slate-300 focus:border-[#1D4E89]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Homepage Image Slider Background Customization */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-tamil text-sm font-bold text-[#10234F] dark:text-white">
                  {t(
                    'Homepage Image Slider Background Customization',
                    'முகப்பு பட ஸ்லைடர் பின்னணி நிறம்'
                  )}
                </h3>
                <p className="mt-0.5 font-tamil text-xs text-slate-500 dark:text-slate-300">
                  {t(
                    'Control only the background behind the homepage scrolling banner carousel. Click Apply Theme to publish.',
                    'முகப்பு பட ஸ்லைடரின் பின்னணி நிறத்தை மட்டும் மாற்றவும்.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateDraftColor('sliderBg', DEFAULT_SLIDER_BG)}
                className="inline-flex min-h-[34px] items-center rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 font-tamil text-[11px] font-semibold text-[#10234F] hover:border-[#E5B52E] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200"
              >
                {t('Reset to Default', 'இயல்புநிலைக்கு மீட்டமை')}
              </button>
            </div>

            {/* Preset Swatches */}
            <div className="mt-4 flex flex-wrap gap-2">
              {SLIDER_BG_PRESETS.map((preset) => {
                const active =
                  (draft.colors.sliderBg || DEFAULT_SLIDER_BG).toUpperCase() ===
                  preset.hex.toUpperCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => updateDraftColor('sliderBg', preset.hex)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-tamil text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#1D4E89] bg-[#1D4E89]/10 text-[#10234F] ring-2 ring-[#E5B52E]/60 dark:border-[#E5B52E] dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#1D4E89]/40 dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-slate-200'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-slate-300 shadow-xs"
                      style={{ backgroundColor: preset.hex }}
                      aria-hidden="true"
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Color Picker + HEX Input */}
            <div className="mt-4 flex max-w-xs items-center gap-2.5">
              <input
                type="color"
                value={normalizeHex(draft.colors.sliderBg || DEFAULT_SLIDER_BG, DEFAULT_SLIDER_BG)}
                onChange={(e) => updateDraftColor('sliderBg', e.target.value)}
                aria-label="Homepage Image Slider Background colour picker"
                className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5"
              />
              <input
                type="text"
                value={hexInputs.sliderBg ?? (draft.colors.sliderBg || DEFAULT_SLIDER_BG)}
                onChange={(e) => updateDraftColor('sliderBg', e.target.value)}
                maxLength={7}
                aria-label="Homepage Image Slider Background HEX input"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs font-semibold uppercase text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-white"
              />
            </div>

            {/* Live Slider Background Preview Bar */}
            <div
              className="mt-4 flex h-24 items-center justify-center rounded-2xl border border-slate-200 p-4 transition-colors duration-200"
              style={{
                backgroundColor: normalizeHex(
                  draft.colors.sliderBg || DEFAULT_SLIDER_BG,
                  DEFAULT_SLIDER_BG
                ),
              }}
            >
              <div className="flex h-full w-full items-center justify-center gap-2">
                <div className="h-3/4 w-1/5 rounded-lg border border-white/25 bg-white/15" />
                <div className="flex h-full w-2/5 items-center justify-center rounded-xl border border-[#E5B52E]/70 bg-white/20 px-2 text-center font-mono text-[10px] font-bold text-white shadow-md backdrop-blur-xs">
                  {normalizeHex(draft.colors.sliderBg || DEFAULT_SLIDER_BG, DEFAULT_SLIDER_BG)}
                </div>
                <div className="h-3/4 w-1/5 rounded-lg border border-white/25 bg-white/15" />
              </div>
            </div>
          </div>

          {/* 3. Save & Reuse Custom Themes */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <h3 className="font-tamil text-sm font-bold text-[#10234F] dark:text-white">
              {t('3. Save as Custom Theme', '3. தனிப்பயன் தீமாகச் சேமி')}
            </h3>
            <p className="mt-0.5 font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t(
                'Save your colour combination for later reuse (e.g. Christmas Theme, Special Sunday Theme). Saving does not publish live.',
                'பின்னர் பயன்படுத்த உங்கள் நிறக் கலவையைச் சேமிக்கவும். சேமிப்பது நேரடி தளத்தை மாற்றாது.'
              )}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="text"
                value={customThemeName}
                onChange={(e) => setCustomThemeName(e.target.value)}
                placeholder={t(
                  'e.g. Special Sunday Theme',
                  'உதா: சிறப்பு ஞாயிறு தீம்'
                )}
                maxLength={60}
                className="min-h-[40px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-tamil text-xs text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-white"
              />
              <button
                type="button"
                onClick={() => void handleSaveCustomTheme()}
                disabled={savingCustom}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-[#E5B52E] px-4 py-2 font-tamil text-xs font-bold text-[#10234F] transition-colors hover:bg-[#D4A017] disabled:opacity-60"
              >
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {savingCustom
                    ? t('Saving...', 'சேமிக்கிறது...')
                    : t('Save as Custom Theme', 'சேமிக்கவும்')}
                </span>
              </button>
            </div>

            {savedLoading ? (
              <p className="mt-3 text-xs text-slate-500">
                {t('Loading saved themes...', 'சேமித்த தீம்கள் ஏற்றப்படுகின்றன...')}
              </p>
            ) : savedThemes.length > 0 ? (
              <div className="mt-4 space-y-2">
                {savedThemes.map((saved) => (
                  <div
                    key={saved.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F5F7FA] px-3 py-2 dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
                  >
                    <button
                      type="button"
                      onClick={() => selectSavedTheme(saved)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div className="w-20 shrink-0">
                        <ThemeSwatchStrip colors={saved.colors} />
                      </div>
                      <span className="truncate font-tamil text-xs font-bold text-[#10234F] dark:text-white">
                        {saved.name}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSavedTheme(saved.id, saved.name)}
                      aria-label={`Delete ${saved.name}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/35 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-300">
                {t(
                  'No saved custom themes yet.',
                  'இன்னும் தனிப்பயன் தீம்கள் எதுவும் சேமிக்கப்படவில்லை.'
                )}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Live Preview (Sticky on Desktop) */}
        <div className="xl:col-span-6">
          <div className="sticky top-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-tamil text-sm font-bold text-[#10234F] dark:text-white">
                  {t('Live Preview', 'நேரடி முன்னோட்டம்')}
                </h3>
                <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
                  {t(
                    'Preview only — visitors still see the published theme.',
                    'இது முன்னோட்டம் மட்டுமே — இணையதளம் இன்னும் மாறவில்லை.'
                  )}
                </p>
              </div>

              <div className="inline-flex rounded-full border border-slate-200 bg-[#F5F7FA] p-1 dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    previewMode === 'desktop'
                      ? 'bg-[#1D4E89] text-white dark:bg-[#E5B52E] dark:text-[#10234F]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Desktop Preview', 'டெஸ்க்டாப்')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    previewMode === 'mobile'
                      ? 'bg-[#1D4E89] text-white dark:bg-[#E5B52E] dark:text-[#10234F]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Mobile Preview', 'மொபைல்')}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto pb-2">
              <LiveThemePreview draft={draft} mode={previewMode} />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-[#E5B52E]/15">
              <button
                type="button"
                onClick={() => setApplyModalOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#1D4E89] px-6 py-2 font-tamil text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{t('Apply Theme', 'Apply Theme')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog: Apply Theme */}
      {applyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-theme-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E47]/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#E5B52E]/35 dark:bg-[#172B4D]">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="apply-theme-title"
                className="font-tamil font-display text-lg font-bold text-[#10234F] dark:text-white"
              >
                {t('Confirm Theme Publication', 'தீம் வெளியீட்டை உறுதிப்படுத்தவும்')}
              </h3>
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                disabled={publishing}
                aria-label="Close confirmation dialog"
                className="rounded-full p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'Are you sure you want to apply this colour theme to the entire Hebron Ministries website?',
                'இந்த நிறத் தீமை முழு Hebron Ministries இணையதளத்திற்கும் பயன்படுத்த உறுதியாக உள்ளீர்களா?'
              )}
            </p>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4 dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
              <p className="font-tamil text-xs font-bold text-[#10234F] dark:text-white">
                {draft.name}
              </p>
              <div className="mt-2.5">
                <ThemeSwatchStrip colors={draft.colors} />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                disabled={publishing}
                className="inline-flex min-h-[40px] items-center rounded-full border border-slate-300 bg-white px-5 py-2 font-tamil text-xs font-semibold text-[#10234F] hover:bg-slate-50 dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-white"
              >
                {t('Cancel', 'ரத்து')}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmApply()}
                disabled={publishing}
                className="inline-flex min-h-[40px] items-center rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white shadow-sm hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#E5B52E] dark:text-[#10234F]"
              >
                {publishing
                  ? t('Applying...', 'பயன்படுத்துகிறது...')
                  : t('Confirm & Apply', 'Confirm & Apply')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog: Reset to Original Theme */}
      {resetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-theme-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E47]/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#E5B52E]/35 dark:bg-[#172B4D]">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="reset-theme-title"
                className="font-tamil font-display text-lg font-bold text-[#10234F] dark:text-white"
              >
                {t('Reset to Original Theme', 'மூல தீமிற்கு மீட்டமை')}
              </h3>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                disabled={publishing}
                aria-label="Close reset dialog"
                className="rounded-full p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'Are you sure you want to restore the Original Blue & Gold theme across the entire public website?',
                'இணையதளம் முழுவதையும் மூல நீலம் & தங்கம் தீமிற்கு மீட்டமைக்க உறுதியாக உள்ளீர்களா?'
              )}
            </p>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4 dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
              <p className="font-tamil text-xs font-bold text-[#10234F] dark:text-white">
                {ORIGINAL_THEME_CONFIG.name}
                {activeWebsiteTheme.presetId === ORIGINAL_THEME_ID ? ' (Active)' : ''}
              </p>
              <div className="mt-2.5">
                <ThemeSwatchStrip colors={ORIGINAL_THEME_CONFIG.colors} />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                disabled={publishing}
                className="inline-flex min-h-[40px] items-center rounded-full border border-slate-300 bg-white px-5 py-2 font-tamil text-xs font-semibold text-[#10234F] hover:bg-slate-50 dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-white"
              >
                {t('Cancel', 'ரத்து')}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmReset()}
                disabled={publishing}
                className="inline-flex min-h-[40px] items-center rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white shadow-sm hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#E5B52E] dark:text-[#10234F]"
              >
                {publishing
                  ? t('Resetting...', 'மீட்டமைக்கிறது...')
                  : t('Confirm & Reset', 'Confirm & Reset')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
