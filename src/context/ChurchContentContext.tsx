import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  BRANCH_CHURCHES,
  DAILY_PROMISES,
  HERO_SLIDES,
  REGIONAL_SEED_BRANCHES,
  SERMONS,
  SONGS,
  TESTIMONIES,
  type BranchChurchItem,
  type DailyScripturePromise,
  type HeroSlideItem,
  type SermonItem,
  type SongItem,
  type TestimonyItem,
} from '../data/churchData';
import {
  parseManagedBanners,
  type ManagedBannerSlide,
} from '../lib/managedMedia';
import {
  parseTestimonialsCatalog,
  type ManagedTestimonialRecord,
} from '../lib/managedTestimonials';
import {
  parseMinistriesCatalog,
  type ManagedMinistryRecord,
} from '../lib/ministriesCatalog';
import {
  parseAayuthathariMagazines,
  type AayuthathariMagazineItem,
} from '../lib/aayuthathariMagazines';
import {
  parseHomeFeaturedContent,
  type HomeFeaturedContent,
} from '../lib/homeFeaturedContent';
import {
  parseFellowshipChurches,
  type FeaturedBranchChurch,
} from '../lib/fellowshipChurches';
import { SupabaseServiceError } from '../lib/supabase';
import {
  changeAdminPassword as changeSupabaseAdminPassword,
  getVerifiedAdminSession,
  signInAdmin,
  signOutAdmin,
  subscribeToAdminAuthChanges,
  type AdminProfile,
  type VerifiedAdminSession,
} from '../services/authService';
import {
  createBranch,
  createDailyPromise,
  createEvent,
  createGalleryPhoto,
  createSermon,
  createSong,
  createTestimony,
  deleteBranch as deleteBranchRecord,
  deleteDailyPromise,
  deleteEvent as deleteEventRecord,
  deleteGalleryPhoto,
  deleteSermon as deleteSermonRecord,
  deleteSong as deleteSongRecord,
  deleteTestimony as deleteTestimonyRecord,
  fetchAllPublicContent,
  updateBranch,
  updateDailyPromise,
  updateEvent,
  updateGalleryPhoto,
  updateSermon,
  updateSong,
  updateTestimony,
  upsertSiteSettings,
  type PromiseServiceInput,
  type SiteSettingsUploadOptions,
  type UpdateBranchInput,
  type UpdateEventInput,
  type UpdateGalleryPhotoInput,
  type UpdateSermonInput,
  type UpdateSongInput,
  type UpdateTestimonyInput,
} from '../services/contentService';

export interface ManagedSongItem extends SongItem {
  isCustom?: boolean;
  createdAt?: string;
}

export interface ManagedPhotoItem extends HeroSlideItem {
  isCustom?: boolean;
  createdAt?: string;
}

export interface ManagedPromiseItem extends DailyScripturePromise {
  isCustom?: boolean;
  createdAt?: string;
}

export interface ManagedSermonItem extends SermonItem {
  isCustom?: boolean;
  createdAt?: string;
}

export interface ManagedTestimonyItem extends TestimonyItem {
  isCustom?: boolean;
  createdAt?: string;
}

export interface ManagedEventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface ManagedBranchItem extends BranchChurchItem {
  isCustom?: boolean;
  isSeed?: boolean;
  createdAt?: string;
}

export interface SiteSettings {
  churchName?: string;
  mottoVerse?: string;
  mottoVerseTa?: string;
  mottoReference?: string;
  mottoReferenceTa?: string;
  phoneDisplay?: string;
  email?: string;
  address?: string;
  ministriesAddress?: string;
  ministriesPhone?: string;
  servicesHeading?: string;
  servicesIntro?: string;
  service1Label?: string;
  service1Timing?: string;
  service1Note?: string;
  service2Label?: string;
  service2Timing?: string;
  service2Note?: string;
  service3Label?: string;
  service3Timing?: string;
  service3Note?: string;
  pastorName?: string;
  pastorDesignation?: string;
  pastorBio?: string;
  ministriesTitle?: string;
  ministriesDescription?: string;
  magazineTitle?: string;
  magazineDescription?: string;
  hlcTitle?: string;
  hlcDescription?: string;
  ministriesPageHeading?: string;
  ministriesPageIntro?: string;
  testimoniesHeading?: string;
  contactHeading?: string;
  contactIntro?: string;
  offeringHeading?: string;
  offeringIntro?: string;
  whatsappNumber?: string;
  churchLogoImage?: string;
  pastorPortraitImage?: string;
  familyPhotoImage?: string;
  hlcImage?: string;
  magazineCoverImage?: string;
  hiddenSeedBranches?: string;
  hiddenSeedSongs?: string;
  hiddenSeedSermons?: string;
  fellowshipChurches?: string;
  homeFeaturedContent?: string;
  aayuthathariMagazines?: string;
  ministriesCatalog?: string;
  testimonialsCatalog?: string;
  sanctuaryBanners?: string;
}

