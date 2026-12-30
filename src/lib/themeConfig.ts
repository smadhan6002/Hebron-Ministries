export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  pageBg: string;
  sectionBg: string;
  textMain: string;
  buttonText: string;
  navBg: string;
  footerBg: string;
  sliderBg?: string;
}

export const DEFAULT_SLIDER_BG = '#10234F';

export const SLIDER_BG_PRESETS: Array<{ label: string; hex: string }> = [
  { label: 'Navy Blue', hex: '#10234F' },
  { label: 'Royal Blue', hex: '#1E40AF' },
  { label: 'Black', hex: '#000000' },
  { label: 'White', hex: '#FFFFFF' },
  { label: 'Light Blue', hex: '#38BDF8' },
  { label: 'Dark Red', hex: '#8B0000' },
  { label: 'Dark Green', hex: '#064E3B' },
];

export interface ThemePreset {
  id: string;
  name: string;
  nameTa: string;
  description: string;
  descriptionTa: string;
  colors: ThemeColors;
}

export interface WebsiteThemeConfig {
  presetId: string;
  name: string;
  colors: ThemeColors;
  updatedAt?: string;
  updatedBy?: string;
}

export interface SavedCustomTheme {
  id: string;
  name: string;
  colors: ThemeColors;
  createdAt: string;
}

export const ORIGINAL_THEME_ID = 'original-blue-gold';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'original-blue-gold',
    name: 'Original Blue & Gold',
    nameTa: 'மூல நீலம் & தங்கம்',
    description: 'Signature Hebron Navy, Royal Blue, Golden Yellow & White.',
    descriptionTa: 'எபிரோன் ஊழியங்களின் மூல நீலம், தங்கம் & வெள்ளை நிறம்.',
    colors: {
      primary: '#10234F',
      secondary: '#1D4E89',
      accent: '#E5B52E',
      pageBg: '#FFFFFF',
      sectionBg: '#F5F7FA',
      textMain: '#10234F',
      buttonText: '#FFFFFF',
      navBg: '#F5F7FA',
      footerBg: '#10234F',
    },
  },
  {
    id: 'maroon-elegance',
    name: 'Maroon Elegance',
    nameTa: 'மெரூன் சிறப்பு',
    description: 'Rich burgundy tones paired with warm antique gold.',
    descriptionTa: 'ஆழ்ந்த மெரூன் மற்றும் சூடான தங்க நிற இணைப்பு.',
    colors: {
      primary: '#6E142D',
      secondary: '#8B1E3F',
      accent: '#D4AF65',
      pageBg: '#FFFFFF',
      sectionBg: '#FAF6F7',
      textMain: '#2A1219',
      buttonText: '#FFFFFF',
      navBg: '#F8F2F4',
      footerBg: '#4A0D1E',
    },
  },
  {
    id: 'royal-blue',
    name: 'Royal Blue',
    nameTa: 'ராஜ நீலம்',
    description: 'Deep sapphire navy with bright sky-blue accents.',
    descriptionTa: 'ஆழ்நீலமும் பிரகாசமான வான்நீலமும் கொண்ட தோற்றம்.',
    colors: {
      primary: '#0B2545',
      secondary: '#2563EB',
      accent: '#38BDF8',
      pageBg: '#FFFFFF',
      sectionBg: '#F0F5FF',
      textMain: '#0F172A',
      buttonText: '#FFFFFF',
      navBg: '#EAF2FF',
      footerBg: '#0B2545',
    },
  },
  {
    id: 'elegant-green',
    name: 'Elegant Green',
    nameTa: 'அழகிய பச்சை',
    description: 'Graceful emerald forest green with soft gold accents.',
    descriptionTa: 'அமைதியான மரகதப் பச்சையும் தங்க நிறமும்.',
    colors: {
      primary: '#14452F',
      secondary: '#1F6E4A',
      accent: '#C9A227',
      pageBg: '#FFFFFF',
      sectionBg: '#F3F8F5',
      textMain: '#132A20',
      buttonText: '#FFFFFF',
      navBg: '#EEF5F1',
      footerBg: '#0F3524',
    },
  },
  {
    id: 'purple-luxury',
    name: 'Purple Luxury',
    nameTa: 'ஊதா சிறப்பு',
    description: 'Regal sanctuary purple harmonized with golden highlights.',
    descriptionTa: 'ஆலய மேன்மைக்கான ஊதா மற்றும் தங்க நிறத் தோற்றம்.',
    colors: {
      primary: '#3B1764',
      secondary: '#6D28D9',
      accent: '#E5B52E',
      pageBg: '#FFFFFF',
      sectionBg: '#F7F3FC',
      textMain: '#221036',
      buttonText: '#FFFFFF',
      navBg: '#F2ECFA',
      footerBg: '#2A0E49',
    },
  },
  {
    id: 'classic-black',
    name: 'Classic Black',
    nameTa: 'செவ்வியல் கருப்பு',
    description: 'Timeless charcoal monochrome balanced with classic gold.',
    descriptionTa: 'செவ்வியல் கருப்பு மற்றும் தங்க நிறக் கலவை.',
    colors: {
      primary: '#111827',
      secondary: '#374151',
      accent: '#D4AF37',
      pageBg: '#FFFFFF',
      sectionBg: '#F4F4F5',
      textMain: '#111827',
      buttonText: '#FFFFFF',
      navBg: '#F4F4F5',
      footerBg: '#09090B',
    },
  },
];

