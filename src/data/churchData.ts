export interface SermonItem {
  id: string;
  youtubeId: string;
  url: string;
  label: string;
  labelTa: string;
  titlePlaceholder: string;
  titlePlaceholderTa: string;
  speakerPlaceholder: string;
  speakerPlaceholderTa: string;
  datePlaceholder: string;
  datePlaceholderTa: string;
}

export interface SongItem {
  id: string;
  title: string;
  titleTa: string;
  youtubeId: string;
  url: string;
}

export interface BookItem {
  id: string;
  title: string;
  titleTa: string;
  amazonUrl: string;
  image: string;
  imageAlt: string;
  coverPlaceholderNote: string;
  coverPlaceholderNoteTa: string;
}

export type MinistryCategory =
  | 'All'
  | 'Worship & Word'
  | 'Prayer Fellowships'
  | 'Generations & Youth'
  | 'Outreach & Literature';

export interface MinistryItem {
  id: string;
  name: string;
  nameTa: string;
  category: Exclude<MinistryCategory, 'All'>;
  iconKey:
  | 'radio'
  | 'book-open'
  | 'scroll'
  | 'flame'
  | 'home'
  | 'sparkles'
  | 'hand-heart'
  | 'shield'
  | 'crown'
  | 'users'
  | 'sun'
  | 'heart-pulse'
  | 'helping-hand'
  | 'library';
  associationNote?: string;
  associationNoteTa?: string;
  image?: string;
  imageAlt?: string;
  isPosterGraphic?: boolean;
  descriptionPlaceholder: string;
  descriptionPlaceholderTa: string;
  schedulePlaceholder?: string;
  schedulePlaceholderTa?: string;
  timings?: string[];
  timingsTa?: string[];
  instagramUrl?: string;
  instagramHandle?: string;
  youtubePlaylistUrl?: string;
  isHistoricalPoster?: boolean;
}

export interface SocialChannel {
  id: string;
  name: string;
  nameTa: string;
  platform: 'YouTube' | 'Facebook' | 'Instagram' | 'X' | 'Spotify' | 'Apple Music';
  url: string;
  handleLabel: string;
}

export interface SundayServiceItem {
  id: string;
  serviceLabel: string;
  serviceLabelTa: string;
  languages: string;
  languagesTa: string;
  timingPlaceholder: string;
  timingPlaceholderTa: string;
  note: string;
  noteTa: string;
}

export interface BranchChurchItem {
  id: string;
  name: string;
  nameTa: string;
  address: string;
  addressTa: string;
  city: string;
  cityTa: string;
  image?: string;
  imageAlt?: string;
  phone?: string;
  serviceTimingPlaceholder?: string;
  serviceTimingPlaceholderTa?: string;
}

export interface TestimonyItem {
  id: string;
  authorName: string;
  location: string;
  quote: string;
}

export const CHURCH_LOGO = {
  src: '/assets/aistudio/1599115761397_hcc_logo__2__cbfb01c2.png',
  alt: 'Official crest of Hebron Castle Church featuring the white dove, globe, HC monogram, and gold ribbon',
};

export const CHURCH_INFO = {
  name: 'HEBRON MINISTRIES',
  nameTa: 'எபிரோன் ஊழியங்கள்',
  shortName: 'Hebron Ministries',
  shortNameTa: 'எபிரோன் ஊழியங்கள்',
  motto: 'Came to Hebron with a loyal heart',
  mottoTa: 'உத்தம இருதயத்தோடு எபிரோனுக்கு வந்தார்கள்',
  mottoReference: '1 Chronicles 12:38',
  mottoReferenceTa: '1 நாளாகமம் 12:38',
  heroSupportingCopy:
    'A place of faith, worship, prayer and spiritual fellowship. Join us as we grow together in Christ and serve the Living Lord.',
  heroSupportingCopyTa:
    'விசுவாசம், ஆராதனை, ஜெபம் மற்றும் ஆவிக்குரிய ஐக்கியத்தின் இடம். கிறிஸ்துவுக்குள் வளர்ந்து ஜீவனுள்ள தேவனை சேவிக்க எங்களுடன் இணையுங்கள்.',
  address: {
    name: 'Hebron Ministries',
    nameTa: 'எபிரோன் ஊழியங்கள்',
    lines: [
      'No:53, Near Loyala College Church Main Road,',
      '2nd St, Pushpa Nagar,',
      'Nungambakkam,',
      'Chennai, Tamil Nadu 600034',
    ],
    linesTa: [
      'எண்: 53, லயோலா கல்லூரி சர்ச் மெயின் ரோடு அருகில்,',
      '2வது தெரு, புஷ்பா நகர்,',
      'நுங்கம்பாக்கம்,',
      'சென்னை, தமிழ்நாடு 600034',
    ],
    fullSingleLine:
      'No:53, Near Loyala College Church Main Road, 2nd St, Pushpa Nagar, Nungambakkam, Chennai, Tamil Nadu 600034',
    phoneDisplay: '+91 99620 00469',
    phoneHref: 'tel:+919962000469',
    emailPlaceholder: 'Phone enquiries open (+91 99620 00469) · Official email coming soon',
    emailPlaceholderTa: 'தொலைபேசி தொடர்புக்கு (+91 99620 00469) · மின்னஞ்சல் விரைவில்',
    mapsQueryUrl:
      'https://www.google.com/maps/search/?api=1&query=No%3A53%2C+Near+Loyala+College+Church+Main+Road%2C+2nd+St%2C+Pushpa+Nagar%2C+Nungambakkam%2C+Chennai%2C+Tamil+Nadu+600034',
  },
};

export const PASTOR_INFO = {
  name: 'Bishop Rev. Dr. K. B. Edison',
  nameTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
  designation: 'Founder & Senior Pastor',
  designationTa: 'நிறுவனர் மற்றும் தலைமை போதகர்',
  organization: 'Hebron Ministries',
  organizationTa: 'எபிரோன் ஊழியங்கள்',
  portraitSrc: '/assets/aistudio/Pastor_edison_f9d32694.jpg',
  portraitAlt: 'Official portrait of Bishop Rev. Dr. K. B. Edison, Founder and Senior Pastor',
  bio: 'Rev. Dr. K. B. Edison is a Founder & senior pastor, and religious leader based in Chennai, Tamil Nadu, associated with Hebron Castle Church and The Synod of Pentecostal Churches (SPC).',
  bioTa: 'ரெவ். டாக்டர் கே. பி. எடிசன் அவர்கள் தமிழ்நாடு, சென்னையைத் தலைமையிடமாகக் கொண்டு செயல்படும் எபிரோன் கோட்டை திருச்சபையின் நிறுவனர் மற்றும் தலைமைப் போதகராகவும், பெந்தெகொஸ்தே திருச்சபைகளின் மாமன்றத்துடன் (SPC) இணைந்து ஊழியம் செய்பவராகவும் திகழ்கிறார்.',
};

export const HEBRON_MINISTRIES_INFO = {
  title: 'Hebron Ministries',
  titleTa: 'எபிரோன் ஊழியங்கள்',
  paragraphs: [
    'Hebron Ministries is a powerful outreach ministry with a divine vision of planting churches and winning souls for the Lord.',
    'This was envisioned and founded by the man of God, Rev. K. B. Edison. His life exemplifies the spirit of sacrifice for the sake of Christ. His humble nature and zeal for God has encouraged many people across the social strata to dedicate themselves in serving the Living Lord.',
  ],
  paragraphsTa: [
    'எபிரோன் ஊழியங்கள் என்பது திருச்சபைகளை நிறுவுவதும், ஆண்டவருக்கென்று ஆத்துமாக்களை ஆதாயப்படுத்துவதும் ஆகிய தெய்வீக தரிசனத்துடன் செயல்படும் வல்லமையுள்ள ஊழியமாகும்.',
    'இது தேவ மனிதர் ரெவ். கே. பி. எடிசன் அவர்களால் தரிசனத்தோடு நிறுவப்பட்டது. கிறிஸ்துவுக்காகத் தியாகம் செய்யும் மனநிலைக்கு அவரது வாழ்க்கை முன்மாதிரியாகத் திகழ்கிறது. அவரது தாழ்மையும் தேவ பக்தியும் அனைத்துத் தரப்பு மக்களையும் ஜீவனுள்ள தேவனைச் சேவிக்கத் தங்களை அர்ப்பணிக்க ஊக்கப்படுத்தியுள்ளது.',
  ],
  address: {
    name: 'Hebron Ministries Office',
    nameTa: 'எபிரோன் ஊழியங்கள் அலுவலகம்',
    lines: [
      'Peter Mansion,',
      'No. 17, Pushpa Nagar Main Road,',
      'Nungambakkam,',
      'Chennai – 600034,',
      'Tamil Nadu.',
    ],
    linesTa: [
      'பீட்டர் மேன்ஷன்,',
      'எண் 17, புஷ்பா நகர் மெயின் ரோடு,',
      'நுங்கம்பாக்கம்,',
      'சென்னை – 600034,',
      'தமிழ்நாடு.',
    ],
    phoneDisplay: '+91 99620 00469',
    phoneHref: 'tel:+919962000469',
  },
};