interface AdminAuthStatus {
  loading: boolean;
  configured: boolean;
  envConfigured: boolean;
}

interface AddSongInput {
  title: string;
  titleTa?: string;
  url: string;
}

interface AddPhotoInput {
  caption: string;
  captionTa?: string;
  subtitle?: string;
  subtitleTa?: string;
  alt?: string;
  file?: File;
  imageUrl?: string;
  imageDataUrl?: string;
}

export interface PromiseQuoteInput {
  reference?: string;
  referenceTa?: string;
  verse?: string;
  verseTa?: string;
  focus?: string;
  focusTa?: string;
  reflection?: string;
  reflectionTa?: string;
  file?: File;
  imageUrl?: string;
  imageDataUrl?: string;
}

export interface AddSermonInput {
  title: string;
  speaker?: string;
  url: string;
}

export interface AddTestimonyInput {
  authorName: string;
  location?: string;
  quote: string;
}

export interface AddEventInput {
  title: string;
  date: string;
  time?: string;
  location?: string;
  description?: string;
}

export interface AddBranchInput {
  name: string;
  address: string;
  city?: string;
  phone?: string;
  timing?: string;
}

interface ChurchContentContextValue {
  songs: ManagedSongItem[];
  photos: ManagedPhotoItem[];
  promises: ManagedPromiseItem[];
  sermons: ManagedSermonItem[];
  testimonies: ManagedTestimonyItem[];
  events: ManagedEventItem[];
  branches: ManagedBranchItem[];
  regionalBranches: ManagedBranchItem[];
  fellowshipChurches: FeaturedBranchChurch[];
  homeFeaturedContent: HomeFeaturedContent | null;
  aayuthathariMagazines: AayuthathariMagazineItem[];
  ministries: ManagedMinistryRecord[];
  managedTestimonials: ManagedTestimonialRecord[];
  sanctuaryBanners: ManagedBannerSlide[];
  siteSettings: SiteSettings;
  customSongs: ManagedSongItem[];
  customPhotos: ManagedPhotoItem[];
  customPromises: ManagedPromiseItem[];
  customSermons: ManagedSermonItem[];
  customTestimonies: ManagedTestimonyItem[];
  customEvents: ManagedEventItem[];
  customBranches: ManagedBranchItem[];
  contentLoading: boolean;
  contentError: string | null;
  authStatus: AdminAuthStatus;
  adminSession: VerifiedAdminSession | null;
  adminProfile: AdminProfile | null;
  isAdminAuthenticated: boolean;
  refreshContent: () => Promise<void>;
  refreshAuthStatus: () => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  addSong: (input: AddSongInput) => Promise<ManagedSongItem>;
  editSong: (id: string, input: UpdateSongInput) => Promise<ManagedSongItem>;
  deleteSong: (id: string) => Promise<void>;
  addPhoto: (input: AddPhotoInput) => Promise<ManagedPhotoItem>;
  editPhoto: (id: string, input: UpdateGalleryPhotoInput) => Promise<ManagedPhotoItem>;
  deletePhoto: (id: string) => Promise<void>;
  addPromise: (input: PromiseQuoteInput) => Promise<ManagedPromiseItem>;
  updatePromise: (id: string, input: PromiseServiceInput) => Promise<ManagedPromiseItem>;
  deletePromise: (id: string) => Promise<void>;
  addSermon: (input: AddSermonInput) => Promise<ManagedSermonItem>;
  editSermon: (id: string, input: UpdateSermonInput) => Promise<ManagedSermonItem>;
  deleteSermon: (id: string) => Promise<void>;
  addTestimony: (input: AddTestimonyInput) => Promise<ManagedTestimonyItem>;
  editTestimony: (id: string, input: UpdateTestimonyInput) => Promise<ManagedTestimonyItem>;
  deleteTestimony: (id: string) => Promise<void>;
  addEvent: (input: AddEventInput) => Promise<ManagedEventItem>;
  editEvent: (id: string, input: UpdateEventInput) => Promise<ManagedEventItem>;
  deleteEvent: (id: string) => Promise<void>;
  addBranch: (input: AddBranchInput) => Promise<ManagedBranchItem>;
  editBranch: (id: string, input: UpdateBranchInput) => Promise<ManagedBranchItem>;
  deleteBranch: (id: string) => Promise<void>;
  hideSeedBranch: (seedId: string) => Promise<void>;
  hideSeedSong: (seedId: string) => Promise<void>;
  hideSeedSermon: (seedId: string) => Promise<void>;
  updateSiteSettings: (
    input: SiteSettings,
    options?: SiteSettingsUploadOptions
  ) => Promise<SiteSettings>;
}