export const ORIGINAL_THEME_CONFIG: WebsiteThemeConfig = {
  presetId: THEME_PRESETS[0].id,
  name: THEME_PRESETS[0].name,
  colors: { ...THEME_PRESETS[0].colors },
};

export const THEME_COLOR_FIELDS: Array<{
  key: keyof ThemeColors;
  labelEn: string;
  labelTa: string;
  helperEn: string;
  helperTa: string;
}> = [
  {
    key: 'primary',
    labelEn: 'Primary Colour',
    labelTa: 'முதன்மை நிறம்',
    helperEn: 'Main headings, brand accents & primary surfaces',
    helperTa: 'முதன்மைத் தலைப்புகள் & முக்கிய நிறங்கள்',
  },
  {
    key: 'secondary',
    labelEn: 'Secondary Colour',
    labelTa: 'இரண்டாம் நிறம்',
    helperEn: 'Buttons, links, icons & hover highlights',
    helperTa: 'பொத்தான்கள், இணைப்புகள் & சின்னங்கள்',
  },
  {
    key: 'accent',
    labelEn: 'Accent Colour',
    labelTa: 'சிறப்பு நிறம்',
    helperEn: 'Register CTA, active nav line & decorative badges',
    helperTa: 'பதிவு பொத்தான் & சிறப்புக் கோடுகள்',
  },
  {
    key: 'pageBg',
    labelEn: 'Page Background',
    labelTa: 'பக்க பின்னணி',
    helperEn: 'Main website canvas background colour',
    helperTa: 'இணையதள முதன்மைப் பின்னணி நிறம்',
  },
  {
    key: 'sectionBg',
    labelEn: 'Section Background',
    labelTa: 'பிரிவு பின்னணி',
    helperEn: 'Alternating sections, cards & subtle panels',
    helperTa: 'பிரிவுகள் மற்றும் அட்டைகளின் பின்னணி',
  },
  {
    key: 'textMain',
    labelEn: 'Main Text Colour',
    labelTa: 'முதன்மை எழுத்து நிறம்',
    helperEn: 'Headings & readable body copy across light pages',
    helperTa: 'தலைப்புகள் மற்றும் பத்தி எழுத்து நிறம்',
  },
  {
    key: 'buttonText',
    labelEn: 'Button Text Colour',
    labelTa: 'பொத்தான் எழுத்து நிறம்',
    helperEn: 'Text inside primary & secondary action buttons',
    helperTa: 'முக்கிய பொத்தான்களில் உள்ள எழுத்து நிறம்',
  },
  {
    key: 'navBg',
    labelEn: 'Navigation Colour',
    labelTa: 'வழிசெலுத்தல் நிறம்',
    helperEn: 'Navigation bar & mobile controls strip background',
    helperTa: 'மேல் வழிசெலுத்தல் பட்டையின் பின்னணி',
  },
  {
    key: 'footerBg',
    labelEn: 'Footer Background',
    labelTa: 'அடிப்பகுதி பின்னணி',
    helperEn: 'Bottom website footer background colour',
    helperTa: 'இணையதள அடிப்பகுதி (Footer) பின்னணி',
  },
];

const HEX_COLOR_RE = /^#([0-9a-fA-F]{6})$/;