export const SUNDAY_SERVICES: SundayServiceItem[] = [
  {
    id: 'service-1',
    serviceLabel: 'Service 1',
    serviceLabelTa: 'ஆராதனை 1',
    languages: 'Tamil & Telugu',
    languagesTa: 'தமிழ் & தெலுங்கு',
    timingPlaceholder: '6:00 AM – 8:00 AM',
    timingPlaceholderTa: 'காலை 6:00 – 8:00 மணி',
    note: 'Early morning bilingual Tamil & Telugu Sunday worship gathering.',
    noteTa: 'காலை தமிழ் மற்றும் தெலுங்கு இருமொழி ஞாயிறு ஆராதனை கூடுகை.',
  },
  {
    id: 'service-2',
    serviceLabel: 'Service 2',
    serviceLabelTa: 'ஆராதனை 2',
    languages: 'Tamil',
    languagesTa: 'தமிழ்',
    timingPlaceholder: '8:00 AM – 10:00 AM',
    timingPlaceholderTa: 'காலை 8:00 – 10:00 மணி',
    note: 'Main Tamil congregation Sunday worship service and Word ministry.',
    noteTa: 'பிரதான தமிழ் சபை ஞாயிறு ஆராதனை மற்றும் திருவசன வழிபாடு.',
  },
  {
    id: 'service-3',
    serviceLabel: 'Service 3',
    serviceLabelTa: 'ஆராதனை 3',
    languages: 'Tamil & English',
    languagesTa: 'தமிழ் & ஆங்கிலம்',
    timingPlaceholder: '10:00 AM – 12:00 PM',
    timingPlaceholderTa: 'காலை 10:00 – மதியம் 12:00 மணி',
    note: 'Morning bilingual Tamil & English Sunday worship service.',
    noteTa: 'தமிழ் மற்றும் ஆங்கிலம் இருமொழி ஞாயிறு ஆராதனை வழிபாடு.',
  },
  {
    id: 'service-4',
    serviceLabel: 'Service 4 — Special Miracle and Healing Service',
    serviceLabelTa: 'ஆராதனை 4 — சிறப்பு அற்புதம் மற்றும் குணமாக்கும் ஆராதனை',
    languages: 'All Congregations',
    languagesTa: 'அனைத்து சபையாரும்',
    timingPlaceholder: '6:00 PM – 8:00 PM',
    timingPlaceholderTa: 'மாலை 6:00 – 8:00 மணி',
    note: 'Sunday evening Special Miracle and Healing Service — prayer for healing, deliverance, and restoration.',
    noteTa: 'ஞாயிறு மாலை சிறப்பு அற்புதம் மற்றும் குணமாக்கும் ஆராதனை — சுகம், விடுதலை மற்றும் ஆசீர்வாதத்திற்கான சிறப்பு ஜெபக் கூடுகை.',
  },
];

export const SERMONS_CHANNEL_PLAYLIST_ID = 'UUn782Y4QPdFFw6G8LBMQfOg';
export const SONGS_CHANNEL_PLAYLIST_ID = 'UUUk2JEj3Ga9MSqoZ8xSm8oA';

export const SERMONS: SermonItem[] = [
  {
    id: 'sermon-1',
    youtubeId: '8hiWd3vLDac',
    url: 'https://www.youtube.com/watch?v=8hiWd3vLDac',
    label: 'Sermon Message 01',
    labelTa: 'தேவ செய்தி 01',
    titlePlaceholder: 'Promise Word Sermon — Isaiah 65:18',
    titlePlaceholderTa: 'வாக்குத்தத்த தேவ செய்தி — ஏசாயா 65:18',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Hebron Castle Church',
    datePlaceholderTa: 'எபிரோன் கோட்டை திருச்சபை',
  },
  {
    id: 'sermon-2',
    youtubeId: 'V85EThqGJLE',
    url: 'https://youtu.be/V85EThqGJLE?si=IH70ydXkjZ-udGfK',
    label: 'Sermon Message 02',
    labelTa: 'தேவ செய்தி 02',
    titlePlaceholder: 'April Promise Word — Sanctuary Message',
    titlePlaceholderTa: 'வாக்குத்தத்த ஆராதனை — தேவ செய்தி',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Hebron Castle Church',
    datePlaceholderTa: 'எபிரோன் கோட்டை திருச்சபை',
  },
  {
    id: 'sermon-3',
    youtubeId: 'Piv9rnuOAis',
    url: 'https://youtu.be/Piv9rnuOAis?si=IIUzDbT1r5v3IRDL',
    label: 'Sermon Message 03',
    labelTa: 'தேவ செய்தி 03',
    titlePlaceholder: 'The Tribulation (Part 2) — Sunday Service',
    titlePlaceholderTa: 'உபத்திரவ காலம் (பகுதி 2) — ஞாயிறு செய்தி',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Sunday Service Archive',
    datePlaceholderTa: 'ஞாயிறு ஆராதனை தொகுப்பு',
  },
  {
    id: 'sermon-4',
    youtubeId: 'TXGIqND6mio',
    url: 'https://www.youtube.com/watch?v=TXGIqND6mio',
    label: 'Sermon Message 04',
    labelTa: 'தேவ செய்தி 04',
    titlePlaceholder: 'Sunday Worship — Isaiah 65:20',
    titlePlaceholderTa: 'ஞாயிறு தேவ செய்தி — ஏசாயா 65:20',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Sunday Worship Archive',
    datePlaceholderTa: 'ஞாயிறு ஆராதனை தொகுப்பு',
  },
  {
    id: 'sermon-5',
    youtubeId: 'UQJiP-9cUiw',
    url: 'https://www.youtube.com/watch?v=UQJiP-9cUiw',
    label: 'Sermon Message 05',
    labelTa: 'தேவ செய்தி 05',
    titlePlaceholder: 'Human Kingdom: Nimrod — Genesis 11:5',
    titlePlaceholderTa: 'மனித ராஜ்யம்: நிம்ரோத் — ஆதியாகமம் 11:5',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Sunday Service Archive',
    datePlaceholderTa: 'ஞாயிறு ஆராதனை தொகுப்பு',
  },
  {
    id: 'sermon-6',
    youtubeId: 'OvPtObqWeBg',
    url: 'https://www.youtube.com/watch?v=OvPtObqWeBg',
    label: 'Sermon Message 06',
    labelTa: 'தேவ செய்தி 06',
    titlePlaceholder: 'Sunday Worship — Genesis 10:6',
    titlePlaceholderTa: 'ஞாயிறு தேவ செய்தி — ஆதியாகமம் 10:6',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Sunday Worship Archive',
    datePlaceholderTa: 'ஞாயிறு ஆராதனை தொகுப்பு',
  },
  {
    id: 'sermon-7',
    youtubeId: 'U9eSLCoQ03k',
    url: 'https://www.youtube.com/watch?v=U9eSLCoQ03k',
    label: 'Sermon Message 07',
    labelTa: 'தேவ செய்தி 07',
    titlePlaceholder: 'The Zeal of God — Anointed Evening Service',
    titlePlaceholderTa: 'தேவ வைராக்கியம் — மாலை ஆராதனை',
    speakerPlaceholder: 'Pastor Richie Edison',
    speakerPlaceholderTa: 'போதகர் ரிச்சி எடிசன்',
    datePlaceholder: 'Evening Worship Broadcast',
    datePlaceholderTa: 'மாலை ஆராதனை ஒளிபரப்பு',
  },
  {
    id: 'sermon-8',
    youtubeId: 'M1qXZVPn-7k',
    url: 'https://www.youtube.com/watch?v=M1qXZVPn-7k',
    label: 'Sermon Message 08',
    labelTa: 'தேவ செய்தி 08',
    titlePlaceholder: 'Human Kingdom: Nimrod — Genesis 10:6',
    titlePlaceholderTa: 'மனித ராஜ்யம்: நிம்ரோத் — ஆதியாகமம் 10:6',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Sunday Service Archive',
    datePlaceholderTa: 'ஞாயிறு ஆராதனை தொகுப்பு',
  },
  {
    id: 'sermon-9',
    youtubeId: 'ODRL74VJ1QM',
    url: 'https://www.youtube.com/watch?v=ODRL74VJ1QM',
    label: 'Sermon Message 09',
    labelTa: 'தேவ செய்தி 09',
    titlePlaceholder: 'Sunday Worship — Genesis 10:6–8',
    titlePlaceholderTa: 'ஞாயிறு தேவ செய்தி — ஆதியாகமம் 10:6–8',
    speakerPlaceholder: 'Bishop Rev. Dr. K. B. Edison',
    speakerPlaceholderTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்',
    datePlaceholder: 'Sunday Worship Archive',
    datePlaceholderTa: 'ஞாயிறு ஆராதனை தொகுப்பு',
  },
];

