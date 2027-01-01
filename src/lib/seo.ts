import type { ManagedEventItem, SiteSettings } from '../context/ChurchContentContext';
import type { SiteLanguage } from '../context/LanguageContext';
import type { PageId } from '../context/NavigationContext';
import { CHURCH_INFO, PASTOR_INFO } from '../data/churchData';

export const SITE_ORIGIN = 'https://hebronministries.org';
export const OG_IMAGE_URL = `${SITE_ORIGIN}/og-image.png`;
export const CHURCH_LOGO_URL = `${SITE_ORIGIN}/assets/aistudio/1599115761397_hcc_logo__2__cbfb01c2.png`;

export const PAGE_PATHS: Record<PageId, string> = {
  home: '/',
  about: '/about',
  branches: '/branches',
  services: '/services',
  sermons: '/sermons',
  songs: '/songs',
  ministries: '/ministries',
  publications: '/publications',
  membership: '/membership',
  testimonies: '/testimonies',
  'prayer-request': '/prayer-request',
  offering: '/offering',
  contact: '/contact',
  admin: '/admin',
};

export interface PageSeoMetadata {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
  robots: string;
  breadcrumbName: string;
  isIndexable: boolean;
}

interface BilingualSeoEntry {
  en: Omit<PageSeoMetadata, 'canonicalPath' | 'robots' | 'isIndexable'>;
  ta: Omit<PageSeoMetadata, 'canonicalPath' | 'robots' | 'isIndexable'>;
}