export function normalizeHex(value: string, fallback = '#10234F'): string {
  const trimmed = value.trim();
  if (HEX_COLOR_RE.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const short = /^#([0-9a-fA-F]{3})$/.exec(trimmed);
  if (short) {
    const [r, g, b] = short[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback.toUpperCase();
}

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_RE.test(value.trim());
}

export function sanitizeThemeColors(
  raw: Partial<Record<keyof ThemeColors, unknown>> | null | undefined
): ThemeColors {
  const base = ORIGINAL_THEME_CONFIG.colors;
  if (!raw || typeof raw !== 'object') return { ...base };
  return {
    primary:
      typeof raw.primary === 'string' && isValidHexColor(raw.primary)
        ? raw.primary.toUpperCase()
        : base.primary,
    secondary:
      typeof raw.secondary === 'string' && isValidHexColor(raw.secondary)
        ? raw.secondary.toUpperCase()
        : base.secondary,
    accent:
      typeof raw.accent === 'string' && isValidHexColor(raw.accent)
        ? raw.accent.toUpperCase()
        : base.accent,
    pageBg:
      typeof raw.pageBg === 'string' && isValidHexColor(raw.pageBg)
        ? raw.pageBg.toUpperCase()
        : base.pageBg,
    sectionBg:
      typeof raw.sectionBg === 'string' && isValidHexColor(raw.sectionBg)
        ? raw.sectionBg.toUpperCase()
        : base.sectionBg,
    textMain:
      typeof raw.textMain === 'string' && isValidHexColor(raw.textMain)
        ? raw.textMain.toUpperCase()
        : base.textMain,
    buttonText:
      typeof raw.buttonText === 'string' && isValidHexColor(raw.buttonText)
        ? raw.buttonText.toUpperCase()
        : base.buttonText,
    navBg:
      typeof raw.navBg === 'string' && isValidHexColor(raw.navBg)
        ? raw.navBg.toUpperCase()
        : base.navBg,
    footerBg:
      typeof raw.footerBg === 'string' && isValidHexColor(raw.footerBg)
        ? raw.footerBg.toUpperCase()
        : base.footerBg,
    sliderBg:
      typeof raw.sliderBg === 'string' && isValidHexColor(raw.sliderBg)
        ? raw.sliderBg.toUpperCase()
        : DEFAULT_SLIDER_BG,
  };
}

export function areThemeColorsEqual(a: ThemeColors, b: ThemeColors): boolean {
  return (
    a.primary.toUpperCase() === b.primary.toUpperCase() &&
    a.secondary.toUpperCase() === b.secondary.toUpperCase() &&
    a.accent.toUpperCase() === b.accent.toUpperCase() &&
    a.pageBg.toUpperCase() === b.pageBg.toUpperCase() &&
    a.sectionBg.toUpperCase() === b.sectionBg.toUpperCase() &&
    a.textMain.toUpperCase() === b.textMain.toUpperCase() &&
    a.buttonText.toUpperCase() === b.buttonText.toUpperCase() &&
    a.navBg.toUpperCase() === b.navBg.toUpperCase() &&
    a.footerBg.toUpperCase() === b.footerBg.toUpperCase() &&
    (a.sliderBg || DEFAULT_SLIDER_BG).toUpperCase() ===
      (b.sliderBg || DEFAULT_SLIDER_BG).toUpperCase()
  );
}

export function isOriginalThemeConfig(config: WebsiteThemeConfig): boolean {
  return (
    config.presetId === ORIGINAL_THEME_ID &&
    areThemeColorsEqual(config.colors, ORIGINAL_THEME_CONFIG.colors)
  );
}

export function applyThemeCssVariables(
  element: HTMLElement,
  config: WebsiteThemeConfig
): void {
  const { colors } = config;
  element.style.setProperty('--hebron-primary', colors.primary);
  element.style.setProperty('--hebron-secondary', colors.secondary);
  element.style.setProperty('--hebron-accent', colors.accent);
  element.style.setProperty('--hebron-accent-text', getContrastingTextColor(colors.accent));
  element.style.setProperty('--hebron-page-bg', colors.pageBg);
  element.style.setProperty('--hebron-section-bg', colors.sectionBg);
  element.style.setProperty('--hebron-text-main', colors.textMain);
  element.style.setProperty('--hebron-button-text', colors.buttonText);
  element.style.setProperty('--hebron-nav-bg', colors.navBg);
  element.style.setProperty('--hebron-nav-text', getContrastingTextColor(colors.navBg));
  element.style.setProperty('--hebron-footer-bg', colors.footerBg);
  element.style.setProperty('--hebron-footer-text', getContrastingTextColor(colors.footerBg));
  const resolvedSliderBg = normalizeHex(colors.sliderBg || DEFAULT_SLIDER_BG, DEFAULT_SLIDER_BG);
  element.style.setProperty('--hebron-slider-bg', resolvedSliderBg);
  element.style.setProperty('--hebron-slider-text', getContrastingTextColor(resolvedSliderBg));
  // Single source of truth: EVERY published theme (including Original Blue & Gold)
  // drives the site through CSS variables so no hardcoded colour can ever leak through.
  element.dataset.customTheme = 'active';
  element.dataset.themePreset = config.presetId;
}

export function getContrastingTextColor(hex: string): '#10234F' | '#FFFFFF' {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#10234F' : '#FFFFFF';
}