export const SONGS: SongItem[] = [
  {
    id: 'song-1',
    title: 'Megasthambame',
    titleTa: 'மேகஸ்தம்பமே',
    youtubeId: 'xpxmxQxYlf8',
    url: 'https://youtu.be/xpxmxQxYlf8?si=_J_6FM_c0MagFB7A',
  },
  {
    id: 'song-2',
    title: 'Aayutha thari',
    titleTa: 'ஆயுததாரி',
    youtubeId: 'Qpj4HPpNBTg',
    url: 'https://youtu.be/Qpj4HPpNBTg?si=tNeqs6DOCbXjpkCN',
  },
  {
    id: 'song-3',
    title: 'Abraham visuvassam',
    titleTa: 'ஆபிரகாம் விசுவாசம்',
    youtubeId: 'e14SimwRGV4',
    url: 'https://youtu.be/e14SimwRGV4?si=7aTB_KRF4Pj8jNc',
  },
  {
    id: 'song-4',
    title: 'Ummodu inainthida',
    titleTa: 'உம்மோடு இணைந்திட',
    youtubeId: 'O5PRrqTqqVk',
    url: 'https://youtu.be/O5PRrqTqqVk?si=a3ZWyXCPQ7ykqtPG',
  },
  {
    id: 'song-5',
    title: 'Devathidevanae',
    titleTa: 'தேவாதி தேவனே',
    youtubeId: 'F00zQGHBmxc',
    url: 'https://www.youtube.com/watch?v=F00zQGHBmxc',
  },
  {
    id: 'song-6',
    title: 'Megangalmethilae',
    titleTa: 'மேகங்கள் மீதிலே',
    youtubeId: 'NOAUKwvlUJM',
    url: 'https://www.youtube.com/watch?v=NOAUKwvlUJM',
  },
  {
    id: 'song-7',
    title: 'Needhiyinsooriyan',
    titleTa: 'நீதியின் சூரியன்',
    youtubeId: 'E52BfbyRQFQ',
    url: 'https://www.youtube.com/watch?v=E52BfbyRQFQ',
  },
  {
    id: 'song-8',
    title: 'Nesamalarae',
    titleTa: 'நேசமலரே',
    youtubeId: 'PscuPPmKnZw',
    url: 'https://www.youtube.com/watch?v=PscuPPmKnZw',
  },
  {
    id: 'song-9',
    title: 'Parisutha aaviyae',
    titleTa: 'பரிசுத்த ஆவியே',
    youtubeId: 'gyBLbPipe8A',
    url: 'https://www.youtube.com/watch?v=gyBLbPipe8A',
  },
  {
    id: 'song-10',
    title: 'Vaanpuraavae',
    titleTa: 'வான்புறாவே',
    youtubeId: 'i9jgNay7Jp4',
    url: 'https://www.youtube.com/watch?v=i9jgNay7Jp4',
  },
  {
    id: 'song-11',
    title: 'Aayuthathari — Acoustic Edition',
    titleTa: 'ஆயுததாரி — சிறப்புப் பதிப்பு',
    youtubeId: 'yMcW3_UeihM',
    url: 'https://www.youtube.com/watch?v=yMcW3_UeihM',
  },
  {
    id: 'song-12',
    title: 'Elunthunada Mephiboseth',
    titleTa: 'எழுந்து நட மேபிபோசேத்',
    youtubeId: 'I4Z-VA-RGlQ',
    url: 'https://www.youtube.com/watch?v=I4Z-VA-RGlQ',
  },
];

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'yt-sermons',
    name: 'Hebron Sermon YouTube',
    nameTa: 'எபிரோன் தேவ செய்திகள் YouTube',
    platform: 'YouTube',
    url: 'http://www.youtube.com/@HebronCastleChurch',
    handleLabel: '@HebronCastleChurch',
  },
  {
    id: 'yt-songs',
    name: 'Hebron Songs YouTube',
    nameTa: 'எபிரோன் பாடல்கள் YouTube',
    platform: 'YouTube',
    url: 'https://www.youtube.com/@songsofhebron',
    handleLabel: '@songsofhebron',
  },
  {
    id: 'yt-richie',
    name: 'Pastor Richie YouTube',
    nameTa: 'போதகர் ரிச்சி YouTube',
    platform: 'YouTube',
    url: 'https://www.youtube.com/@richieedison07',
    handleLabel: '@richieedison07',
  },
  {
    id: 'fb',
    name: 'Facebook',
    nameTa: 'முகநூல் (Facebook)',
    platform: 'Facebook',
    url: 'https://www.facebook.com/HebronCastleChurch/',
    handleLabel: '/HebronCastleChurch',
  },
  {
    id: 'ig',
    name: 'Instagram',
    nameTa: 'இன்ஸ்டாகிராம் (Instagram)',
    platform: 'Instagram',
    url: 'https://www.instagram.com/hebroncastlechurch/?hl=en',
    handleLabel: '@hebroncastlechurch',
  },
  {
    id: 'x',
    name: 'Twitter / X',
    nameTa: 'எக்ஸ் (Twitter / X)',
    platform: 'X',
    url: 'https://x.com/hebroncastle?lang=en',
    handleLabel: '@hebroncastle',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    nameTa: 'ஸ்பாட்டிஃபை (Spotify)',
    platform: 'Spotify',
    url: 'https://open.spotify.com/album/3aBKdX4j4mWqi5CG9Em2qL?si=IIZ_V7LXTBGUpDe52o1tAA',
    handleLabel: 'Official Worship Album',
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    nameTa: 'ஆப்பிள் மியூசிக் (Apple Music)',
    platform: 'Apple Music',
    url: 'https://music.apple.com/us/artist/k-b-edison/1840116867',
    handleLabel: 'K. B. Edison',
  },
];

export const BOOKS: BookItem[] = [
  {
    id: 'book-1',
    title: 'Power of Tears',
    titleTa: 'கண்ணீரின் வல்லமை (Power of Tears)',
    amazonUrl: 'https://amzn.in/d/0gP2el2S',
    image: '/assets/aistudio/book_power_of_tears_cover.jpg',
    imageAlt: 'Book cover for Power of Tears by Rev. K. B. Edison',
    coverPlaceholderNote: 'Hebron Literature · Available on Amazon India',
    coverPlaceholderNoteTa: 'எபிரோன் இலக்கியம் · அமேசான் இந்தியாவில் கிடைக்கும்',
  },
  {
    id: 'book-2',
    title: 'Oppatra namangal',
    titleTa: 'ஒப்பற்ற நாமங்கள் (Oppatra namangal)',
    amazonUrl: 'https://amzn.in/d/04TpC9rw',
    image: '/assets/aistudio/book_oppatra_namangal_cover.jpg',
    imageAlt: 'Book cover for Devanin Oppatra Naamangal by Pastor K. B. Edison',
    coverPlaceholderNote: 'Hebron Literature · Available on Amazon India',
    coverPlaceholderNoteTa: 'எபிரோன் இலக்கியம் · அமேசான் இந்தியாவில் கிடைக்கும்',
  },
];