const ChurchContentContext = createContext<ChurchContentContextValue | undefined>(undefined);

export function ChurchContentProvider({ children }: { children: ReactNode }) {
  const [customSongs, setCustomSongs] = useState<ManagedSongItem[]>([]);
  const [customPhotos, setCustomPhotos] = useState<ManagedPhotoItem[]>([]);
  const [customPromises, setCustomPromises] = useState<ManagedPromiseItem[]>([]);
  const [customSermons, setCustomSermons] = useState<ManagedSermonItem[]>([]);
  const [customTestimonies, setCustomTestimonies] = useState<ManagedTestimonyItem[]>([]);
  const [customEvents, setCustomEvents] = useState<ManagedEventItem[]>([]);
  const [customBranches, setCustomBranches] = useState<ManagedBranchItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({});
  const [contentLoading, setContentLoading] = useState(true);
  const [contentError, setContentError] = useState<string | null>(null);

  const [adminSession, setAdminSession] = useState<VerifiedAdminSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshContent = useCallback(async () => {
    setContentError(null);
    try {
      const bundle = await fetchAllPublicContent();
      setCustomSongs(bundle.songs);
      setCustomPhotos(bundle.photos);
      setCustomPromises(bundle.promises);
      setCustomSermons(bundle.sermons);
      setCustomTestimonies(bundle.testimonies);
      setCustomEvents(bundle.events);
      setCustomBranches(bundle.branches);
      setSiteSettings(bundle.settings);
    } catch (err) {
      setContentError(
        err instanceof Error ? err.message : 'Unable to load website content from Supabase.'
      );
    } finally {
      setContentLoading(false);
    }
  }, []);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const verified = await getVerifiedAdminSession();
      setAdminSession(verified);
    } catch {
      setAdminSession(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
    void refreshAuthStatus();

    const unsubscribe = subscribeToAdminAuthChanges((_event, verifiedSession) => {
      setAdminSession(verifiedSession);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, [refreshContent, refreshAuthStatus]);

  const runAdminMutation = useCallback(async <T,>(action: () => Promise<T>): Promise<T> => {
    try {
      return await action();
    } catch (err) {
      if (
        err instanceof SupabaseServiceError &&
        (err.status === 401 || err.status === 403)
      ) {
        setAdminSession(null);
      }
      throw err;
    }
  }, []);

  const loginAdmin = useCallback(async (email: string, password: string) => {
    const verified = await signInAdmin(email, password);
    setAdminSession(verified);
    setAuthLoading(false);
  }, []);

  const logoutAdmin = useCallback(async () => {
    try {
      await signOutAdmin();
    } finally {
      setAdminSession(null);
    }
  }, []);

  const changeAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<void> => {
      await runAdminMutation(() =>
        changeSupabaseAdminPassword(currentPassword, newPassword)
      );
    },
    [runAdminMutation]
  );

  const addSong = useCallback(
    async (input: AddSongInput): Promise<ManagedSongItem> => {
      return runAdminMutation(async () => {
        const added = await createSong(input);
        setCustomSongs((prev) => [added, ...prev]);
        return added;
      });
    },
    [runAdminMutation]
  );

  const editSong = useCallback(
    async (id: string, input: UpdateSongInput): Promise<ManagedSongItem> => {
      return runAdminMutation(async () => {
        const updated = await updateSong(id, input);
        setCustomSongs((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      });
    },
    [runAdminMutation]
  );

  const deleteSong = useCallback(
    async (id: string): Promise<void> => {
      await runAdminMutation(async () => {
        await deleteSongRecord(id);
        setCustomSongs((prev) => prev.filter((item) => item.id !== id));
      });
    },
    [runAdminMutation]
  );

  const addPhoto = useCallback(
    async (input: AddPhotoInput): Promise<ManagedPhotoItem> => {
      return runAdminMutation(async () => {
        const added = await createGalleryPhoto(input);
        setCustomPhotos((prev) => [added, ...prev]);
        return added;
      });
    },
    [runAdminMutation]
  );

  const editPhoto = useCallback(
    async (id: string, input: UpdateGalleryPhotoInput): Promise<ManagedPhotoItem> => {
      return runAdminMutation(async () => {
        const updated = await updateGalleryPhoto(id, input);
        setCustomPhotos((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      });
    },
    [runAdminMutation]
  );

  const deletePhoto = useCallback(
    async (id: string): Promise<void> => {
      await runAdminMutation(async () => {
        await deleteGalleryPhoto(id);
        setCustomPhotos((prev) => prev.filter((item) => item.id !== id));
      });
    },
    [runAdminMutation]
  );

  const addPromise = useCallback(
    async (input: PromiseQuoteInput): Promise<ManagedPromiseItem> => {
      return runAdminMutation(async () => {
        const added = await createDailyPromise(input);
        setCustomPromises((prev) => [added, ...prev]);
        return added;
      });
    },
    [runAdminMutation]
  );

  const updatePromise = useCallback(
    async (id: string, input: PromiseServiceInput): Promise<ManagedPromiseItem> => {
      return runAdminMutation(async () => {
        const updated = await updateDailyPromise(id, input);
        setCustomPromises((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      });
    },
    [runAdminMutation]
  );

  const deletePromise = useCallback(
    async (id: string): Promise<void> => {
      await runAdminMutation(async () => {
        await deleteDailyPromise(id);
        setCustomPromises((prev) => prev.filter((item) => item.id !== id));
      });
    },
    [runAdminMutation]
  );

  const addSermon = useCallback(
    async (input: AddSermonInput): Promise<ManagedSermonItem> => {
      return runAdminMutation(async () => {
        const added = await createSermon(input);
        setCustomSermons((prev) => [added, ...prev]);
        return added;
      });
    },
    [runAdminMutation]
  );

  const editSermon = useCallback(
    async (id: string, input: UpdateSermonInput): Promise<ManagedSermonItem> => {
      return runAdminMutation(async () => {
        const updated = await updateSermon(id, input);
        setCustomSermons((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      });
    },
    [runAdminMutation]
  );

  const deleteSermon = useCallback(
    async (id: string): Promise<void> => {
      await runAdminMutation(async () => {
        await deleteSermonRecord(id);
        setCustomSermons((prev) => prev.filter((item) => item.id !== id));
      });
    },
    [runAdminMutation]
  );

  const addTestimony = useCallback(
    async (input: AddTestimonyInput): Promise<ManagedTestimonyItem> => {
      return runAdminMutation(async () => {
        const added = await createTestimony(input);
        setCustomTestimonies((prev) => [added, ...prev]);
        return added;
      });
    },
    [runAdminMutation]
  );

  const editTestimony = useCallback(
    async (
      id: string,
      input: UpdateTestimonyInput
    ): Promise<ManagedTestimonyItem> => {
      return runAdminMutation(async () => {
        const updated = await updateTestimony(id, input);
        setCustomTestimonies((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        return updated;
      });
    },
    [runAdminMutation]
  );

  const deleteTestimony = useCallback(
    async (id: string): Promise<void> => {
      await runAdminMutation(async () => {
        await deleteTestimonyRecord(id);
        setCustomTestimonies((prev) => prev.filter((item) => item.id !== id));
      });
    },
    [runAdminMutation]
  );

  const addEvent = useCallback(
    async (input: AddEventInput): Promise<ManagedEventItem> => {
      return runAdminMutation(async () => {
        const added = await createEvent(input);
        setCustomEvents((prev) => [added, ...prev]);
        return added;
      });
    },
    [runAdminMutation]
  );

  const editEvent = useCallback(
    async (id: string, input: UpdateEventInput): Promise<ManagedEventItem> => {
      return runAdminMutation(async () => {
        const updated = await updateEvent(id, input);
        setCustomEvents((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      });
    },
    [runAdminMutation]
  );

  const deleteEvent = useCallback(
    async (id: string): Promise<void> => {
      await runAdminMutation(async () => {
        await deleteEventRecord(id);
        setCustomEvents((prev) => prev.filter((item) => item.id !== id));
      });
    },
    [runAdminMutation]
  );

  const addBranch = useCallback(
    async (input: AddBranchInput): Promise<ManagedBranchItem> => {
      return runAdminMutation(async () => {
        const added = await createBranch(input);
        setCustomBranches((prev) => [added, ...prev]);
        return added;
      });
    },
    [runAdminMutation]
  );

  const editBranch = useCallback(
    async (id: string, input: UpdateBranchInput): Promise<ManagedBranchItem> => {
      return runAdminMutation(async () => {
        const updated = await updateBranch(id, input);
        setCustomBranches((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      });
    },
    [runAdminMutation]
  );

  const deleteBranch = useCallback(
    async (id: string): Promise<void> => {
      await runAdminMutation(async () => {
        await deleteBranchRecord(id);
        setCustomBranches((prev) => prev.filter((item) => item.id !== id));
      });
    },
    [runAdminMutation]
  );

  const updateSiteSettings = useCallback(
    async (
      input: SiteSettings,
      options?: SiteSettingsUploadOptions
    ): Promise<SiteSettings> => {
      return runAdminMutation(async () => {
        const saved = await upsertSiteSettings(input, options);
        setSiteSettings(saved);
        return saved;
      });
    },
    [runAdminMutation]
  );

  const parseHiddenSet = (raw?: string): Set<string> => {
    if (!raw) return new Set();
    try {
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []);
    } catch {
      return new Set();
    }
  };

  const hiddenSeedSongIds = useMemo(
    () => parseHiddenSet(siteSettings.hiddenSeedSongs),
    [siteSettings.hiddenSeedSongs]
  );

  const hiddenSeedSermonIds = useMemo(
    () => parseHiddenSet(siteSettings.hiddenSeedSermons),
    [siteSettings.hiddenSeedSermons]
  );

  const songs = useMemo<ManagedSongItem[]>(
    () => [
      ...customSongs,
      ...SONGS.filter((song) => !hiddenSeedSongIds.has(song.id)).map((song) => ({
        ...song,
        isCustom: false,
      })),
    ],
    [customSongs, hiddenSeedSongIds]
  );

  const photos = useMemo<ManagedPhotoItem[]>(
    () => [
      ...customPhotos,
      ...HERO_SLIDES.map((slide) => ({ ...slide, isCustom: false })),
    ],
    [customPhotos]
  );

  const promises = useMemo<ManagedPromiseItem[]>(
    () => [
      ...customPromises,
      ...DAILY_PROMISES.map((promise) => ({ ...promise, isCustom: false })),
    ],
    [customPromises]
  );

  const sermons = useMemo<ManagedSermonItem[]>(
    () => [
      ...customSermons,
      ...SERMONS.filter((sermon) => !hiddenSeedSermonIds.has(sermon.id)).map((sermon) => ({
        ...sermon,
        isCustom: false,
      })),
    ],
    [customSermons, hiddenSeedSermonIds]
  );

  const testimonies = useMemo<ManagedTestimonyItem[]>(
    () => [
      ...customTestimonies,
      ...TESTIMONIES.map((item) => ({ ...item, isCustom: false })),
    ],
    [customTestimonies]
  );

  const branches = useMemo<ManagedBranchItem[]>(
    () => [
      ...customBranches,
      ...BRANCH_CHURCHES.map((item) => ({ ...item, isCustom: false })),
    ],
    [customBranches]
  );

  const hiddenSeedBranchIds = useMemo<Set<string>>(() => {
    const raw = siteSettings.hiddenSeedBranches;
    if (!raw) return new Set();
    try {
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []);
    } catch {
      return new Set();
    }
  }, [siteSettings.hiddenSeedBranches]);

  const regionalBranches = useMemo<ManagedBranchItem[]>(() => {
    const customNames = new Set(
      customBranches.map((item) => item.name.trim().toLowerCase())
    );
    const activeSeedBranches: ManagedBranchItem[] = REGIONAL_SEED_BRANCHES.filter(
      (seed) =>
        !hiddenSeedBranchIds.has(seed.id) &&
        !customNames.has(seed.name.trim().toLowerCase())
    ).map((seed) => ({
      ...seed,
      isCustom: false,
      isSeed: true,
    }));
    return [...customBranches, ...activeSeedBranches];
  }, [customBranches, hiddenSeedBranchIds]);

  const hideSeedBranch = useCallback(
    async (seedId: string): Promise<void> => {
      await runAdminMutation(async () => {
        const nextSet = new Set(hiddenSeedBranchIds);
        nextSet.add(seedId);
        const serialized = JSON.stringify(Array.from(nextSet));
        const saved = await upsertSiteSettings({
          hiddenSeedBranches: serialized,
        });
        setSiteSettings(saved);
      });
    },
    [hiddenSeedBranchIds, runAdminMutation]
  );

  const hideSeedSong = useCallback(
    async (seedId: string): Promise<void> => {
      await runAdminMutation(async () => {
        const nextSet = new Set(hiddenSeedSongIds);
        nextSet.add(seedId);
        const saved = await upsertSiteSettings({
          hiddenSeedSongs: JSON.stringify(Array.from(nextSet)),
        });
        setSiteSettings(saved);
      });
    },
    [hiddenSeedSongIds, runAdminMutation]
  );

  const hideSeedSermon = useCallback(
    async (seedId: string): Promise<void> => {
      await runAdminMutation(async () => {
        const nextSet = new Set(hiddenSeedSermonIds);
        nextSet.add(seedId);
        const saved = await upsertSiteSettings({
          hiddenSeedSermons: JSON.stringify(Array.from(nextSet)),
        });
        setSiteSettings(saved);
      });
    },
    [hiddenSeedSermonIds, runAdminMutation]
  );

  const aayuthathariMagazines = useMemo<AayuthathariMagazineItem[]>(
    () => parseAayuthathariMagazines(siteSettings.aayuthathariMagazines),
    [siteSettings.aayuthathariMagazines]
  );

  const ministries = useMemo<ManagedMinistryRecord[]>(
    () => parseMinistriesCatalog(siteSettings.ministriesCatalog),
    [siteSettings.ministriesCatalog]
  );

  const managedTestimonials = useMemo<ManagedTestimonialRecord[]>(
    () => parseTestimonialsCatalog(siteSettings.testimonialsCatalog),
    [siteSettings.testimonialsCatalog]
  );

  const sanctuaryBanners = useMemo<ManagedBannerSlide[]>(
    () => parseManagedBanners(siteSettings.sanctuaryBanners),
    [siteSettings.sanctuaryBanners]
  );

  const fellowshipChurches = useMemo<FeaturedBranchChurch[]>(
    () => parseFellowshipChurches(siteSettings.fellowshipChurches),
    [siteSettings.fellowshipChurches]
  );

  const homeFeaturedContent = useMemo<HomeFeaturedContent | null>(
    () => parseHomeFeaturedContent(siteSettings.homeFeaturedContent),
    [siteSettings.homeFeaturedContent]
  );

  const authStatus = useMemo<AdminAuthStatus>(
    () => ({
      loading: authLoading,
      configured: true,
      envConfigured: true,
    }),
    [authLoading]
  );

  return (
    <ChurchContentContext.Provider
      value={{
        songs,
        photos,
        promises,
        sermons,
        testimonies,
        events: customEvents,
        branches,
        regionalBranches,
        fellowshipChurches,
        homeFeaturedContent,
        aayuthathariMagazines,
        ministries,
        managedTestimonials,
        sanctuaryBanners,
        siteSettings,
        customSongs,
        customPhotos,
        customPromises,
        customSermons,
        customTestimonies,
        customEvents,
        customBranches,
        contentLoading,
        contentError,
        authStatus,
        adminSession,
        adminProfile: adminSession?.profile ?? null,
        isAdminAuthenticated: Boolean(adminSession),
        refreshContent,
        refreshAuthStatus,
        loginAdmin,
        logoutAdmin,
        changeAdminPassword,
        addSong,
        editSong,
        deleteSong,
        addPhoto,
        editPhoto,
        deletePhoto,
        addPromise,
        updatePromise,
        deletePromise,
        addSermon,
        editSermon,
        deleteSermon,
        addTestimony,
        editTestimony,
        deleteTestimony,
        addEvent,
        editEvent,
        deleteEvent,
        addBranch,
        editBranch,
        deleteBranch,
        hideSeedBranch,
        hideSeedSong,
        hideSeedSermon,
        updateSiteSettings,
      }}
    >
      {children}
    </ChurchContentContext.Provider>
  );
}

export function useChurchContent() {
  const ctx = useContext(ChurchContentContext);
  if (!ctx) {
    throw new Error('useChurchContent must be used within ChurchContentProvider');
  }
  return ctx;
}