const SEO_BY_PAGE: Record<PageId, BilingualSeoEntry> = {
  home: {
    en: {
      title: 'Hebron Ministries | Official Website – Hebron Castle Church, Chennai',
      description:
        'Official website of Hebron Ministries (Hebron Castle Church), Nungambakkam, Chennai, India. Explore Sunday worship services, Bible messages, Daily Bible Promise, worship songs, Christian fellowship, ministries, and branch churches.',
      keywords:
        'Hebron Ministries, Hebron Ministries India, Hebron Christian Ministries, Hebron Castle Church, Christian Ministry, Christian Worship, Daily Bible Promise, Christian Fellowship, Christian Events',
      breadcrumbName: 'Home',
    },
    ta: {
      title: 'எபிரோன் ஊழியங்கள் | எபிரோன் கோட்டை திருச்சபை',
      description:
        'சென்னை நுங்கம்பாக்கத்தில் உள்ள எபிரோன் ஊழியங்கள் மற்றும் எபிரோன் கோட்டை திருச்சபை. ஞாயிறு ஆராதனை, தினசரி மன்னா வாக்குத்தத்தம், தேவ செய்திகள், எபிரோன் பாடல்கள் மற்றும் ஊழியங்களில் இணையுங்கள்.',
      keywords:
        'எபிரோன் ஊழியங்கள், எபிரோன் கோட்டை திருச்சபை, சென்னை கிறிஸ்தவ தேவாலயம், தமிழ் ஆராதனை, தேவ செய்திகள், ஜெப விண்ணப்பம்',
      breadcrumbName: 'முகப்பு',
    },
  },
  branches: {
    en: {
      title: 'Branch Churches | Hebron Ministries | Hebron Castle Church',
      description:
        'Discover Hebron Ministries branch churches serving congregations across Tamil Nadu and Andhra Pradesh.',
      keywords:
        'Hebron Ministries Branch Churches, Hebron Church Kooduvelichavadi, Tamil Nadu Hebron Churches, Andhra Pradesh Hebron Churches',
      breadcrumbName: 'Branch Churches',
    },
    ta: {
      title: 'கிளைத் திருச்சபைகள் | எபிரோன் ஊழியங்கள் | எபிரோன் கோட்டை திருச்சபை',
      description:
        'தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேசம் முழுவதும் செயல்படும் எபிரோன் ஊழியங்களின் கிளைத் திருச்சபைகளைப் பற்றி அறிந்து கொள்ளுங்கள்.',
      keywords:
        'எபிரோன் கிளைத் திருச்சபைகள், தமிழ்நாடு கிளை சபைகள், ஆந்திரப் பிரதேசம் எபிரோன் சபைகள்',
      breadcrumbName: 'கிளைத் திருச்சபைகள்',
    },
  },
  about: {
    en: {
      title: 'About Us & Bishop Rev. Dr. K. B. Edison | Hebron Ministries, Chennai',
      description:
        'Learn about Hebron Ministries and Founder & Senior Pastor Bishop Rev. Dr. K. B. Edison, serving Hebron Castle Church in Nungambakkam, Chennai and branch churches across Tamil Nadu and Andhra Pradesh.',
      keywords:
        'Hebron Ministries, Bishop Rev. Dr. K. B. Edison, Hebron Castle Church Chennai, Christian Church Leadership, Branch Churches Tamil Nadu Andhra Pradesh',
      breadcrumbName: 'About Us & Leadership',
    },
    ta: {
      title: 'எங்களைப் பற்றி & பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன் | எபிரோன் ஊழியங்கள்',
      description:
        'எபிரோன் ஊழியங்களின் நிறுவனர் மற்றும் தலைமைப் போதகர் பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன் மற்றும் தமிழ்நாடு, ஆந்திரப் பிரதேச கிளை சபைகளைப் பற்றி அறிந்து கொள்ளுங்கள்.',
      keywords:
        'எபிரோன் ஊழியங்கள், ரெவ். டாக்டர் கே. பி. எடிசன், எபிரோன் கோட்டை திருச்சபை, கிளை சபைகள்',
      breadcrumbName: 'எங்களைப் பற்றி',
    },
  },
  services: {
    en: {
      title: 'Sunday Worship Services & Timings | Hebron Castle Church, Chennai',
      description:
        'Attend Sunday worship services in Tamil, Telugu, and English at Hebron Castle Church, Nungambakkam, Chennai (6:00 AM, 8:00 AM, and 10:00 AM).',
      keywords:
        'Sunday Worship Services Chennai, Hebron Castle Church Service Timings, Tamil Christian Worship, Telugu Christian Service, English Worship Nungambakkam',
      breadcrumbName: 'Sunday Worship Services',
    },
    ta: {
      title: 'ஞாயிறு ஆராதனை நேரங்கள் | எபிரோன் கோட்டை திருச்சபை, நுங்கம்பாக்கம்',
      description:
        'சென்னை நுங்கம்பாக்கம் எபிரோன் கோட்டை திருச்சபையில் தமிழ், தெலுங்கு மற்றும் ஆங்கில ஞாயிறு ஆராதனை நேரங்கள் (காலை 6:00, 8:00, 10:00 மணி).',
      keywords:
        'ஞாயிறு ஆராதனை, எபிரோன் கோட்டை திருச்சபை, தமிழ் ஆராதனை சென்னை, நுங்கம்பாக்கம் தேவாலயம்',
      breadcrumbName: 'ஞாயிறு ஆராதனைகள்',
    },
  },
  sermons: {
    en: {
      title: 'Christian Sermons & Sunday Messages | Hebron Ministries, Chennai',
      description:
        'Watch biblical Christian sermons, Promise Word messages, and Sunday broadcasts by Bishop Rev. Dr. K. B. Edison and Pastor Richie Edison at Hebron Castle Church.',
      keywords:
        'Bible Messages, Christian Sermons, Tamil Christian Sermons, Hebron Castle Church Sermons, Bishop K B Edison Messages, Pastor Richie Edison',
      breadcrumbName: 'Sermons',
    },
    ta: {
      title: 'தேவ செய்திகள் & ஞாயிறு பிரசங்கங்கள் | எபிரோன் ஊழியங்கள்',
      description:
        'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன் மற்றும் போதகர் ரிச்சி எடிசன் வழங்கும் வேதாகம தேவ செய்திகள் மற்றும் வாக்குத்தத்த பிரசங்கங்களைக் காண்க.',
      keywords:
        'தேவ செய்திகள், தமிழ் கிறிஸ்தவ பிரசங்கங்கள், எபிரோன் கோட்டை திருச்சபை செய்திகள்',
      breadcrumbName: 'தேவ செய்திகள்',
    },
  },
  songs: {
    en: {
      title: 'Hebron Songs & Tamil Christian Worship Music | Hebron Ministries',
      description:
        'Listen to official Hebron Songs and anointed Tamil Christian worship music from Hebron Castle Church, Chennai, including Megasthambame, Aayutha thari, and more.',
      keywords:
        'Hebron Songs, Tamil Christian Worship Songs, Songs of Hebron, Christian Worship Music Chennai, Megasthambame, Aayutha thari',
      breadcrumbName: 'Hebron Songs',
    },
    ta: {
      title: 'எபிரோன் பாடல்கள் & தமிழ் கிறிஸ்தவ ஆராதனை கீதங்கள் | எபிரோன் ஊழியங்கள்',
      description:
        'எபிரோன் கோட்டை திருச்சபையின் அதிகாரப்பூர்வ தமிழ் ஆராதனைப் பாடல்களான மேகஸ்தம்பமே, ஆயுததாரி மற்றும் பிற கீதங்களைப் பாடித் துதியுங்கள்.',
      keywords:
        'எபிரோன் பாடல்கள், தமிழ் கிறிஸ்தவ பாடல்கள், ஆராதனை கீதங்கள், மேகஸ்தம்பமே, ஆயுததாரி',
      breadcrumbName: 'எபிரோன் பாடல்கள்',
    },
  },
  ministries: {
    en: {
      title: 'Church Ministries, Youth & Prayer Fellowships | Hebron Ministries',
      description:
        'Explore Hebron Ministries fellowships including Fasting Prayer, Wednesday Family Prayer, Gideon Army, Deborah Army, Women’s Fellowship, Hebron Kingdom Kids, and Hospital & Care Ministry.',
      keywords:
        'Church Ministries, Hebron Ministries, Christian Fellowship, Church Prayer Services, Prayer Meeting Chennai, Youth Ministry, Gideon Army, Deborah Army, Fasting Prayer',
      breadcrumbName: 'Our Ministries',
    },
    ta: {
      title: 'எங்கள் ஊழியங்கள், ஜெப ஐக்கியங்கள் & வாலிபர் கூட்டம் | எபிரோன் ஊழியங்கள்',
      description:
        'உபவாச ஜெபம், புதன் குடும்ப ஜெபம், கிதியோன் சேனை, தெபோரா சேனை, பெண்கள் ஐக்கியம், சிறுவர் ஊழியம் மற்றும் மருத்துவமனை ஊழியங்கள் குறித்து அறிந்து கொள்ளுங்கள்.',
      keywords:
        'எபிரோன் ஊழியங்கள், உபவாச ஜெபம், குடும்ப ஜெபம், வாலிபர் கூட்டம், சிறுவர் ஊழியம்',
      breadcrumbName: 'எங்கள் ஊழியங்கள்',
    },
  },
  publications: {
    en: {
      title: 'Christian Books & Aayuthathari Magazine | Hebron Literature Centre',
      description:
        'Discover Christian books by Rev. Dr. K. B. Edison including Power of Tears and Oppatra namangal, Aayuthathari Hebron Magazine, and Hebron Literature Centre (HLC).',
      keywords:
        'Hebron Magazine, Aayuthathari Magazine, Hebron Literature Centre, Power of Tears K B Edison, Tamil Christian Books, Christian Literature Chennai',
      breadcrumbName: 'Books & Magazine',
    },
    ta: {
      title: 'கிறிஸ்தவ நூல்கள் & ஆயுததாரி மாத இதழ் | எபிரோன் இலக்கிய மையம்',
      description:
        'ரெவ். டாக்டர் கே. பி. எடிசன் எழுதிய கண்ணீரின் வல்லமை, ஒப்பற்ற நாமங்கள் நூல்கள், ஆயுததாரி மாத இதழ் மற்றும் எபிரோன் இலக்கிய மைய வெளியீடுகள்.',
      keywords:
        'எபிரோன் இலக்கிய மையம், ஆயுததாரி இதழ், கிறிஸ்தவ நூல்கள், கண்ணீரின் வல்லமை',
      breadcrumbName: 'நூல்கள் & இதழ்',
    },
  },
  membership: {
    en: {
      title: 'Church Membership Registration & Branch Churches | Hebron Ministries',
      description:
        'Register your family for membership with Hebron Castle Church and view Hebron Ministries branch church locations across Tamil Nadu and Andhra Pradesh.',
      keywords:
        'Hebron Castle Church Membership, Church Membership Chennai, Hebron Branch Churches Tamil Nadu, Andhra Pradesh Hebron Churches',
      breadcrumbName: 'Membership & Branches',
    },
    ta: {
      title: 'திருச்சபை அங்கத்துவப் பதிவு & கிளை சபைகள் | எபிரோன் ஊழியங்கள்',
      description:
        'எபிரோன் கோட்டை திருச்சபையில் உங்கள் குடும்பத்தை அங்கத்தினராகப் பதிவு செய்யுங்கள்; தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேச கிளை சபை விவரங்களைக் காண்க.',
      keywords:
        'திருச்சபை அங்கத்துவம், எபிரோன் கிளை சபைகள், தமிழ்நாடு ஆந்திரப் பிரதேசம் தேவாலயங்கள்',
      breadcrumbName: 'அங்கத்துவம் & கிளைகள்',
    },
  },
  testimonies: {
    en: {
      title: 'Faith Testimonies & Praise Reports | Hebron Castle Church, Chennai',
      description:
        'Read faith testimonies and praise reports of God’s faithfulness shared by believers in the Hebron Castle Church and Hebron Ministries family.',
      keywords:
        'Christian Testimonies, Praise Reports, Hebron Castle Church Testimonies, Faith Stories Chennai',
      breadcrumbName: 'Testimonies',
    },
    ta: {
      title: 'விசுவாச சாட்சிகள் & துதி அறிக்கைகள் | எபிரோன் கோட்டை திருச்சபை',
      description:
        'எபிரோன் கோட்டை திருச்சபை விசுவாசிகளின் வாழ்க்கையில் தேவன் செய்த அற்புதங்களையும் விசுவாச சாட்சிகளையும் வாசியுங்கள்.',
      keywords:
        'கிறிஸ்தவ சாட்சிகள், விசுவாச சாட்சி, எபிரோன் கோட்டை திருச்சபை',
      breadcrumbName: 'சாட்சிகள்',
    },
  },
  'prayer-request': {
    en: {
      title: 'Submit a Confidential Prayer Request | Hebron Ministries, Chennai',
      description:
        'Share your prayer need confidentially with Hebron Castle Church and Hebron Prayer Warriors in English or Tamil. All submitted details remain private.',
      keywords:
        'Prayer Request Chennai, Church Prayer Services, Hebron Prayer Warriors, Confidential Christian Prayer Request, Tamil Prayer Support',
      breadcrumbName: 'Prayer Request',
    },
    ta: {
      title: 'ஜெப விண்ணப்பம் சமர்ப்பிக்க | எபிரோன் ஊழியங்கள், சென்னை',
      description:
        'உங்கள் ஜெபத் தேவைகளை எபிரோன் கோட்டை திருச்சபை மற்றும் ஜெப வீரர்களிடம் நம்பிக்கையுடன் பகிருங்கள். அனைத்து விவரங்களும் ரகசியமாகப் பாதுகாக்கப்படும்.',
      keywords:
        'ஜெப விண்ணப்பம், எபிரோன் ஜெப வீரர்கள், சென்னை திருச்சபை ஜெப உதவி',
      breadcrumbName: 'ஜெப விண்ணப்பம்',
    },
  },
  offering: {
    en: {
      title: 'Offerings, Tithes & Ministry Support | Hebron Castle Church',
      description:
        'Support the worship, literature, and outreach ministries of Hebron Castle Church and Hebron Ministries in Chennai.',
      keywords:
        'Hebron Castle Church Offering, Tithes and Offerings Chennai, Support Hebron Ministries',
      breadcrumbName: 'Offerings & Giving',
    },
    ta: {
      title: 'காணிக்கை & தசமபாகம் | எபிரோன் கோட்டை திருச்சபை',
      description:
        'எபிரோன் கோட்டை திருச்சபை மற்றும் எபிரோன் ஊழியங்களின் நற்செய்தி பணிகளில் காணிக்கை மற்றும் தசமபாகம் மூலம் பங்கெடுக்கவும்.',
      keywords:
        'திருச்சபை காணிக்கை, தசமபாகம், எபிரோன் ஊழியங்கள்',
      breadcrumbName: 'காணிக்கை',
    },
  },
  contact: {
    en: {
      title: 'Contact & Location in Nungambakkam, Chennai | Hebron Ministries',
      description:
        'Visit Hebron Ministries and Hebron Castle Church at Peter Mansion, No. 17, Pushpa Nagar Main Road, Nungambakkam, Chennai – 600034, or call +91 99620 00469.',
      keywords:
        'Hebron Ministries Chennai Address, Hebron Castle Church Nungambakkam, Pushpa Nagar Church Chennai, +91 99620 00469',
      breadcrumbName: 'Contact & Location',
    },
    ta: {
      title: 'தொடர்பு & முகவரி – நுங்கம்பாக்கம், சென்னை | எபிரோன் ஊழியங்கள்',
      description:
        'பீட்டர் மேன்ஷன், எண் 17, புஷ்பா நகர் மெயின் ரோடு, நுங்கம்பாக்கம், சென்னை – 600034 முகவரியில் உள்ள எபிரோன் ஊழியங்களைத் தொடர்பு கொள்ள: +91 99620 00469.',
      keywords:
        'எபிரோன் ஊழியங்கள் முகவரி, நுங்கம்பாக்கம் தேவாலயம், புஷ்பா நகர் சென்னை',
      breadcrumbName: 'தொடர்பு',
    },
  },
  admin: {
    en: {
      title: 'Admin Portal | Hebron Ministries',
      description: 'Authorized church media and submissions management portal for Hebron Ministries.',
      keywords: '',
      breadcrumbName: 'Admin Portal',
    },
    ta: {
      title: 'நிர்வாகப் பக்கம் | எபிரோன் ஊழியங்கள்',
      description: 'எபிரோன் ஊழியங்கள் அங்கீகரிக்கப்பட்ட நிர்வாகப் பக்கம்.',
      keywords: '',
      breadcrumbName: 'நிர்வாகப் பக்கம்',
    },
  },
};