export const SANCTUARY_VISUALS = {
  choir: {
    src: '/assets/aistudio/IMG-20220423-WA0021_91be0a0d.jpg',
    alt: 'Hebron Castle Church worship choir and congregation singing together in the main sanctuary',
  },
  pulpit: {
    src: '/assets/aistudio/IMG-20220423-WA0011_338080d1.jpg',
    alt: 'Bishop Rev. Dr. K. B. Edison ministering from the pulpit to the gathered congregation',
  },
  prayerAltar: {
    src: '/src/assets/images/altar_prayer_candles_1796274594405.jpg',
    alt: 'Serene sanctuary prayer altar with warm candles and open Scripture',
  },
  youthHall: {
    src: '/assets/aistudio/sunday_class_1_45ea7e64.JPG',
    alt: 'Children and youth gathered during Hebron Kingdom Kids fellowship in Chennai',
  },
  literatureArchive: {
    src: '/src/assets/images/literature_outreach_archive_1796274595709.jpg',
    alt: 'Classic church study and literature center reading table with bound volumes',
  },
};

export const MINISTRY_CATEGORIES: MinistryCategory[] = [
  'All',
  'Worship & Word',
  'Prayer Fellowships',
  'Generations & Youth',
  'Outreach & Literature',
];

export const CATEGORY_LABELS_TA: Record<MinistryCategory, string> = {
  All: 'அனைத்து ஊழியங்கள்',
  'Worship & Word': 'ஆராதனை & திருவசனம்',
  'Prayer Fellowships': 'ஜெப ஐக்கியங்கள்',
  'Generations & Youth': 'வாலிபர் & சிறுவர்',
  'Outreach & Literature': 'நற்செய்தி & இலக்கியம்',
};

export const CATEGORY_VISUALS: Record<
  Exclude<MinistryCategory, 'All'>,
  { image: string; alt: string; subtitle: string; subtitleTa: string }
> = {
  'Worship & Word': {
    image: '/assets/aistudio/IMG-20220423-WA0011_338080d1.jpg',
    alt: 'Main sanctuary worship and exposition of Scripture at Hebron Castle Church',
    subtitle: 'Sunday Service Live, Promise Word Service & Bible Study',
    subtitleTa: 'ஞாயிறு ஆராதனை நேரலை, வாக்குத்தத்த ஆராதனை & வேத பாடம்',
  },
  'Prayer Fellowships': {
    image: '/assets/aistudio/IMG-20220423-WA0024_69dcc64a.jpg',
    alt: 'Congregation united in earnest prayer inside Hebron Castle Church',
    subtitle: 'Fasting, Family, Breakthru & Miracle Prayer',
    subtitleTa: 'உபவாசம், குடும்ப ஜெபம், திறப்பின் வாசல் & அற்புத ஜெபம்',
  },
  'Generations & Youth': {
    image: '/assets/aistudio/Sunday_class__1__5c58864b.JPG',
    alt: 'Hebron Kingdom Kids VBS and youth generation fellowship in Chennai',
    subtitle: "Gideon Army, Deborah Army, Women's Fellowship & Kingdom Kids",
    subtitleTa: 'கிதியோன் சேனை, தெபோரா சேனை, பெண்கள் ஐக்கியம் & கிங்டம் கிட்ஸ்',
  },
  'Outreach & Literature': {
    image: '/assets/aistudio/care_ministry_6385afa5.jpeg',
    alt: 'Hebron Care Ministry serving community members with essential provisions',
    subtitle: 'Hospital Ministry, Care Ministry & Literature Center',
    subtitleTa: 'மருத்துவமனை ஊழியம், அக்கறை ஊழியம் & இலக்கிய மையம்',
  },
};

export const MINISTRIES: MinistryItem[] = [
  {
    id: 'promise-word-service',
    name: 'Promise Word Service',
    nameTa: 'வாக்குத்தத்த ஆராதனை',
    category: 'Worship & Word',
    iconKey: 'scroll',
    image: '/assets/aistudio/Promise_word_image_34d4aff2.png',
    imageAlt: 'Promise Word Service visual featuring Bishop Rev. Dr. K. B. Edison',
    isPosterGraphic: true,
    descriptionPlaceholder:
      'Held on the first day of every month, sharing God’s scriptural Promise Word, consecration, and blessing prayers for families.',
    descriptionPlaceholderTa:
      'ஒவ்வொரு மாதத்தின் முதல் நாளிலும் தேவனுடைய வாக்குத்தத்த வசனங்களையும் ஆசீர்வாத ஜெபங்களையும் பகிரும் சிறப்பு ஆராதனை.',
    timings: [
      '1st of Every Month · Morning: 6:00 AM – 7:30 AM',
      '1st of Every Month · Evening: 6:00 PM – 8:00 PM',
    ],
    timingsTa: [
      'மாதத்தின் முதல் நாள் · காலை: 6:00 – 7:30 மணி',
      'மாதத்தின் முதல் நாள் · மாலை: 6:00 – 8:00 மணி',
    ],
    schedulePlaceholder: '1st of Every Month · Morning 6:00 AM – 7:30 AM · Evening 6:00 PM – 8:00 PM',
    schedulePlaceholderTa: 'மாதத்தின் முதல் நாள் · காலை 6:00 – 7:30 · மாலை 6:00 – 8:00',
    youtubePlaylistUrl: 'https://youtube.com/playlist?list=PLvO91yVDExyKfBSYnYLvfcHjfQ3BZxYTE&si=Ygyu2W0LivD78oRK',
  },
  {
    id: 'special-miracle-prayer-richie',
    name: 'Special Miracle Prayer – Richie',
    nameTa: 'சிறப்பு அற்புத ஜெபம் – போதகர் ரிச்சி',
    category: 'Prayer Fellowships',
    iconKey: 'hand-heart',
    image: '/images/special-prayer-richie-poster.jpg',
    imageAlt: 'Hebron Castle Church Prophetic Healing and Deliverance Service poster with Richie Edison',
    isPosterGraphic: true,
    isHistoricalPoster: true,
    associationNote: 'With Richie Edison · Prophetic Healing & Deliverance Service',
    associationNoteTa: 'போதகர் ரிச்சி எடிசன் · தீர்க்கதரிசன குணமாக்குதல் மற்றும் விடுதலை ஆராதனை',
    descriptionPlaceholder:
      'Special Prophetic Healing & Deliverance Prayer service ministered in association with Pastor Richie Edison at Peter Mansion (Edi Builders), Nungambakkam.',
    descriptionPlaceholderTa:
      'போதகர் ரிச்சி எடிசன் அவர்களுடன் இணைந்து நுங்கம்பாக்கம் பீட்டர் மேன்ஷனில் நடத்தப்பட்ட சிறப்பு குணமாக்குதல் மற்றும் விடுதலை ஜெபக் கூட்டம்.',
    timings: [
      'Event Poster Date: 20 September 2026',
      'Time: 6:00 PM – 8:30 PM',
      'Venue: Peter Mansion (Edi Builders), 17 PushpaNagar Main Road, Nungambakkam, Chennai – 34',
    ],
    timingsTa: [
      'நிகழ்வு சுவரொட்டி தேதி: 20 செப்டம்பர் 2026',
      'நேரம்: மாலை 6:00 – 8:30 மணி',
      'இடம்: பீட்டர் மேன்ஷன் (Edi Builders), 17 புஷ்பா நகர் பிரதான சாலை, நுங்கம்பாக்கம், சென்னை – 34',
    ],
    schedulePlaceholder: 'Poster Record: 20 September 2026 · 6:00 PM – 8:30 PM',
    schedulePlaceholderTa: 'சுவரொட்டி பதிவு: 20 செப்டம்பர் 2026 · மாலை 6:00 – 8:30',
    youtubePlaylistUrl: 'https://youtube.com/playlist?list=PLvO91yVDExyLufPJemOTNxVKnHcTR5hig&si=MTJg89iF5TeYt2tz',
  },
  {
    id: 'family-prayer-wednesday',
    name: 'Family Prayer – Wednesday',
    nameTa: 'குடும்ப ஜெபம் – புதன்',
    category: 'Prayer Fellowships',
    iconKey: 'home',
    image: '/assets/aistudio/64816db9-1e03-44c9-8244-4fd2365928dc_de3e23b1.jpg',
    imageAlt: 'Believers worshipping and praying together during Wednesday Family Prayer',
    descriptionPlaceholder:
      'Midweek Wednesday prayer fellowship uniting households in praise, Scripture encouragement, and earnest prayer for family harmony and blessing.',
    descriptionPlaceholderTa:
      'குடும்பங்களின் சமாதானம், ஐக்கியம் மற்றும் ஆசீர்வாதத்திற்காக ஒவ்வொரு புதன்கிழமையும் நடைபெறும் குடும்ப ஜெப ஐக்கியம்.',
    timings: [
      'Every Wednesday: 10:00 AM – 12:00 PM',
      'Venue: Hebron Literature Centre, Nungambakkam',
    ],
    timingsTa: [
      'ஒவ்வொரு புதன்கிழமையும்: காலை 10:00 – மதியம் 12:00 மணி',
      'இடம்: எபிரோன் இலக்கிய மையம், நுங்கம்பாக்கம்',
    ],
    schedulePlaceholder: 'Wednesdays · 10:00 AM – 12:00 PM · Hebron Literature Centre',
    schedulePlaceholderTa: 'புதன்கிழமை · காலை 10:00 – மதியம் 12:00 · எபிரோன் இலக்கிய மையம்',
  },
  {
    id: 'breakthru-prayer',
    name: 'Breakthrough Prayer',
    nameTa: 'தடைகளை உடைக்கும் ஜெபம் (Breakthrough Prayer)',
    category: 'Prayer Fellowships',
    iconKey: 'sparkles',
    image: '/images/breakthrough-prayer-poster.jpg',
    imageAlt: 'Hebron Castle Church Breakthrough Prayer poster showing November 16 to 21 schedule at Hebron Literature Centre',
    isPosterGraphic: true,
    isHistoricalPoster: true,
    descriptionPlaceholder:
      'Focused faith and intercessory prayer gathering standing in the gap for spiritual breakthrough, deliverance, and household blessing.',
    descriptionPlaceholderTa:
      'ஆவிக்குரிய விடுதலைக்காகவும் வாழ்க்கையின் தடைகள் உடையவும் ஏறெடுக்கப்படும் விசுவாச ஜெப ஐக்கியம்.',
    timings: [
      'Printed Poster Schedule (Past Date): Nov 16th – 21st (Mon – Sat)',
      'Time: 10:00 AM – 12:30 PM',
      'Venue: Hebron Literature Centre, No 53, Pushpanagar 2nd Main Road, Nungambakkam, Chennai – 34',
    ],
    timingsTa: [
      'சுவரொட்டி அட்டவணை (முந்தைய நிகழ்வு): நவம்பர் 16 – 21 (திங்கள் – சனி)',
      'நேரம்: காலை 10:00 – மதியம் 12:30 மணி',
      'இடம்: எபிரோன் இலக்கிய மையம், எண் 53, புஷ்பா நகர் 2வது பிரதான சாலை, நுங்கம்பாக்கம், சென்னை – 34',
    ],
    schedulePlaceholder: 'Poster Record: Nov 16th – 21st (Mon – Sat) · 10:00 AM – 12:30 PM',
    schedulePlaceholderTa: 'முந்தைய சுவரொட்டி: நவம்பர் 16 – 21 (திங்கள் – சனி) · காலை 10:00 – 12:30',
  },
  {
    id: 'bible-study',
    name: 'Bible Study',
    nameTa: 'வேத பாடம்',
    category: 'Worship & Word',
    iconKey: 'book-open',
    image: '/assets/aistudio/bible_study_c6c9ad20.jpg',
    imageAlt: 'Hebron Castle Church Bible Study ministry graphic',
    isPosterGraphic: true,
    descriptionPlaceholder:
      'Deep, verse-by-verse exposition of the Holy Scriptures designed to ground believers in sound biblical doctrine and daily Christian living.',
    descriptionPlaceholderTa:
      'விசுவாசிகளை சத்திய வேத உபதேசத்திலும் அன்றாட கிறிஸ்தவ வாழ்விலும் உறுதியாக்கும் ஆழமான வேத ஆராய்ச்சி பாடம்.',
    youtubePlaylistUrl: 'https://youtube.com/playlist?list=PLvO91yVDExyJOFJAAAW7EQTKL4m20jKlH&si=OYNJZqVmPR_cIKBG',
  },
  {
    id: 'fasting-prayer',
    name: 'Fasting Prayer',
    nameTa: 'உபவாச ஜெபம்',
    category: 'Prayer Fellowships',
    iconKey: 'flame',
    image: '/src/assets/images/altar_prayer_candles_1796274594405.jpg',
    imageAlt: 'Sanctuary altar prepared for fasting prayer and earnest intercession',
    descriptionPlaceholder:
      'Dedicated congregation fasting and intercessory prayer seeking God’s grace, spiritual awakening, and divine guidance for families and the church.',
    descriptionPlaceholderTa:
      'தேவ கிருபை, ஆவிக்குரிய எழுப்புதல் மற்றும் குடும்பங்களின் ஆசீர்வாதத்திற்காக சபையார் கூடி ஏறெடுக்கும் உபவாச ஜெபம்.',
  },
  {
    id: 'womens-fellowship',
    name: "Women's Fellowship",
    nameTa: 'பெண்கள் ஐக்கியம்',
    category: 'Generations & Youth',
    iconKey: 'users',
    image: '/assets/aistudio/women_s_ministry_317d2c6f.jpeg',
    imageAlt: "Hebron Women's Fellowship graphic featuring Matthew 18:20",
    isPosterGraphic: true,
    descriptionPlaceholder:
      'A nurturing sisterhood fellowship where women gather every Sunday morning to pray together, grow in God’s Word, and encourage families.',
    descriptionPlaceholderTa:
      'பெண்கள் ஒவ்வொரு ஞாயிறு காலையும் ஒன்றிணைந்து ஜெபிக்கவும், தேவ வசனத்தில் வளரவும் கூடும் அன்பின் ஐக்கியம்.',
    timings: ['Every Sunday: 8:00 AM – 9:00 AM'],
    timingsTa: ['ஒவ்வொரு ஞாயிறும்: காலை 8:00 – 9:00 மணி'],
    schedulePlaceholder: 'Every Sunday · 8:00 AM – 9:00 AM',
    schedulePlaceholderTa: 'ஒவ்வொரு ஞாயிறும் · காலை 8:00 – 9:00 மணி',
  },
  {
    id: 'hebron-kingdom-kids',
    name: 'Hebron Kingdom Kids',
    nameTa: 'எபிரோன் கிங்டம் கிட்ஸ்',
    category: 'Generations & Youth',
    iconKey: 'sun',
    image: '/assets/aistudio/sunday_class_e3bf737c.jpg',
    imageAlt: 'Hebron Kingdom Kids children fellowship graphic',
    isPosterGraphic: true,
    descriptionPlaceholder:
      'Vibrant children’s ministry nurturing young hearts with Bible stories, worship songs, scripture memory, and joyful Christian fellowship.',
    descriptionPlaceholderTa:
      'சிறுவர்களின் உள்ளங்களில் வேத கதைகள், ஆராதனைப் பாடல்கள் மற்றும் கிறிஸ்தவ நற்பண்புகளை விதைக்கும் சிறுவர் ஊழியம்.',
    timings: ['10:30 AM – 11:00 AM'],
    timingsTa: ['காலை 10:30 – 11:00 மணி'],
    schedulePlaceholder: '10:30 AM – 11:00 AM',
    schedulePlaceholderTa: 'காலை 10:30 – 11:00 மணி',
    youtubePlaylistUrl: 'https://youtube.com/playlist?list=PLvO91yVDExyKjXnRpaH3KCcpUdYqhjFlv&si=vOfdEk55JxIvtQgG',
  },
  {
    id: 'deborah-army',
    name: 'Deborah Army – Youth Girls Meeting',
    nameTa: 'தெபோரா சேனை – இளம் பெண்கள் கூட்டம்',
    category: 'Generations & Youth',
    iconKey: 'crown',
    image: '/assets/aistudio/deborah_army_69c60f6e.png',
    imageAlt: 'Deborah Army Youth Girls Meeting ministry banner',
    isPosterGraphic: true,
    descriptionPlaceholder:
      'Empowering young women in Scripture, prayer, and godly purpose to arise, shine, and serve Christ faithfully.',
    descriptionPlaceholderTa:
      'வேத வசனம், ஜெபம் மற்றும் கிறிஸ்துவுக்குள்ளான சேவையில் இளம் பெண்களை எழும்பி பிரகாசிக்க ஊக்குவிக்கும் ஐக்கியம்.',
    timings: ['9:00 AM – 10:00 AM'],
    timingsTa: ['காலை 9:00 – 10:00 மணி'],
    schedulePlaceholder: '9:00 AM – 10:00 AM',
    schedulePlaceholderTa: 'காலை 9:00 – 10:00 மணி',
    instagramUrl: 'https://www.instagram.com/debor_ah_army/',
    instagramHandle: '@debor_ah_army',
  },
  {
    id: 'gideon-army',
    name: 'Gideon Army – Youth Boys Meeting',
    nameTa: 'கிதியோன் சேனை – வாலிப சகோதரர்கள் கூட்டம்',
    category: 'Generations & Youth',
    iconKey: 'shield',
    image: '/images/gideon-army-group.jpg',
    imageAlt: 'Young men gathered together in Gideon Army Youth Boys fellowship at Hebron Castle Church',
    descriptionPlaceholder:
      'Mentoring young men in godly character, Scripture devotion, bold faith, and active service for Christ.',
    descriptionPlaceholderTa:
      'வாலிப சகோதரர்களை தேவ பக்தியிலும் வேத சத்தியத்திலும் கிறிஸ்துவுக்கான சேவையிலும் வழிநடத்தும் ஐக்கியம்.',
    timings: ['12:00 PM – 1:00 PM'],
    timingsTa: ['மதியம் 12:00 – 1:00 மணி'],
    schedulePlaceholder: '12:00 PM – 1:00 PM',
    schedulePlaceholderTa: 'மதியம் 12:00 – 1:00 மணி',
    instagramUrl: 'https://www.instagram.com/gideon._.army/',
    instagramHandle: '@gideon._.army',
  },
  {
    id: 'hebron-hospital-ministry',
    name: 'Hebron Hospital Ministry',
    nameTa: 'எபிரோன் மருத்துவமனை ஊழியம்',
    category: 'Outreach & Literature',
    iconKey: 'heart-pulse',
    image: '/images/hospital-ministry-poster.jpg',
    imageAlt: 'Hebron Castle Church Hospital Ministry poster showing Every Month 2nd and 3rd Week Evening 4:00 PM schedule',
    isPosterGraphic: true,
    descriptionPlaceholder:
      'Compassionate hospital visitation outreach held every month on the 2nd and 3rd week at 4:00 PM, bringing prayer, scriptural comfort, and encouragement to patients and families.',
    descriptionPlaceholderTa:
      'ஒவ்வொரு மாதமும் 2வது மற்றும் 3வது வாரம் மாலை 4:00 மணிக்கு மருத்துவமனைகளில் நோயாளிகளையும் குடும்பங்களையும் நேரில் சந்தித்து ஜெப ஆறுதலும் அன்பும் வழங்கும் கருணை ஊழியம்.',
    timings: ['Every Month: 2nd Week & 3rd Week', 'Evening: 4:00 PM'],
    timingsTa: ['ஒவ்வொரு மாதமும்: 2வது வாரம் & 3வது வாரம்', 'மாலை: 4:00 மணி'],
    schedulePlaceholder: 'Every Month · 2nd & 3rd Week · Evening 4:00 PM',
    schedulePlaceholderTa: 'ஒவ்வொரு மாதமும் · 2 & 3வது வாரம் · மாலை 4:00 மணி',
  },
  {
    id: 'hebron-care-ministry',
    name: 'Hebron Care Ministry',
    nameTa: 'எபிரோன் அக்கறை மற்றும் நலத்திட்ட ஊழியம்',
    category: 'Outreach & Literature',
    iconKey: 'helping-hand',
    image: '/assets/aistudio/care_ministry_6385afa5.jpeg',
    imageAlt: 'Hebron Care Ministry volunteers distributing essential provisions to elderly and community members',
    descriptionPlaceholder:
      'Compassionate outreach serving widows, elderly believers, and families in need with practical care and fellowship.',
    descriptionPlaceholderTa:
      'முதியோர், விதவைகள் மற்றும் தேவைப்படும் குடும்பங்களுக்கு அத்தியாவசியப் பொருட்கள் மற்றும் அன்பின் உதவிகளை வழங்கும் கருணை ஊழியம்.',
  },
];