export function getPageSeoMetadata(
  page: PageId,
  lang: SiteLanguage
): PageSeoMetadata {
  const entry = SEO_BY_PAGE[page][lang];
  const isAdmin = page === 'admin';
  const canonicalPath = PAGE_PATHS[page];

  return {
    ...entry,
    canonicalPath,
    robots: isAdmin
      ? 'noindex, nofollow, noarchive'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    isIndexable: !isAdmin,
  };
}

export function buildStructuredDataJsonLd(
  page: PageId,
  lang: SiteLanguage,
  events: ManagedEventItem[],
  siteSettings: SiteSettings
): Record<string, unknown> | null {
  if (page === 'admin') {
    return null;
  }

  const meta = getPageSeoMetadata(page, lang);
  const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath}`;
  const churchId = `${SITE_ORIGIN}/#church`;
  const websiteId = `${SITE_ORIGIN}/#website`;
  const webpageId = `${canonicalUrl}#webpage`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;

  const churchName = siteSettings.churchName?.trim() || CHURCH_INFO.shortName;
  const phoneDisplay = siteSettings.phoneDisplay?.trim() || CHURCH_INFO.address.phoneDisplay;
  const telephone = phoneDisplay.replace(/[^+\d-]/g, '') || '+91-99620-00469';

  const churchNode: Record<string, unknown> = {
    '@type': ['Church', 'Organization'],
    '@id': churchId,
    name: churchName,
    alternateName: 'Hebron Castle Church',
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: CHURCH_LOGO_URL,
    },
    image: OG_IMAGE_URL,
    description:
      'A place of faith, worship, prayer and spiritual fellowship in Nungambakkam, Chennai, founded under Bishop Rev. Dr. K. B. Edison.',
    disambiguatingDescription:
      'Hebron Ministries (Hebron Castle Church) is a Christian church and ministry headquartered in Nungambakkam, Chennai, Tamil Nadu, India, led by Founder & Senior Pastor Bishop Rev. Dr. K. B. Edison, serving branch churches across Tamil Nadu and Andhra Pradesh.',
    areaServed: [
      { '@type': 'City', name: 'Chennai' },
      { '@type': 'State', name: 'Tamil Nadu' },
      { '@type': 'State', name: 'Andhra Pradesh' },
      { '@type': 'Country', name: 'India' },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone,
      contactType: 'church office',
      areaServed: 'IN',
      availableLanguage: ['en', 'ta'],
    },
    telephone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Peter Mansion, No. 17, Pushpa Nagar Main Road, Nungambakkam',
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      postalCode: '600034',
      addressCountry: 'IN',
    },
    founder: {
      '@type': 'Person',
      name: siteSettings.pastorName?.trim() || PASTOR_INFO.name,
      jobTitle: siteSettings.pastorDesignation?.trim() || PASTOR_INFO.designation,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'https://schema.org/Sunday',
        opens: '06:00',
        closes: '12:00',
      },
    ],
    sameAs: [
      'https://www.youtube.com/@HebronCastleChurch',
      'https://www.youtube.com/@songsofhebron',
      'https://www.youtube.com/@richieedison07',
      'https://www.facebook.com/HebronCastleChurch/',
      'https://www.instagram.com/hebroncastlechurch/?hl=en',
      'https://x.com/hebroncastle?lang=en',
      'https://open.spotify.com/album/3aBKdX4j4mWqi5CG9Em2qL?si=IIZ_V7LXTBGUpDe52o1tAA',
      'https://music.apple.com/us/artist/k-b-edison/1840116867',
    ],
  };

  const websiteNode: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${SITE_ORIGIN}/`,
    name: 'Hebron Ministries',
    alternateName: 'Hebron Castle Church, Chennai',
    publisher: { '@id': churchId },
    inLanguage: ['en', 'ta'],
  };

  const webpageNode: Record<string, unknown> = {
    '@type': page === 'about' ? 'AboutPage' : page === 'contact' ? 'ContactPage' : 'WebPage',
    '@id': webpageId,
    url: canonicalUrl,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': websiteId },
    about: { '@id': churchId },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: OG_IMAGE_URL,
    },
    inLanguage: lang === 'ta' ? 'ta' : 'en',
    ...(page !== 'home' ? { breadcrumb: { '@id': breadcrumbId } } : {}),
  };

  const graph: Array<Record<string, unknown>> = [
    churchNode,
    websiteNode,
    webpageNode,
  ];

  if (page !== 'home') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: lang === 'ta' ? 'முகப்பு' : 'Home',
          item: `${SITE_ORIGIN}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.breadcrumbName,
          item: canonicalUrl,
        },
      ],
    });
  }

  if (page === 'home' && events.length > 0) {
    for (const ev of events) {
      if (!ev.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(ev.date.trim())) {
        continue;
      }
      graph.push({
        '@type': 'Event',
        name: ev.title,
        startDate: ev.date.trim(),
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: {
          '@type': 'Place',
          name: ev.location?.trim() || 'Hebron Castle Church Sanctuary',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Peter Mansion, No. 17, Pushpa Nagar Main Road, Nungambakkam',
            addressLocality: 'Chennai',
            addressRegion: 'Tamil Nadu',
            postalCode: '600034',
            addressCountry: 'IN',
          },
        },
        ...(ev.description?.trim() ? { description: ev.description.trim() } : {}),
        organizer: { '@id': churchId },
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