export const MAGAZINE_CONFIG = {
  title: 'Aayuthathari – Hebron Magazine',
  titleTa: 'ஆயுததாரி – எபிரோன் மாத இதழ்',
  image: '/images/aayuthathari-magazine-cover.jpg',
  whatsappNumber: '', // Editable: Add official WhatsApp number in international format without + (e.g., 919962000469) once confirmed by client
  defaultEnquiryMessage:
    'Greetings! I would like to enquire about purchasing Aayuthathari – Hebron Magazine.',
  placeholderNote:
    'Enter an official church WhatsApp number below to launch direct chat, or copy your customized enquiry message.',
  placeholderNoteTa:
    'நேரடி வாட்ஸ்அப் உரையாடலுக்கு எண்ணை உள்ளிடவும் அல்லது விசாரணை செய்தியை நகலெடுக்கவும்.',
};

export const MEMBERSHIP_INFO = {
  heading: 'Membership – follow Yellow card',
  headingTa: 'திருச்சபை அங்கத்துவம் – மஞ்சள் அட்டை (Yellow Card)',
  badgeLabel: 'Church Membership',
  badgeLabelTa: 'சபை அங்கத்துவம்',
  instructionsPlaceholder:
    'Official membership guidance, Yellow Card registration details, and church office instructions will be added here upon client confirmation.',
  instructionsPlaceholderTa:
    'திருச்சபை அங்கத்துவ வழிகாட்டுதல், மஞ்சள் அட்டை பதிவு விவரங்கள் மற்றும் சபை அலுவலக வழிமுறைகள் விரைவில் இங்கே இணைக்கப்படும்.',
};

export const BRANCH_CHURCHES: BranchChurchItem[] = [
  {
    id: 'branch-kooduvelichavadi',
    name: 'Hebron Church – Kooduvelichavadi',
    nameTa: 'எபிரோன் தேவாலயம் – கூடுவெளிச்சாவடி',
    address: 'Hebron Church (எபிரோன் தேவாலயம்), Kooduvelichavadi',
    addressTa: 'எபிரோன் தேவாலயம், கூடுவெளிச்சாவடி',
    city: 'Kooduvelichavadi, Tamil Nadu',
    cityTa: 'கூடுவெளிச்சாவடி, தமிழ்நாடு',
    image: '/assets/aistudio/branch_church_building.jpg',
    imageAlt: 'Hebron Church sanctuary building exterior',
    serviceTimingPlaceholder: 'Branch contact & Sunday worship timing editable by church office',
    serviceTimingPlaceholderTa: 'கிளை சபை தொடர்பு எண் மற்றும் ஆராதனை நேரம் விரைவில் இணைக்கப்படும்',
  },
];

export const REGIONAL_SEED_BRANCHES: BranchChurchItem[] = [
  // Tamil Nadu Branches
  {
    id: 'seed-tn-chidambaram',
    name: 'Chidambaram',
    nameTa: 'சிதம்பரம்',
    address: 'Chidambaram, Tamil Nadu',
    addressTa: 'சிதம்பரம், தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  {
    id: 'seed-tn-kattumannar-koil',
    name: 'Kattumannar koil',
    nameTa: 'காட்டுமன்னார்கோவில்',
    address: 'Kattumannar koil, Tamil Nadu',
    addressTa: 'காட்டுமன்னார்கோவில், தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  {
    id: 'seed-tn-royapuram',
    name: 'Royapuram',
    nameTa: 'ராயபுரம்',
    address: 'Royapuram, Tamil Nadu',
    addressTa: 'ராயபுரம், தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  {
    id: 'seed-tn-keelkandai',
    name: 'Keelkandai',
    nameTa: 'கீழ்கண்டை',
    address: 'Keelkandai, Tamil Nadu',
    addressTa: 'கீழ்கண்டை, தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  {
    id: 'seed-tn-vandavasi',
    name: 'Vandavasi',
    nameTa: 'வந்தவாசி',
    address: 'Vandavasi, Tamil Nadu',
    addressTa: 'வந்தவாசி, தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  {
    id: 'seed-tn-madhuranthagam',
    name: 'Madhuranthagam',
    nameTa: 'மதுராந்தகம்',
    address: 'Madhuranthagam, Tamil Nadu',
    addressTa: 'மதுராந்தகம், தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  {
    id: 'seed-tn-kunrathoor',
    name: 'Kunrathoor',
    nameTa: 'குன்றத்தூர்',
    address: 'Kunrathoor, Tamil Nadu',
    addressTa: 'குன்றத்தூர், தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  {
    id: 'seed-tn-tittakudi',
    name: 'Tittakudi',
    nameTa: 'திட்டக்குடி',
    address: 'Tittakudi, Tamil Nadu',
    addressTa: 'திட்டக்குடி, தமிழ்நாடு',
    city: 'Tamil Nadu',
    cityTa: 'தமிழ்நாடு',
  },
  // Andhra Pradesh Branches
  {
    id: 'seed-ap-vadamalapet',
    name: 'Vadamalapet',
    nameTa: 'வடமாலப்பேட்டை',
    address: 'Vadamalapet, Andhra Pradesh',
    addressTa: 'வடமாலப்பேட்டை, ஆந்திரப் பிரதேசம்',
    city: 'Andhra Pradesh',
    cityTa: 'ஆந்திரப் பிரதேசம்',
  },
  {
    id: 'seed-ap-thirupathi-rural',
    name: 'Thirupathi Rural',
    nameTa: 'திருப்பதி ஊரகம்',
    address: 'Thirupathi Rural, Andhra Pradesh',
    addressTa: 'திருப்பதி ஊரகம், ஆந்திரப் பிரதேசம்',
    city: 'Andhra Pradesh',
    cityTa: 'ஆந்திரப் பிரதேசம்',
  },
  {
    id: 'seed-ap-sri-kalasthri',
    name: 'Sri kalasthri',
    nameTa: 'ஸ்ரீ காளஹஸ்தி',
    address: 'Sri kalasthri, Andhra Pradesh',
    addressTa: 'ஸ்ரீ காளஹஸ்தி, ஆந்திரப் பிரதேசம்',
    city: 'Andhra Pradesh',
    cityTa: 'ஆந்திரப் பிரதேசம்',
  },
  {
    id: 'seed-ap-akkurti',
    name: 'Akkurti',
    nameTa: 'அக்குர்த்தி',
    address: 'Akkurti, Andhra Pradesh',
    addressTa: 'அக்குர்த்தி, ஆந்திரப் பிரதேசம்',
    city: 'Andhra Pradesh',
    cityTa: 'ஆந்திரப் பிரதேசம்',
  },
  {
    id: 'seed-ap-nagalapuram',
    name: 'Nagalapuram',
    nameTa: 'நாகலாபுரம்',
    address: 'Nagalapuram, Andhra Pradesh',
    addressTa: 'நாகலாபுரம், ஆந்திரப் பிரதேசம்',
    city: 'Andhra Pradesh',
    cityTa: 'ஆந்திரப் பிரதேசம்',
  },
  {
    id: 'seed-ap-puttoor-mandal',
    name: 'Puttoor mandal',
    nameTa: 'புத்தூர் மண்டல்',
    address: 'Puttoor mandal, Andhra Pradesh',
    addressTa: 'புத்தூர் மண்டல், ஆந்திரப் பிரதேசம்',
    city: 'Andhra Pradesh',
    cityTa: 'ஆந்திரப் பிரதேசம்',
  },
];

export const TESTIMONIES: TestimonyItem[] = [];

export interface HeroSlideItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  captionTa: string;
  subtitle: string;
  subtitleTa: string;
}

export const HERO_SLIDES: HeroSlideItem[] = [
  {
    id: 'slide-stage-flags',
    src: '/assets/aistudio/2b01283f-ee3a-4eec-bd78-a4addc6a3a91_d3e85302.jpg',
    alt: 'Praise and worship ministry with children holding worship banners at Hebron Castle Church',
    caption: 'United Praise & Sanctuary Worship',
    captionTa: 'துதி மற்றும் ஆலய ஆராதனை',
    subtitle: 'Main Sanctuary · Chennai',
    subtitleTa: 'பிரதான ஆலயம் · சென்னை',
  },
  {
    id: 'slide-pulpit',
    src: '/assets/aistudio/IMG-20220423-WA0011_338080d1.jpg',
    alt: 'Bishop Rev. Dr. K. B. Edison ministering the Word before the gathered congregation hall',
    caption: 'Word Ministry & Congregation',
    captionTa: 'திருவசன ஊழியம் & சபை கூடுகை',
    subtitle: 'Sunday Worship Message',
    subtitleTa: 'ஞாயிறு தேவ செய்தி',
  },
  {
    id: 'slide-choir-worship',
    src: '/assets/aistudio/IMG-20220423-WA0021_91be0a0d.jpg',
    alt: 'Sanctuary worship choir leading the congregation in song',
    caption: 'Sanctuary Choir & Praise',
    captionTa: 'ஆலய பாடகர் குழு ஆராதனை',
    subtitle: 'Tamil Hymns & Worship',
    subtitleTa: 'தமிழ் ஆராதனை கீதங்கள்',
  },
  {
    id: 'slide-full-sanctuary',
    src: '/assets/aistudio/IMG-20220423-WA0024_69dcc64a.jpg',
    alt: 'Full congregation standing in prayer and unity inside Hebron Castle Church',
    caption: 'Wholehearted Sunday Fellowship',
    captionTa: 'ஞாயிறு சபை ஐக்கியம்',
    subtitle: 'Four Weekly Worship Services',
    subtitleTa: 'நான்கு வாராந்திர ஞாயிறு ஆராதனைகள்',
  },
  {
    id: 'slide-gideon-army',
    src: '/images/gideon-army-group.jpg',
    alt: 'Young men gathered together in Gideon Army Youth Fellowship at Hebron Castle Church',
    caption: 'Gideon Army Youth Fellowship',
    captionTa: 'கிதியோன் சேனை வாலிபர் ஐக்கியம்',
    subtitle: 'Next Generation in Faith',
    subtitleTa: 'விசுவாசத்தில் வளரும் இளம் தலைமுறை',
  },
  {
    id: 'slide-sisters-worship',
    src: '/assets/aistudio/64816db9-1e03-44c9-8244-4fd2365928dc_de3e23b1.jpg',
    alt: 'Believers worshipping with raised hands inside Hebron Castle Church sanctuary',
    caption: 'Reverent Prayer & Devotion',
    captionTa: 'பயபக்தியான ஜெப ஆராதனை',
    subtitle: 'Sisters in Praise',
    subtitleTa: 'சகோதரிகள் துதி ஆராதனை',
  },
  {
    id: 'slide-brothers-elders',
    src: '/assets/aistudio/13cb0647-0961-499d-ba1b-391750ccd900_a14cb6a5.jpg',
    alt: 'Men and elders gathered attentively in prayer inside the sanctuary hall',
    caption: 'Brothers & Elders in Prayer',
    captionTa: 'சகோதரர்கள் & மூப்பர்கள் ஜெபம்',
    subtitle: 'Loyal Heart Fellowship',
    subtitleTa: 'உத்தம இருதய ஐக்கியம்',
  },
  {
    id: 'slide-care-ministry',
    src: '/assets/aistudio/care_ministry_6385afa5.jpeg',
    alt: 'Hebron Care Ministry sharing provision bags with elderly sisters in the community',
    caption: 'Hebron Care Ministry Outreach',
    captionTa: 'எபிரோன் அக்கறை ஊழிய நலத்திட்டம்',
    subtitle: 'Compassion in Action',
    subtitleTa: 'அன்பு & சமூகப் பணி',
  },
  {
    id: 'slide-branch-church',
    src: '/assets/aistudio/Branch_church_74cf5214.jpeg',
    alt: 'Hebron Church Kooduvelichavadi branch building exterior',
    caption: 'Kooduvelichavadi Branch Church',
    captionTa: 'கூடுவெளிச்சாவடி கிளை சபை',
    subtitle: 'Hebron Church Outreach',
    subtitleTa: 'எபிரோன் தேவாலய கிளை',
  },
];

export const HERO_IMAGE = {
  src: HERO_SLIDES[0].src,
  alt: HERO_SLIDES[0].alt,
};

export interface DailyScripturePromise {
  id: string;
  imageSrc?: string;
  reference: string;
  referenceTa: string;
  verse: string;
  verseTa: string;
  focus: string;
  focusTa: string;
  reflection: string;
  reflectionTa: string;
}

export const DAILY_PROMISES: DailyScripturePromise[] = [
  {
    id: 'promise-isaiah-65-18',
    reference: 'Isaiah 65:18',
    referenceTa: 'ஏசாயா 65:18',
    verse:
      'But be glad and rejoice forever in what I create; for behold, I create Jerusalem as a rejoicing, and her people a joy.',
    verseTa:
      'நான் சிருஷ்டிக்கிறதினாலே நீங்கள் என்றென்றைக்கும் மகிழ்ந்து களிகூருங்கள்; இதோ, எருசலேமைக் களிகூருதலாகவும், அதின் ஜனத்தை மகிழ்ச்சியாகவும் சிருஷ்டிக்கிறேன்.',
    focus: 'Rejoicing in God’s Covenant Promise',
    focusTa: 'தேவனுடைய உடன்படிக்கை வாக்குத்தத்தத்தில் மகிழ்ச்சி',
    reflection:
      'Walk into each new month with spiritual gladness, trusting the Lord who establishes joy in the sanctuary and in every home.',
    reflectionTa:
      'ஆலயத்திலும் ஒவ்வொரு இல்லத்திலும் மகிழ்ச்சியை நிலைநாட்டும் கர்த்தரை நம்பி, ஆவிக்குரிய சந்தோஷத்துடன் புதிய நாட்களில் நடவுங்கள்.',
  },
  {
    id: 'promise-1-chronicles-12-38',
    reference: '1 Chronicles 12:38',
    referenceTa: '1 நாளாகமம் 12:38',
    verse:
      'All these men of war, who could keep ranks, came to Hebron with a loyal heart, to make David king over all Israel.',
    verseTa:
      'போருக்கு அணிவகுத்து நிற்கத்தக்க அந்த யுத்த வீரரெல்லாரும் தாவீதை இஸ்ரவேலின் மேல் ராஜாவாக்க உத்தம இருதயத்தோடு எபிரோனுக்கு வந்தார்கள்.',
    focus: 'Loyalty, Unity & Kingdom Purpose',
    focusTa: 'உத்தம இருதயம், ஐக்கியம் & தேவ ராஜ்ய நோக்கம்',
    reflection:
      'Rooted in our church motto, believers unite with undivided devotion to honor Christ and advance His kingdom.',
    reflectionTa:
      'நமது திருச்சபையின் ஆதார வசனத்தின்படி, கிறிஸ்துவை மகிமைப்படுத்தவும் தேவ ராஜ்யத்தை விரிவாக்கவும் உத்தம இருதயத்தோடு ஒன்றிணைவோம்.',
  },
  {
    id: 'promise-jeremiah-29-11',
    reference: 'Jeremiah 29:11',
    referenceTa: 'எரேமியா 29:11',
    verse:
      'For I know the thoughts that I think toward you, says the Lord, thoughts of peace and not of evil, to give you a future and a hope.',
    verseTa:
      'நீங்கள் எதிர்பார்த்திருக்கும் முடிவை உங்களுக்குக் கொடுக்கும்படிக்கு நான் உங்கள்பேரில் நினைத்திருக்கிற நினைவுகளை அறிவேன் என்று கர்த்தர் சொல்லுகிறார்; அவைகள் தீமைக்கல்ல, சமாதானத்துக்கேதுவான நினைவுகளே.',
    focus: 'Divine Vision & Hope for Tomorrow',
    focusTa: 'தெய்வீக தரிசனமும் வருங்கால நம்பிக்கையும்',
    reflection:
      'Every calling, family decision, and ministry goal rests safely in God’s unfailing plans of peace.',
    reflectionTa:
      'நமது ஒவ்வொரு அழைப்பும் குடும்பத் தீர்மானமும் ஊழிய இலக்கும் தேவனுடைய சமாதானத் திட்டத்திற்குள் பாதுகாப்பாக உள்ளது.',
  },
  {
    id: 'promise-isaiah-40-31',
    reference: 'Isaiah 40:31',
    referenceTa: 'ஏசாயா 40:31',
    verse:
      'But those who wait on the Lord shall renew their strength; they shall mount up with wings like eagles.',
    verseTa:
      'கர்த்தருக்குக் காத்திருக்கிறவர்களோ புதுப்பெலன் அடைந்து, கழுகுகளைப்போலச் செட்டைகளை அடித்து எழும்புவார்கள்.',
    focus: 'Renewed Strength in Daily Prayer',
    focusTa: 'தினசரி ஜெபத்தில் புதுப்பெலன்',
    reflection:
      'Waiting upon the Lord in morning and evening prayer lifts every weary heart above life’s storms.',
    reflectionTa:
      'காலை மற்றும் மாலை ஜெபங்களில் கர்த்தருக்குக் காத்திருப்பது சோர்வடைந்த உள்ளங்களுக்குப் புதுப்பெலனைத் தருகிறது.',
  },
  {
    id: 'promise-psalm-121-8',
    reference: 'Psalm 121:8',
    referenceTa: 'சங்கீதம் 121:8',
    verse:
      'The Lord shall preserve your going out and your coming in from this time forth, and even forevermore.',
    verseTa:
      'கர்த்தர் உன் போக்கையும் உன் வரத்தையும் இதுமுதற்கொண்டு என்றைக்கும் காப்பார்.',
    focus: 'Faithful Protection for Every Household',
    focusTa: 'ஒவ்வொரு குடும்பத்திற்கும் மாறாத தேவ பாதுகாப்பு',
    reflection:
      'Go forward with quiet confidence that the Keeper of Israel watches over your family in every season.',
    reflectionTa:
      'இஸ்ரவேலைக் காக்கிற தேவன் எல்லாக் காலங்களிலும் உங்கள் குடும்பத்தைக் காக்கிறார் என்ற நம்பிக்கையோடு முன்னேறுங்கள்.',
  },
  {
    id: 'promise-joshua-1-9',
    reference: 'Joshua 1:9',
    referenceTa: 'யோசுவா 1:9',
    verse:
      'Be strong and of good courage; do not be afraid, nor be dismayed, for the Lord your God is with you wherever you go.',
    verseTa:
      'பலங்கொண்டு திடமனதாயிரு; திகையாதே, கலங்காதே; நீ போகும் இடமெல்லாம் உன் தேவனாகிய கர்த்தர் உன்னோடே இருக்கிறார்.',
    focus: 'Courage to Fulfill Christ’s Mission',
    focusTa: 'கிறிஸ்துவின் பணியை நிறைவேற்றும் தைரியம்',
    reflection:
      'Boldness in witness and steadfastness in service come directly from the abiding presence of our Lord.',
    reflectionTa:
      'சாட்சியாய் வாழ்வதற்கான தைரியமும் ஊழியத்தில் உறுதியும் நம் ஆண்டவரின் உடனிருப்பில் இருந்து கிடைக்கிறது.',
  },
  {
    id: 'promise-matthew-18-20',
    reference: 'Matthew 18:20',
    referenceTa: 'மத்தேயு 18:20',
    verse:
      'For where two or three are gathered together in My name, I am there in the midst of them.',
    verseTa:
      'இரண்டு பேராவது மூன்று பேராவது என் நாமத்தினாலே எங்கே கூடியிருக்கிறார்களோ, அங்கே அவர்கள் நடுவிலே இருக்கிறேன்.',
    focus: 'Sanctuary Presence & Worship Fellowship',
    focusTa: 'ஆலய சந்நிதியும் ஆராதனை ஐக்கியமும்',
    reflection:
      'Whether gathered in the Nungambakkam sanctuary or praying with family at home, Christ stands faithfully in our midst.',
    reflectionTa:
      'நுங்கம்பாக்கம் ஆலயத்தில் கூடினாலும் இல்லத்தில் குடும்பமாய் ஜெபித்தாலும் கிறிஸ்து நமது நடுவில் உண்மையாயிருக்கிறார்.',
  },
];

