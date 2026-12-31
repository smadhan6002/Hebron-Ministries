import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  ImagePlus,
  Images,
  Link2,
  Lock,
  LogOut,
  Music,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useChurchContent,
  type ManagedBranchItem,
  type ManagedEventItem,
  type ManagedPhotoItem,
  type ManagedPromiseItem,
  type ManagedSermonItem,
  type ManagedSongItem,
  type ManagedTestimonyItem,
} from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { isValidSafeImageSrc, parseYouTubeLink } from '../lib/mediaUtils';
import {
  deleteMembershipApplication,
  deletePrayerRequest,
  listMembershipApplications,
  listPrayerRequests,
  updateMembershipApplication,
  updatePrayerRequest,
  type MembershipApplicationRecord,
  type MembershipApplicationStatus,
  type PrayerRequestRecord,
  type PrayerRequestStatus,
} from '../services/formsService';
import {
  MembershipApplicationsAdminPanel,
  PrayerRequestsAdminPanel,
} from './admin/AdminSubmissionsPanels';
import {
  MagazineOrdersAdminPanel,
  OfferingsAdminPanel,
} from './admin/AdminOfferingsAndOrdersPanels';
import { AdminFellowshipChurchesPanel } from './admin/AdminFellowshipChurchesPanel';
import { AdminHomeFeaturedContentPanel } from './admin/AdminHomeFeaturedContentPanel';
import { AdminMagazinePanel } from './admin/AdminMagazinePanel';
import { AdminMinistriesPanel } from './admin/AdminMinistriesPanel';
import { AdminSanctuaryMediaPanel } from './admin/AdminSanctuaryMediaPanel';
import { AdminTestimonialsPanel } from './admin/AdminTestimonialsPanel';
import { AdminThemeCustomizerPanel } from './admin/AdminThemeCustomizerPanel';
import { GoldRule } from './Reveal';

type AdminTab =
  | 'all'
  | 'prayer-requests'
  | 'memberships'
  | 'offerings'
  | 'magazine-orders'
  | 'promises'
  | 'home-featured'
  | 'photos'
  | 'songs'
  | 'sermons'
  | 'magazine'
  | 'ministries'
  | 'branches'
  | 'testimonies'
  | 'settings'
  | 'theme'
  | 'security';
type PhotoInputMode = 'upload' | 'url';

type SiteImageSlotKey =
  | 'churchLogoImage'
  | 'pastorPortraitImage'
  | 'familyPhotoImage'
  | 'hlcImage'
  | 'magazineCoverImage';

export function AdminPage() {
  const { lang, t } = useLanguage();
  const { currentPage, navigateTo } = useNavigation();
  const {
    songs,
    photos,
    promises,
    sermons,
    testimonies,
    events,
    regionalBranches,
    siteSettings,
    customSongs,
    customPhotos,
    customPromises,
    contentLoading,
    contentError,
    authStatus,
    adminSession,
    adminProfile,
    isAdminAuthenticated,
    refreshContent,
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
  } = useChurchContent();

  // Auth form states (Supabase email + password)
  const [loginEmail, setLoginEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [currentAdminPassword, setCurrentAdminPassword] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showSecurityPasswords, setShowSecurityPasswords] = useState(false);
  const [passwordChangeError, setPasswordChangeError] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState('');
  const [passwordChangeSubmitting, setPasswordChangeSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard navigation & filtering
  const [activeTab, setActiveTab] = useState<AdminTab>('all');
  const [songQuery, setSongQuery] = useState('');
  const [copiedSongId, setCopiedSongId] = useState<string | null>(null);

  // Submissions Inbox state (fetched only for verified admin sessions)
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequestRecord[]>([]);
  const [membershipApplications, setMembershipApplications] = useState<
    MembershipApplicationRecord[]
  >([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [submissionsError, setSubmissionsError] = useState('');

  // Add / Edit Song Details form state
  const [editingSongId, setEditingSongId] = useState<string | null>(null);
  const [editingSongIsSeed, setEditingSongIsSeed] = useState(false);
  const [songName, setSongName] = useState('');
  const [songNameTa, setSongNameTa] = useState('');
  const [songLink, setSongLink] = useState('');
  const [songError, setSongError] = useState('');
  const [songSuccess, setSongSuccess] = useState('');
  const [songSubmitting, setSongSubmitting] = useState(false);
  const [songPendingDelete, setSongPendingDelete] = useState<ManagedSongItem | null>(null);
  const [songDeleting, setSongDeleting] = useState(false);

  // Add / Edit Photo form state
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [photoMode, setPhotoMode] = useState<PhotoInputMode>('upload');
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoSubtitle, setPhotoSubtitle] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoFileName, setPhotoFileName] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [photoSuccess, setPhotoSuccess] = useState('');
  const [photoSubmitting, setPhotoSubmitting] = useState(false);
  const [failedPreview, setFailedPreview] = useState(false);
  const [failedGalleryImages, setFailedGalleryImages] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Daily Promise Archive form state
  const [editingPromiseId, setEditingPromiseId] = useState<string | null>(null);
  const [editingIsCustom, setEditingIsCustom] = useState(false);
  const [promiseReference, setPromiseReference] = useState('');
  const [promiseVerse, setPromiseVerse] = useState('');
  const [promiseReflection, setPromiseReflection] = useState('');
  const [promiseImageMode, setPromiseImageMode] = useState<'upload' | 'url'>('upload');
  const [promiseImageUrl, setPromiseImageUrl] = useState('');
  const [promiseDataUrl, setPromiseDataUrl] = useState('');
  const [promiseFile, setPromiseFile] = useState<File | null>(null);
  const [promiseFileName, setPromiseFileName] = useState('');
  const [promiseError, setPromiseError] = useState('');
  const [promiseSuccess, setPromiseSuccess] = useState('');
  const [promiseSubmitting, setPromiseSubmitting] = useState(false);
  const [promisePendingDelete, setPromisePendingDelete] = useState<ManagedPromiseItem | null>(null);
  const [promiseDeleting, setPromiseDeleting] = useState(false);
  const promiseFileInputRef = useRef<HTMLInputElement | null>(null);

  // Sermons form state
  const [editingSermonId, setEditingSermonId] = useState<string | null>(null);
  const [editingSermonIsSeed, setEditingSermonIsSeed] = useState(false);
  const [sermonTitle, setSermonTitle] = useState('');
  const [sermonSpeaker, setSermonSpeaker] = useState('Bishop Rev. Dr. K. B. Edison');
  const [sermonUrl, setSermonUrl] = useState('');
  const [sermonError, setSermonError] = useState('');
  const [sermonSuccess, setSermonSuccess] = useState('');
  const [sermonSubmitting, setSermonSubmitting] = useState(false);
  const [sermonPendingDelete, setSermonPendingDelete] = useState<ManagedSermonItem | null>(null);
  const [sermonDeleting, setSermonDeleting] = useState(false);

  // Testimonies form state
  const [editingTestimonyId, setEditingTestimonyId] = useState<string | null>(null);
  const [testimonyAuthor, setTestimonyAuthor] = useState('');
  const [testimonyLocation, setTestimonyLocation] = useState('Chennai Congregation');
  const [testimonyQuote, setTestimonyQuote] = useState('');
  const [testimonyError, setTestimonyError] = useState('');
  const [testimonySuccess, setTestimonySuccess] = useState('');
  const [testimonySubmitting, setTestimonySubmitting] = useState(false);

  // Events form state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('Hebron Castle Church Sanctuary');
  const [eventDescription, setEventDescription] = useState('');
  const [eventError, setEventError] = useState('');
  const [eventSuccess, setEventSuccess] = useState('');
  const [eventSubmitting, setEventSubmitting] = useState(false);

  // Branches form state
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [editingBranchIsSeed, setEditingBranchIsSeed] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchCity, setBranchCity] = useState('');
  const [branchPhone, setBranchPhone] = useState('');
  const [branchTiming, setBranchTiming] = useState('');
  const [branchError, setBranchError] = useState('');
  const [branchSuccess, setBranchSuccess] = useState('');
  const [branchSubmitting, setBranchSubmitting] = useState(false);
  const [branchPendingDelete, setBranchPendingDelete] = useState<ManagedBranchItem | null>(null);
  const [branchDeleting, setBranchDeleting] = useState(false);

  // Site Text & Contact settings form state
  const [churchName, setChurchName] = useState(siteSettings.churchName ?? '');
  const [mottoVerse, setMottoVerse] = useState(siteSettings.mottoVerse ?? '');
  const [mottoReference, setMottoReference] = useState(siteSettings.mottoReference ?? '');
  const [phoneDisplay, setPhoneDisplay] = useState(siteSettings.phoneDisplay ?? '');
  const [contactEmail, setContactEmail] = useState(siteSettings.email ?? '');
  const [contactAddress, setContactAddress] = useState(siteSettings.address ?? '');
  const [ministriesAddress, setMinistriesAddress] = useState(siteSettings.ministriesAddress ?? '');
  const [ministriesPhone, setMinistriesPhone] = useState(siteSettings.ministriesPhone ?? '');
  const [servicesHeading, setServicesHeading] = useState(siteSettings.servicesHeading ?? '');
  const [servicesIntro, setServicesIntro] = useState(siteSettings.servicesIntro ?? '');
  const [service1Label, setService1Label] = useState(siteSettings.service1Label ?? '');
  const [service1Timing, setService1Timing] = useState(siteSettings.service1Timing ?? '');
  const [service1Note, setService1Note] = useState(siteSettings.service1Note ?? '');
  const [service2Label, setService2Label] = useState(siteSettings.service2Label ?? '');
  const [service2Timing, setService2Timing] = useState(siteSettings.service2Timing ?? '');
  const [service2Note, setService2Note] = useState(siteSettings.service2Note ?? '');
  const [service3Label, setService3Label] = useState(siteSettings.service3Label ?? '');
  const [service3Timing, setService3Timing] = useState(siteSettings.service3Timing ?? '');
  const [service3Note, setService3Note] = useState(siteSettings.service3Note ?? '');
  const [pastorName, setPastorName] = useState(siteSettings.pastorName ?? '');
  const [pastorDesignation, setPastorDesignation] = useState(siteSettings.pastorDesignation ?? '');
  const [pastorBio, setPastorBio] = useState(siteSettings.pastorBio ?? '');
  const [ministriesTitle, setMinistriesTitle] = useState(siteSettings.ministriesTitle ?? '');
  const [ministriesDescription, setMinistriesDescription] = useState(siteSettings.ministriesDescription ?? '');
  const [magazineTitle, setMagazineTitle] = useState(siteSettings.magazineTitle ?? '');
  const [magazineDescription, setMagazineDescription] = useState(siteSettings.magazineDescription ?? '');
  const [hlcTitle, setHlcTitle] = useState(siteSettings.hlcTitle ?? '');
  const [hlcDescription, setHlcDescription] = useState(siteSettings.hlcDescription ?? '');
  const [ministriesPageHeading, setMinistriesPageHeading] = useState(siteSettings.ministriesPageHeading ?? '');
  const [ministriesPageIntro, setMinistriesPageIntro] = useState(siteSettings.ministriesPageIntro ?? '');
  const [testimoniesHeading, setTestimoniesHeading] = useState(siteSettings.testimoniesHeading ?? '');
  const [contactHeading, setContactHeading] = useState(siteSettings.contactHeading ?? '');
  const [contactIntro, setContactIntro] = useState(siteSettings.contactIntro ?? '');
  const [offeringHeading, setOfferingHeading] = useState(siteSettings.offeringHeading ?? '');
  const [offeringIntro, setOfferingIntro] = useState(siteSettings.offeringIntro ?? '');
  const [whatsappNumber, setWhatsappNumber] = useState(siteSettings.whatsappNumber ?? '');
  const [churchLogoImage, setChurchLogoImage] = useState(siteSettings.churchLogoImage ?? '');
  const [pastorPortraitImage, setPastorPortraitImage] = useState(siteSettings.pastorPortraitImage ?? '');
  const [familyPhotoImage, setFamilyPhotoImage] = useState(siteSettings.familyPhotoImage ?? '');
  const [hlcImage, setHlcImage] = useState(siteSettings.hlcImage ?? '');
  const [magazineCoverImage, setMagazineCoverImage] = useState(siteSettings.magazineCoverImage ?? '');
  const [siteImageFiles, setSiteImageFiles] = useState<Partial<Record<SiteImageSlotKey, File>>>({});
  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');
  const [settingsSubmitting, setSettingsSubmitting] = useState(false);

  useEffect(() => {
    setChurchName(siteSettings.churchName ?? '');
    setMottoVerse(siteSettings.mottoVerse ?? '');
    setMottoReference(siteSettings.mottoReference ?? '');
    setPhoneDisplay(siteSettings.phoneDisplay ?? '');
    setContactEmail(siteSettings.email ?? '');
    setContactAddress(siteSettings.address ?? '');
    setMinistriesAddress(siteSettings.ministriesAddress ?? '');
    setMinistriesPhone(siteSettings.ministriesPhone ?? '');
    setServicesHeading(siteSettings.servicesHeading ?? '');
    setServicesIntro(siteSettings.servicesIntro ?? '');
    setService1Label(siteSettings.service1Label ?? '');
    setService1Timing(siteSettings.service1Timing ?? '');
    setService1Note(siteSettings.service1Note ?? '');
    setService2Label(siteSettings.service2Label ?? '');
    setService2Timing(siteSettings.service2Timing ?? '');
    setService2Note(siteSettings.service2Note ?? '');
    setService3Label(siteSettings.service3Label ?? '');
    setService3Timing(siteSettings.service3Timing ?? '');
    setService3Note(siteSettings.service3Note ?? '');
    setPastorName(siteSettings.pastorName ?? '');
    setPastorDesignation(siteSettings.pastorDesignation ?? '');
    setPastorBio(siteSettings.pastorBio ?? '');
    setMinistriesTitle(siteSettings.ministriesTitle ?? '');
    setMinistriesDescription(siteSettings.ministriesDescription ?? '');
    setMagazineTitle(siteSettings.magazineTitle ?? '');
    setMagazineDescription(siteSettings.magazineDescription ?? '');
    setHlcTitle(siteSettings.hlcTitle ?? '');
    setHlcDescription(siteSettings.hlcDescription ?? '');
    setMinistriesPageHeading(siteSettings.ministriesPageHeading ?? '');
    setMinistriesPageIntro(siteSettings.ministriesPageIntro ?? '');
    setTestimoniesHeading(siteSettings.testimoniesHeading ?? '');
    setContactHeading(siteSettings.contactHeading ?? '');
    setContactIntro(siteSettings.contactIntro ?? '');
    setOfferingHeading(siteSettings.offeringHeading ?? '');
    setOfferingIntro(siteSettings.offeringIntro ?? '');
    setWhatsappNumber(siteSettings.whatsappNumber ?? '');
    setChurchLogoImage(siteSettings.churchLogoImage ?? '');
    setPastorPortraitImage(siteSettings.pastorPortraitImage ?? '');
    setFamilyPhotoImage(siteSettings.familyPhotoImage ?? '');
    setHlcImage(siteSettings.hlcImage ?? '');
    setMagazineCoverImage(siteSettings.magazineCoverImage ?? '');
  }, [siteSettings]);

  const loadSubmissions = useCallback(async () => {
    if (!isAdminAuthenticated) return;
    setSubmissionsLoading(true);
    setSubmissionsError('');
    try {
      const [prayerList, membershipList] = await Promise.all([
        listPrayerRequests(),
        listMembershipApplications(),
      ]);
      setPrayerRequests(prayerList);
      setMembershipApplications(membershipList);
    } catch (err) {
      setSubmissionsError(
        err instanceof Error
          ? err.message
          : t('Could not load submissions from Supabase.', 'விண்ணப்பங்களைப் பெற முடியவில்லை.')
      );
    } finally {
      setSubmissionsLoading(false);
    }
  }, [isAdminAuthenticated, t]);

  useEffect(() => {
    if (authStatus.loading || currentPage !== 'admin') return;
    const expectedPath = isAdminAuthenticated ? '/admin' : '/admin/login';
    if (window.location.pathname !== expectedPath || window.location.hash) {
      window.history.replaceState(null, '', expectedPath);
    }
  }, [authStatus.loading, isAdminAuthenticated, currentPage]);

  useEffect(() => {
    if (isAdminAuthenticated) {
      void loadSubmissions();
    } else {
      setPrayerRequests([]);
      setMembershipApplications([]);
      setSubmissionsError('');
    }
  }, [isAdminAuthenticated, loadSubmissions]);

  const handleSiteImageFile = (
    slotKey: SiteImageSlotKey,
    file: File | undefined,
    setter: (value: string) => void
  ) => {
    if (!file) return;
    setSettingsError('');

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setSettingsError(
        t(
          'Please select a PNG, JPG, or WebP image file.',
          'PNG, JPG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.'
        )
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSettingsError(
        t(
          'Image file size must be 5 MB or smaller.',
          'படத்தின் அளவு 5 MB-க்கு குறைவாக இருக்க வேண்டும்.'
        )
      );
      return;
    }

    setSiteImageFiles((prev) => ({ ...prev, [slotKey]: file }));
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const parsedSongPreview = useMemo(() => parseYouTubeLink(songLink), [songLink]);

  const filteredSongs = useMemo(() => {
    const q = songQuery.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.titleTa.toLowerCase().includes(q) ||
        s.url.toLowerCase().includes(q)
    );
  }, [songs, songQuery]);

  const activePhotoPreviewSrc =
    photoMode === 'upload'
      ? photoDataUrl
      : isValidSafeImageSrc(photoUrl)
        ? photoUrl.trim()
        : '';

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError('');

    if (!loginEmail.trim()) {
      setAuthError(
        t('Please enter your admin email address.', 'நிர்வாக மின்னஞ்சல் முகவரியை உள்ளிடவும்.')
      );
      return;
    }

    if (!password) {
      setAuthError(t('Please enter your admin password.', 'நிர்வாக கடவுச்சொல்லை உள்ளிடவும்.'));
      return;
    }

    setAuthSubmitting(true);
    try {
      await loginAdmin(loginEmail, password);
      setPassword('');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : t('Sign in failed.', 'உள்நுழைவு தோல்வியடைந்தது.')
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handlePasswordChangeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (passwordChangeSubmitting) return;
    setPasswordChangeError('');
    setPasswordChangeSuccess('');

    if (!currentAdminPassword) {
      setPasswordChangeError(
        t('Please enter your current password.', 'தற்போதைய கடவுச்சொல்லை உள்ளிடவும்.')
      );
      return;
    }
    if (newAdminPassword.length < 8) {
      setPasswordChangeError(
        t(
          'New password must be at least 8 characters long.',
          'புதிய கடவுச்சொல் குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்.'
        )
      );
      return;
    }
    if (newAdminPassword !== confirmNewPassword) {
      setPasswordChangeError(
        t(
          'New password and confirmation do not match.',
          'புதிய கடவுச்சொல்லும் உறுதிப்படுத்தலும் பொருந்தவில்லை.'
        )
      );
      return;
    }
    if (newAdminPassword === currentAdminPassword) {
      setPasswordChangeError(
        t(
          'Please choose a new password different from your current one.',
          'தற்போதைய கடவுச்சொல்லிலிருந்து வேறுபட்ட புதிய கடவுச்சொல்லை உள்ளிடவும்.'
        )
      );
      return;
    }

    setPasswordChangeSubmitting(true);
    try {
      await changeAdminPassword(currentAdminPassword, newAdminPassword);
      setCurrentAdminPassword('');
      setNewAdminPassword('');
      setConfirmNewPassword('');
      setPasswordChangeSuccess(
        t(
          'Admin password updated successfully via Supabase Auth.',
          'நிர்வாக கடவுச்சொல் வெற்றிகரமாக மாற்றப்பட்டது.'
        )
      );
    } catch (err) {
      setPasswordChangeError(
        err instanceof Error
          ? err.message
          : t('Could not update password.', 'கடவுச்சொல்லை மாற்ற முடியவில்லை.')
      );
    } finally {
      setPasswordChangeSubmitting(false);
    }
  };

  const resetSongForm = () => {
    setEditingSongId(null);
    setSongName('');
    setSongNameTa('');
    setSongLink('');
  };

  const handleStartEditSong = (song: ManagedSongItem) => {
    setSongError('');
    setSongSuccess('');
    setEditingSongId(song.id);
    setEditingSongIsSeed(!song.isCustom);
    setSongName(song.title);
    setSongNameTa(song.titleTa !== song.title ? song.titleTa : '');
    setSongLink(song.url);
    document
      .getElementById('admin-song-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleConfirmDeleteSong = async () => {
    if (!songPendingDelete || songDeleting) return;
    setSongDeleting(true);
    setSongError('');
    setSongSuccess('');
    const target = songPendingDelete;
    try {
      if (target.isCustom) {
        await deleteSong(target.id);
      } else {
        await hideSeedSong(target.id);
      }
      if (editingSongId === target.id) {
        resetSongForm();
        setEditingSongIsSeed(false);
      }
      setSongPendingDelete(null);
      setSongSuccess(t(`Deleted "${target.title}".`, `"${target.titleTa}" பாடல் நீக்கப்பட்டது.`));
    } catch (err) {
      setSongError(err instanceof Error ? err.message : t('Could not delete song.', 'நீக்க முடியவில்லை.'));
    } finally {
      setSongDeleting(false);
    }
  };

  const handleAddSong = async (e: FormEvent) => {
    e.preventDefault();
    if (songSubmitting) return;
    setSongError('');
    setSongSuccess('');

    if (songName.trim().length < 2) {
      setSongError(
        t('Please enter the name of the song.', 'பாடலின் பெயரை உள்ளிடவும்.')
      );
      return;
    }

    if (!parseYouTubeLink(songLink)) {
      setSongError(
        t(
          'Please enter a valid YouTube song link (youtube.com or youtu.be).',
          'சரியான YouTube பாடல் இணைப்பை உள்ளிடவும்.'
        )
      );
      return;
    }

    setSongSubmitting(true);
    try {
      if (editingSongId) {
        if (editingSongIsSeed) {
          const created = await addSong({
            title: songName.trim(),
            titleTa: songNameTa.trim() || songName.trim(),
            url: songLink.trim(),
          });
          await hideSeedSong(editingSongId);
          resetSongForm();
          setEditingSongIsSeed(false);
          setSongSuccess(
            t(
              `Updated "${created.title}" in the Song Section.`,
              `"${created.titleTa}" பாடல் புதுப்பிக்கப்பட்டது.`
            )
          );
        } else {
          const updated = await editSong(editingSongId, {
            title: songName.trim(),
            titleTa: songNameTa.trim() || songName.trim(),
            url: songLink.trim(),
          });
          resetSongForm();
          setSongSuccess(
            t(
              `Updated "${updated.title}" in the Song Section.`,
              `"${updated.titleTa}" பாடல் புதுப்பிக்கப்பட்டது.`
            )
          );
        }
      } else {
        const created = await addSong({
          title: songName.trim(),
          titleTa: songNameTa.trim() || undefined,
          url: songLink.trim(),
        });
        resetSongForm();
        setSongSuccess(
          t(
            `Added "${created.title}" to the Song Section and Hebron Songs library.`,
            `"${created.titleTa}" பாடல் பிரிவில் சேர்க்கப்பட்டது.`
          )
        );
      }
    } catch (err) {
      setSongError(
        err instanceof Error ? err.message : t('Could not save song.', 'பாடலைச் சேமிக்க முடியவில்லை.')
      );
    } finally {
      setSongSubmitting(false);
    }
  };

  const readValidatedImageFile = (
    file: File | undefined,
    onError: (msg: string) => void,
    onSuccess: (fileObj: File, dataUrl: string, fileName: string) => void
  ) => {
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onError(
        t(
          'Please select a PNG, JPG, or WebP image file.',
          'PNG, JPG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.'
        )
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      onError(
        t(
          'Image file size must be 5 MB or smaller.',
          'படத்தின் அளவு 5 MB-க்கு குறைவாக இருக்க வேண்டும்.'
        )
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSuccess(file, reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    setFailedPreview(false);
    readValidatedImageFile(e.target.files?.[0], setPhotoError, (file, dataUrl, name) => {
      setPhotoFile(file);
      setPhotoDataUrl(dataUrl);
      setPhotoFileName(name);
    });
  };

  const handlePromiseFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPromiseError('');
    readValidatedImageFile(e.target.files?.[0], setPromiseError, (file, dataUrl, name) => {
      setPromiseFile(file);
      setPromiseDataUrl(dataUrl);
      setPromiseFileName(name);
    });
  };

  const resetPhotoForm = () => {
    setEditingPhotoId(null);
    setPhotoTitle('');
    setPhotoSubtitle('');
    setPhotoUrl('');
    setPhotoDataUrl('');
    setPhotoFile(null);
    setPhotoFileName('');
    setFailedPreview(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartEditPhoto = (photo: ManagedPhotoItem) => {
    setPhotoError('');
    setPhotoSuccess('');
    setEditingPhotoId(photo.id);
    setPhotoTitle(photo.caption);
    setPhotoSubtitle(photo.subtitle);
    setPhotoMode('url');
    setPhotoUrl(photo.src);
    setPhotoDataUrl('');
    setPhotoFile(null);
    setPhotoFileName('');
    setFailedPreview(false);
    document
      .getElementById('admin-photo-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddPhoto = async (e: FormEvent) => {
    e.preventDefault();
    if (photoSubmitting) return;
    setPhotoError('');
    setPhotoSuccess('');

    if (photoTitle.trim().length < 2) {
      setPhotoError(
        t('Please enter a photo title or caption.', 'புகைப்படத் தலைப்பை உள்ளிடவும்.')
      );
      return;
    }

    if (photoMode === 'upload' && !photoFile && !photoDataUrl && !editingPhotoId) {
      setPhotoError(
        t('Please select a photo file to upload.', 'பதிவேற்ற ஒரு புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.')
      );
      return;
    }

    if (photoMode === 'url' && !isValidSafeImageSrc(photoUrl)) {
      setPhotoError(
        t(
          'Please enter a valid image URL (https://...) or sanctuary /assets/ path.',
          'சரியான பட URL அல்லது /assets/ பாதையை உள்ளிடவும்.'
        )
      );
      return;
    }

    setPhotoSubmitting(true);
    try {
      const mediaPayload = {
        caption: photoTitle.trim(),
        subtitle: photoSubtitle.trim() || undefined,
        file: photoMode === 'upload' ? (photoFile ?? undefined) : undefined,
        imageDataUrl:
          photoMode === 'upload' && !photoFile ? photoDataUrl || undefined : undefined,
        imageUrl: photoMode === 'url' ? photoUrl.trim() : undefined,
      };

      if (editingPhotoId) {
        const updated = await editPhoto(editingPhotoId, mediaPayload);
        resetPhotoForm();
        setPhotoSuccess(
          t(
            `Updated "${updated.caption}" in the Photo Section.`,
            `"${updated.caption}" புகைப்படம் புதுப்பிக்கப்பட்டது.`
          )
        );
      } else {
        const created = await addPhoto(mediaPayload);
        resetPhotoForm();
        setPhotoSuccess(
          t(
            `Added "${created.caption}" to the Photo Section and Home Sanctuary Carousel.`,
            `"${created.caption}" புகைப்படப் பிரிவில் சேர்க்கப்பட்டது.`
          )
        );
      }
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : t('Could not save photo.', 'புகைப்படத்தைச் சேமிக்க முடியவில்லை.')
      );
    } finally {
      setPhotoSubmitting(false);
    }
  };

  const handleCopyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSongId(id);
      window.setTimeout(() => setCopiedSongId(null), 2000);
    } catch {
      setCopiedSongId(null);
    }
  };

  const resetPromiseForm = () => {
    setEditingPromiseId(null);
    setEditingIsCustom(false);
    setPromiseReference('');
    setPromiseVerse('');
    setPromiseReflection('');
    setPromiseImageUrl('');
    setPromiseDataUrl('');
    setPromiseFile(null);
    setPromiseFileName('');
    if (promiseFileInputRef.current) {
      promiseFileInputRef.current.value = '';
    }
  };

  const handleStartEditPromise = (item: ManagedPromiseItem) => {
    setPromiseError('');
    setPromiseSuccess('');
    setEditingPromiseId(item.id);
    setEditingIsCustom(Boolean(item.isCustom));
    setPromiseReference(item.reference);
    setPromiseVerse(item.verse || '');
    setPromiseReflection(item.reflection || '');
    if (item.imageSrc) {
      setPromiseImageMode('url');
      setPromiseImageUrl(item.imageSrc);
      setPromiseDataUrl('');
      setPromiseFileName('');
    } else {
      setPromiseImageMode('upload');
      setPromiseImageUrl('');
      setPromiseDataUrl('');
      setPromiseFileName('');
    }
    document
      .getElementById('admin-promise-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleConfirmDeletePromise = async () => {
    if (!promisePendingDelete || promiseDeleting) return;
    setPromiseDeleting(true);
    setPromiseError('');
    setPromiseSuccess('');
    const target = promisePendingDelete;
    try {
      await deletePromise(target.id);
      if (editingPromiseId === target.id) {
        resetPromiseForm();
      }
      setPromisePendingDelete(null);
      setPromiseSuccess(
        t(`Deleted "${target.reference}".`, `"${target.referenceTa}" நீக்கப்பட்டது.`)
      );
    } catch (err) {
      setPromiseError(
        err instanceof Error ? err.message : t('Could not delete promise quote.', 'நீக்க முடியவில்லை.')
      );
    } finally {
      setPromiseDeleting(false);
    }
  };

  const activePromisePreviewSrc =
    promiseImageMode === 'upload'
      ? promiseDataUrl
      : isValidSafeImageSrc(promiseImageUrl)
        ? promiseImageUrl.trim()
        : '';

  const handleSavePromise = async (e: FormEvent) => {
    e.preventDefault();
    if (promiseSubmitting) return;
    setPromiseError('');
    setPromiseSuccess('');

    const hasTextContent =
      Boolean(promiseReference.trim()) ||
      Boolean(promiseVerse.trim()) ||
      Boolean(promiseReflection.trim());
    const hasImageInput =
      (promiseImageMode === 'upload' && (Boolean(promiseFile) || Boolean(promiseDataUrl))) ||
      (promiseImageMode === 'url' && isValidSafeImageSrc(promiseImageUrl));

    if (!hasImageInput && !hasTextContent) {
      setPromiseError(
        t(
          'Please upload a Promise Word image or enter a Promise Quote.',
          'வாக்குத்தத்த படம் அல்லது வசனத்தை உள்ளிடவும்.'
        )
      );
      return;
    }

    if (promiseImageMode === 'url' && promiseImageUrl.trim() && !isValidSafeImageSrc(promiseImageUrl)) {
      setPromiseError(
        t(
          'Please enter a valid image URL (https://...) or /assets/ path.',
          'சரியான பட URL அல்லது /assets/ பாதையை உள்ளிடவும்.'
        )
      );
      return;
    }

    setPromiseSubmitting(true);
    try {
      const payload = {
        reference: promiseReference.trim() || undefined,
        verse: promiseVerse.trim() || undefined,
        reflection: promiseReflection.trim() || undefined,
        file: promiseImageMode === 'upload' ? (promiseFile ?? undefined) : undefined,
        imageDataUrl:
          promiseImageMode === 'upload' && !promiseFile ? promiseDataUrl || undefined : undefined,
        imageUrl:
          promiseImageMode === 'url' && promiseImageUrl.trim()
            ? promiseImageUrl.trim()
            : undefined,
      };

      if (editingPromiseId && editingIsCustom) {
        const updated = await updatePromise(editingPromiseId, payload);
        setPromiseSuccess(
          t(
            `Updated "${updated.reference}" in the Daily Promise Archive.`,
            `"${updated.referenceTa}" தினசரி வாக்குத்தத்தத் தொகுப்பில் புதுப்பிக்கப்பட்டது.`
          )
        );
      } else {
        const created = await addPromise(payload);
        setPromiseSuccess(
          t(
            `Published "${created.reference}" as Today’s Promise Word.`,
            `"${created.referenceTa}" இன்றைய வாக்குத்தத்தமாக வெளியிடப்பட்டது.`
          )
        );
      }
      resetPromiseForm();
    } catch (err) {
      setPromiseError(
        err instanceof Error
          ? err.message
          : t('Could not save promise image.', 'வாக்குத்தத்த படத்தைச் சேமிக்க முடியவில்லை.')
      );
    } finally {
      setPromiseSubmitting(false);
    }
  };

  const resetSermonForm = () => {
    setEditingSermonId(null);
    setSermonTitle('');
    setSermonSpeaker('Bishop Rev. Dr. K. B. Edison');
    setSermonUrl('');
  };

  const handleStartEditSermon = (sermon: ManagedSermonItem) => {
    setSermonError('');
    setSermonSuccess('');
    setEditingSermonId(sermon.id);
    setEditingSermonIsSeed(!sermon.isCustom);
    setSermonTitle(sermon.titlePlaceholder);
    setSermonSpeaker(sermon.speakerPlaceholder);
    setSermonUrl(sermon.url);
    document
      .getElementById('admin-sermon-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleConfirmDeleteSermon = async () => {
    if (!sermonPendingDelete || sermonDeleting) return;
    setSermonDeleting(true);
    setSermonError('');
    setSermonSuccess('');
    const target = sermonPendingDelete;
    try {
      if (target.isCustom) {
        await deleteSermon(target.id);
      } else {
        await hideSeedSermon(target.id);
      }
      if (editingSermonId === target.id) {
        resetSermonForm();
        setEditingSermonIsSeed(false);
      }
      setSermonPendingDelete(null);
      setSermonSuccess(
        t(`Deleted "${target.titlePlaceholder}".`, `"${target.titlePlaceholder}" நீக்கப்பட்டது.`)
      );
    } catch (err) {
      setSermonError(err instanceof Error ? err.message : t('Could not delete sermon.', 'நீக்க முடியவில்லை.'));
    } finally {
      setSermonDeleting(false);
    }
  };

  const handleAddSermon = async (e: FormEvent) => {
    e.preventDefault();
    if (sermonSubmitting) return;
    setSermonError('');
    setSermonSuccess('');
    if (sermonTitle.trim().length < 2) {
      setSermonError(t('Please enter the sermon title.', 'செய்தியின் தலைப்பை உள்ளிடவும்.'));
      return;
    }
    if (!parseYouTubeLink(sermonUrl)) {
      setSermonError(t('Please paste a valid YouTube link.', 'சரியான YouTube இணைப்பை உள்ளிடவும்.'));
      return;
    }
    setSermonSubmitting(true);
    try {
      if (editingSermonId) {
        if (editingSermonIsSeed) {
          const created = await addSermon({
            title: sermonTitle.trim(),
            speaker: sermonSpeaker.trim() || undefined,
            url: sermonUrl.trim(),
          });
          await hideSeedSermon(editingSermonId);
          resetSermonForm();
          setEditingSermonIsSeed(false);
          setSermonSuccess(
            t(`Updated "${created.titlePlaceholder}" in Sermons.`, `"${created.titlePlaceholder}" புதுப்பிக்கப்பட்டது.`)
          );
        } else {
          const updated = await editSermon(editingSermonId, {
            title: sermonTitle.trim(),
            titleTa: sermonTitle.trim(),
            speaker: sermonSpeaker.trim() || undefined,
            speakerTa: sermonSpeaker.trim() || undefined,
            url: sermonUrl.trim(),
          });
          resetSermonForm();
          setSermonSuccess(
            t(`Updated "${updated.titlePlaceholder}" in Sermons.`, `"${updated.titlePlaceholder}" புதுப்பிக்கப்பட்டது.`)
          );
        }
      } else {
        const created = await addSermon({
          title: sermonTitle.trim(),
          speaker: sermonSpeaker.trim() || undefined,
          url: sermonUrl.trim(),
        });
        resetSermonForm();
        setSermonSuccess(
          t(`Added "${created.titlePlaceholder}" to Sermons.`, `"${created.titlePlaceholder}" சேர்க்கப்பட்டது.`)
        );
      }
    } catch (err) {
      setSermonError(err instanceof Error ? err.message : t('Could not save sermon.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setSermonSubmitting(false);
    }
  };

  const resetTestimonyForm = () => {
    setEditingTestimonyId(null);
    setTestimonyAuthor('');
    setTestimonyLocation('Chennai Congregation');
    setTestimonyQuote('');
  };

  const handleStartEditTestimony = (item: ManagedTestimonyItem) => {
    setTestimonyError('');
    setTestimonySuccess('');
    setEditingTestimonyId(item.id);
    setTestimonyAuthor(item.authorName);
    setTestimonyLocation(item.location);
    setTestimonyQuote(item.quote);
    document
      .getElementById('admin-testimony-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddTestimony = async (e: FormEvent) => {
    e.preventDefault();
    if (testimonySubmitting) return;
    setTestimonyError('');
    setTestimonySuccess('');
    if (testimonyAuthor.trim().length < 2) {
      setTestimonyError(t('Please enter the person’s name.', 'பெயரை உள்ளிடவும்.'));
      return;
    }
    if (testimonyQuote.trim().length < 5) {
      setTestimonyError(t('Please enter the testimony message.', 'சாட்சியை உள்ளிடவும்.'));
      return;
    }
    setTestimonySubmitting(true);
    try {
      if (editingTestimonyId) {
        const updated = await editTestimony(editingTestimonyId, {
          authorName: testimonyAuthor.trim(),
          location: testimonyLocation.trim() || undefined,
          quote: testimonyQuote.trim(),
        });
        resetTestimonyForm();
        setTestimonySuccess(
          t(`Updated testimony by ${updated.authorName}.`, `${updated.authorName} சாட்சி புதுப்பிக்கப்பட்டது.`)
        );
      } else {
        const created = await addTestimony({
          authorName: testimonyAuthor.trim(),
          location: testimonyLocation.trim() || undefined,
          quote: testimonyQuote.trim(),
        });
        resetTestimonyForm();
        setTestimonySuccess(
          t(`Published testimony by ${created.authorName}.`, `${created.authorName} சாட்சி வெளியிடப்பட்டது.`)
        );
      }
    } catch (err) {
      setTestimonyError(err instanceof Error ? err.message : t('Could not save testimony.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setTestimonySubmitting(false);
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventTitle('');
    setEventDate('');
    setEventTime('');
    setEventLocation('Hebron Castle Church Sanctuary');
    setEventDescription('');
  };

  const handleStartEditEvent = (ev: ManagedEventItem) => {
    setEventError('');
    setEventSuccess('');
    setEditingEventId(ev.id);
    setEventTitle(ev.title);
    setEventDate(ev.date);
    setEventTime(ev.time);
    setEventLocation(ev.location);
    setEventDescription(ev.description);
    document
      .getElementById('admin-event-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (eventSubmitting) return;
    setEventError('');
    setEventSuccess('');
    if (eventTitle.trim().length < 2) {
      setEventError(t('Please enter the event title.', 'நிகழ்வின் தலைப்பை உள்ளிடவும்.'));
      return;
    }
    if (!eventDate.trim()) {
      setEventError(t('Please enter the event date.', 'நிகழ்வின் தேதியை உள்ளிடவும்.'));
      return;
    }
    setEventSubmitting(true);
    try {
      if (editingEventId) {
        const updated = await editEvent(editingEventId, {
          title: eventTitle.trim(),
          date: eventDate.trim(),
          time: eventTime.trim() || undefined,
          location: eventLocation.trim() || undefined,
          description: eventDescription.trim() || undefined,
        });
        resetEventForm();
        setEventSuccess(
          t(`Updated event "${updated.title}".`, `"${updated.title}" நிகழ்வு புதுப்பிக்கப்பட்டது.`)
        );
      } else {
        const created = await addEvent({
          title: eventTitle.trim(),
          date: eventDate.trim(),
          time: eventTime.trim() || undefined,
          location: eventLocation.trim() || undefined,
          description: eventDescription.trim() || undefined,
        });
        resetEventForm();
        setEventSuccess(t(`Published event "${created.title}".`, `"${created.title}" வெளியிடப்பட்டது.`));
      }
    } catch (err) {
      setEventError(err instanceof Error ? err.message : t('Could not save event.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setEventSubmitting(false);
    }
  };

  const resetBranchForm = () => {
    setEditingBranchId(null);
    setEditingBranchIsSeed(false);
    setBranchName('');
    setBranchAddress('');
    setBranchCity('');
    setBranchPhone('');
    setBranchTiming('');
  };

  const handleStartEditBranch = (branch: ManagedBranchItem) => {
    setBranchError('');
    setBranchSuccess('');
    setEditingBranchId(branch.id);
    setEditingBranchIsSeed(Boolean(branch.isSeed));
    setBranchName(branch.name);
    setBranchAddress(branch.address);
    setBranchCity(branch.city);
    setBranchPhone(branch.phone ?? '');
    setBranchTiming(branch.serviceTimingPlaceholder ?? '');
    document
      .getElementById('admin-branch-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleConfirmDeleteBranch = async () => {
    if (!branchPendingDelete || branchDeleting) return;
    setBranchDeleting(true);
    setBranchError('');
    setBranchSuccess('');
    const target = branchPendingDelete;
    try {
      if (target.isSeed) {
        await hideSeedBranch(target.id);
      } else {
        await deleteBranch(target.id);
      }
      if (editingBranchId === target.id) {
        resetBranchForm();
      }
      setBranchPendingDelete(null);
      setBranchSuccess(
        t(`Deleted branch "${target.name}".`, `"${target.name}" கிளை நீக்கப்பட்டது.`)
      );
    } catch (err) {
      setBranchError(
        err instanceof Error ? err.message : t('Could not delete branch.', 'கிளையை நீக்க முடியவில்லை.')
      );
    } finally {
      setBranchDeleting(false);
    }
  };

  const handleAddBranch = async (e: FormEvent) => {
    e.preventDefault();
    if (branchSubmitting) return;
    setBranchError('');
    setBranchSuccess('');
    if (branchName.trim().length < 2) {
      setBranchError(t('Please enter the branch church name.', 'கிளை சபையின் பெயரை உள்ளிடவும்.'));
      return;
    }
    if (branchAddress.trim().length < 3) {
      setBranchError(t('Please enter the branch address.', 'கிளை முகவரியை உள்ளிடவும்.'));
      return;
    }
    setBranchSubmitting(true);
    try {
      if (editingBranchId) {
        if (editingBranchIsSeed) {
          // Promote existing seed branch to a real Supabase DB record & hide old seed key (zero duplicates)
          const saved = await addBranch({
            name: branchName.trim(),
            address: branchAddress.trim(),
            city: branchCity.trim() || undefined,
            phone: branchPhone.trim() || undefined,
            timing: branchTiming.trim() || undefined,
          });
          await hideSeedBranch(editingBranchId);
          resetBranchForm();
          setBranchSuccess(
            t(`Updated branch "${saved.name}".`, `"${saved.name}" கிளை புதுப்பிக்கப்பட்டது.`)
          );
        } else {
          const updated = await editBranch(editingBranchId, {
            name: branchName.trim(),
            nameTa: branchName.trim(),
            address: branchAddress.trim(),
            addressTa: branchAddress.trim(),
            city: branchCity.trim(),
            cityTa: branchCity.trim(),
            phone: branchPhone.trim() || undefined,
            timing: branchTiming.trim() || undefined,
            timingTa: branchTiming.trim() || undefined,
          });
          resetBranchForm();
          setBranchSuccess(
            t(`Updated branch "${updated.name}".`, `"${updated.name}" கிளை புதுப்பிக்கப்பட்டது.`)
          );
        }
      } else {
        const created = await addBranch({
          name: branchName.trim(),
          address: branchAddress.trim(),
          city: branchCity.trim() || undefined,
          phone: branchPhone.trim() || undefined,
          timing: branchTiming.trim() || undefined,
        });
        resetBranchForm();
        setBranchSuccess(t(`Added branch "${created.name}".`, `"${created.name}" சேர்க்கப்பட்டது.`));
      }
    } catch (err) {
      setBranchError(err instanceof Error ? err.message : t('Could not save branch.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setBranchSubmitting(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (settingsSubmitting) return;
    setSettingsError('');
    setSettingsSuccess('');
    setSettingsSubmitting(true);
    try {
      await updateSiteSettings(
        {
          churchName: churchName.trim(),
          mottoVerse: mottoVerse.trim(),
          mottoReference: mottoReference.trim(),
          phoneDisplay: phoneDisplay.trim(),
          email: contactEmail.trim(),
          address: contactAddress.trim(),
          ministriesAddress: ministriesAddress.trim(),
          ministriesPhone: ministriesPhone.trim(),
          servicesHeading: servicesHeading.trim(),
          servicesIntro: servicesIntro.trim(),
          service1Label: service1Label.trim(),
          service1Timing: service1Timing.trim(),
          service1Note: service1Note.trim(),
          service2Label: service2Label.trim(),
          service2Timing: service2Timing.trim(),
          service2Note: service2Note.trim(),
          service3Label: service3Label.trim(),
          service3Timing: service3Timing.trim(),
          service3Note: service3Note.trim(),
          pastorName: pastorName.trim(),
          pastorDesignation: pastorDesignation.trim(),
          pastorBio: pastorBio.trim(),
          ministriesTitle: ministriesTitle.trim(),
          ministriesDescription: ministriesDescription.trim(),
          magazineTitle: magazineTitle.trim(),
          magazineDescription: magazineDescription.trim(),
          hlcTitle: hlcTitle.trim(),
          hlcDescription: hlcDescription.trim(),
          ministriesPageHeading: ministriesPageHeading.trim(),
          ministriesPageIntro: ministriesPageIntro.trim(),
          testimoniesHeading: testimoniesHeading.trim(),
          contactHeading: contactHeading.trim(),
          contactIntro: contactIntro.trim(),
          offeringHeading: offeringHeading.trim(),
          offeringIntro: offeringIntro.trim(),
          whatsappNumber: whatsappNumber.trim(),
          churchLogoImage: churchLogoImage.trim(),
          pastorPortraitImage: pastorPortraitImage.trim(),
          familyPhotoImage: familyPhotoImage.trim(),
          hlcImage: hlcImage.trim(),
          magazineCoverImage: magazineCoverImage.trim(),
        },
        { imageFiles: siteImageFiles }
      );
      setSiteImageFiles({});
      setSettingsSuccess(
        t('Website text, timings & contact details updated!', 'இணையதள விவரங்கள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!')
      );
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : t('Could not save settings.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setSettingsSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8FAFC]/70 px-3.5 py-2.5 font-tamil text-sm text-[#0B1E47] transition-colors placeholder:text-slate-400 focus:border-[#D99B0E] focus:bg-white focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white dark:focus:border-[#F4B41A] dark:focus:bg-[#081636]';

  // Locked / Login View
  if (!isAdminAuthenticated) {
    return (
      <section
        id="admin-login"
        className="bg-[#FFFFFF] py-12 transition-colors duration-200 sm:py-16 dark:bg-[#0B1E47]"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Editorial Brand Column */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#F4B41A]/35 bg-[#0B1E47] p-8 text-white lg:col-span-5 dark:bg-[#081636]">
              <div>
                <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#F4B41A] uppercase">
                  {t('Hebron Castle Church', 'எபிரோன் கோட்டை திருச்சபை')}
                </p>
                <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                  {t('Church Media Admin Portal', 'திருச்சபை ஊடக நிர்வாகப் பக்கம்')}
                </h1>
                <GoldRule className="mt-4" />
                <p className="mt-4 font-tamil text-sm leading-relaxed text-slate-200">
                  {t(
                    'Sign in with your authorized church administrator account to manage submissions, sanctuary photographs, sermons, and Hebron worship songs.',
                    'ஜெப விண்ணப்பங்கள், அங்கத்துவப் பதிவுகள், ஆலயப் புகைப்படங்கள் மற்றும் எபிரோன் பாடல்களை நிர்வகிக்க அங்கீகரிக்கப்பட்ட நிர்வாக கணக்கில் உள்நுழையவும்.'
                  )}
                </p>

                <div className="mt-8 space-y-4 border-t border-[#F4B41A]/20 pt-6">
                  <div>
                    <h2 className="font-tamil text-sm font-bold text-[#F4B41A]">
                      {t('Prayer Requests & Membership Inbox', 'ஜெப விண்ணப்பங்கள் & அங்கத்துவப் பதிவுகள்')}
                    </h2>
                    <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-300">
                      {t(
                        'Review and follow up on confidential prayer needs and family membership registrations.',
                        'ரகசிய ஜெப விண்ணப்பங்கள் மற்றும் அங்கத்துவப் பதிவுகளைப் பார்வையிட்டு நிர்வகிக்கவும்.'
                      )}
                    </p>
                  </div>
                  <div>
                    <h2 className="font-tamil text-sm font-bold text-[#F4B41A]">
                      {t('Photo Section & Add Photo', 'புகைப்படப் பிரிவு & புகைப்படம் சேர்')}
                    </h2>
                    <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-300">
                      {t(
                        'Upload new sanctuary photographs or add image links directly to the gallery carousel.',
                        'புதிய ஆலயப் புகைப்படங்களை பதிவேற்றவும் அல்லது சேர்க்கவும்.'
                      )}
                    </p>
                  </div>
                  <div>
                    <h2 className="font-tamil text-sm font-bold text-[#F4B41A]">
                      {t('Song Section & Add Song Details', 'பாடல் பிரிவு & பாடல் விவரங்கள்')}
                    </h2>
                    <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-300">
                      {t(
                        'Manage worship song names with official links and add new songs live.',
                        'பாடலின் பெயர் மற்றும் இணைப்பைச் சேர்த்து திருச்சபை பாடல் பட்டியலைப் புதுப்பிக்கவும்.'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-[#F4B41A]/20 pt-5 text-xs text-slate-300">
                <p className="font-tamil">
                  {t(
                    'Protected Supabase Auth & admin_profiles verification · Chennai Sanctuary Office',
                    'பாதுகாக்கப்பட்ட நிர்வாக உள்நுழைவு · சென்னை ஆலய அலுவலகம்'
                  )}
                </p>
              </div>
            </div>

            {/* Auth Form Card */}
            <div className="flex flex-col justify-center rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              {authStatus.loading ? (
                <div className="space-y-4 py-8">
                  <div className="h-6 w-48 animate-pulse rounded-md bg-slate-100 dark:bg-[#0B1E47]" />
                  <div className="h-11 w-full animate-pulse rounded-xl bg-slate-50 dark:bg-[#0B1E47]/70" />
                  <div className="h-11 w-full animate-pulse rounded-xl bg-slate-50 dark:bg-[#0B1E47]/70" />
                  <div className="h-11 w-40 animate-pulse rounded-full bg-slate-100 dark:bg-[#0B1E47]" />
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-[#1B5CE6] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                        {t('Authorized Access', 'அங்கீகரிக்கப்பட்ட அணுகல்')}
                      </p>
                      <h2 className="font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                        {t('Admin Login', 'நிர்வாகி உள்நுழைவு')}
                      </h2>
                    </div>
                  </div>

                  <p className="mt-4 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      'Sign in with your Supabase Auth church administrator email and password. Only verified accounts registered in admin_profiles are permitted.',
                      'உங்கள் அங்கீகரிக்கப்பட்ட நிர்வாக மின்னஞ்சல் மற்றும் கடவுச்சொல் மூலம் உள்நுழையவும்.'
                    )}
                  </p>

                  <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="admin-login-email"
                        className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {t('Admin Email', 'நிர்வாக மின்னஞ்சல்')}{' '}
                        <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="admin-login-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="admin@hebronministries.org"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-login-password"
                        className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {t('Admin Password', 'நிர்வாக கடவுச்சொல்')}{' '}
                        <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="admin-login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={t('Enter admin password', 'கடவுச்சொல்லை உள்ளிடவும்')}
                          className={`${inputClass} pr-11`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 hover:text-[#0B1E47] dark:text-slate-300 dark:hover:text-[#F4B41A]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {authError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
                      >
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-6 py-3 font-tamil text-sm font-bold text-[#0B1E47] shadow-sm transition-colors hover:bg-[#E0A10C] disabled:opacity-60"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {authSubmitting
                          ? t('Signing In...', 'உள்நுழைகிறது...')
                          : t('Sign In to Admin Portal', 'நிர்வாகப் பக்கத்தில் உள்நுழையவும்')}
                      </span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Authenticated Admin Workspace
  const showPrayerRequestsBlock =
    activeTab === 'all' || activeTab === 'prayer-requests';
  const showMembershipsBlock =
    activeTab === 'all' || activeTab === 'memberships';
  const showOfferingsBlock =
    activeTab === 'all' || activeTab === 'offerings';
  const showMagazineOrdersBlock =
    activeTab === 'all' || activeTab === 'magazine-orders';
  const showPromisesBlock = activeTab === 'all' || activeTab === 'promises';
  const showHomeFeaturedBlock = activeTab === 'all' || activeTab === 'home-featured';
  const showPhotosBlock = activeTab === 'all' || activeTab === 'photos';
  const showSongsBlock = activeTab === 'all' || activeTab === 'songs';
  const showSermonsBlock = activeTab === 'all' || activeTab === 'sermons';
  const showMagazineBlock = activeTab === 'all' || activeTab === 'magazine';
  const showMinistriesBlock = activeTab === 'all' || activeTab === 'ministries';
  const showBranchesBlock = activeTab === 'all' || activeTab === 'branches';
  const showTestimoniesBlock = activeTab === 'all' || activeTab === 'testimonies';
  const showSettingsBlock = activeTab === 'all' || activeTab === 'settings';
  const showThemeBlock = activeTab === 'theme';
  const showSecurityBlock =
    activeTab === 'all' || activeTab === 'settings' || activeTab === 'security';

  return (
    <section
      id="admin-dashboard"
      className="bg-[#FFFFFF] py-8 transition-colors duration-200 sm:py-12 dark:bg-[#0B1E47]"
    >
      <div className="w-full space-y-8 px-4 sm:px-6 lg:px-10 xl:px-14">
        {/* Top Admin Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-center dark:border-[#F4B41A]/20">
          <div>
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {t('Hebron Castle Church · Admin Portal', 'எபிரோன் கோட்டை திருச்சபை · நிர்வாகப் பக்கம்')}
              {adminProfile?.fullName || adminSession?.user.email
                ? ` · ${adminProfile?.fullName || adminSession?.user.email}`
                : ''}
            </p>
            <h1 className="mt-1.5 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
              {t(
                'Church Submissions, Promise, Photos & Songs Manager',
                'விண்ணப்பங்கள், வாக்குத்தத்தம், புகைப்படங்கள் & பாடல்கள் நிர்வாகம்'
              )}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label={t('Filter admin sections', 'பிரிவுகளை வடிகட்டவும்')}
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 dark:border-[#F4B41A]/25 dark:bg-[#081636]"
            >
              {(
                [
                  { id: 'all', label: t('All', 'அனைத்தும்') },
                  {
                    id: 'prayer-requests',
                    label: `${t('Prayer Requests', 'ஜெப விண்ணப்பங்கள்')} (${prayerRequests.length})`,
                  },
                  {
                    id: 'memberships',
                    label: `${t('Memberships', 'அங்கத்துவம்')} (${membershipApplications.length})`,
                  },
                  { id: 'offerings', label: t('Offerings', 'காணிக்கைகள்') },
                  { id: 'magazine-orders', label: t('Magazine Orders', 'இதழ் ஆர்டர்கள்') },
                  { id: 'promises', label: t('1. Promise Word', '1. வாக்குத்தத்தம்') },
                  { id: 'home-featured', label: t('Home Page Featured Content', 'முகப்பு சிறப்பு அறிவிப்பு') },
                  { id: 'photos', label: t('2. Photos', '2. புகைப்படம்') },
                  { id: 'songs', label: t('3. Songs', '3. பாடல்கள்') },
                  { id: 'sermons', label: t('4. Sermons', '4. செய்திகள்') },
                  { id: 'magazine', label: t('Aayuthathari Magazine', 'ஆயுததாரி இதழ்') },
                  { id: 'ministries', label: t('Ministries Management', 'ஊழியங்கள் நிர்வாகம்') },
                  { id: 'branches', label: t('6. Branches', '6. கிளைகள்') },
                  { id: 'testimonies', label: t('Testimonials Management', 'சாட்சிகள் மேலாண்மை') },
                  { id: 'settings', label: t('8. Text & Contact', '8. உரை & தொடர்பு') },
                  { id: 'theme', label: t('Theme Customization', 'தீம் தனிப்பயனாக்கம்'), icon: 'palette' as const },
                  { id: 'security', label: t('9. Change Password', '9. கடவுச்சொல் மாற்றம்') },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-tamil text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#0B1E47] text-[#F4B41A] dark:bg-[#F4B41A] dark:text-[#0B1E47]'
                      : 'text-slate-700 hover:text-[#0B1E47] dark:text-slate-300 dark:hover:text-[#F4B41A]'
                  }`}
                >
                  {'icon' in tab && tab.icon === 'palette' && (
                    <Palette className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                void refreshContent();
                void loadSubmissions();
              }}
              disabled={contentLoading || submissionsLoading}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${contentLoading || submissionsLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{t('Sync', 'புதுப்பி')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('promise-word')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] whitespace-nowrap shrink-0 dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100"
            >
              <span>{t('View Promise Word', 'வாக்குத்தத்தப் பகுதி')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('songs')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] whitespace-nowrap shrink-0 dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100"
            >
              <span>{t('View Public Songs', 'பாடல்கள் பக்கம்')}</span>
            </button>

            <button
              type="button"
              onClick={() => void logoutAdmin()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0B1E47] px-4 py-1.5 font-tamil text-xs font-bold text-[#F4B41A] transition-colors hover:bg-[#10285A] whitespace-nowrap shrink-0 dark:bg-[#F4B41A] dark:text-[#0B1E47] dark:hover:bg-[#E0A10C]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Sign Out', 'வெளியேறு')}</span>
            </button>
          </div>
        </div>

        {contentError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
          >
            <span>{contentError}</span>
            <button
              type="button"
              onClick={() => void refreshContent()}
              className="font-semibold underline"
            >
              {t('Retry', 'மீண்டும் முயற்சிக்கவும்')}
            </button>
          </div>
        )}

        {/* Clean Summary Metric Grid */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t('Prayer Requests', 'ஜெப விண்ணப்பங்கள்')}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B5CE6] tabular-nums dark:text-[#F4B41A]">
              {prayerRequests.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t('Memberships', 'அங்கத்துவப் பதிவுகள்')}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B5CE6] tabular-nums dark:text-[#F4B41A]">
              {membershipApplications.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t('Daily Promise Quotes', 'வாக்குத்தத்த வசனங்கள்')}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0B1E47] tabular-nums dark:text-white">
              {promises.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t('Admin Promise Edits', 'நிர்வாக வாக்குத்தத்தங்கள்')}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B5CE6] tabular-nums dark:text-[#F4B41A]">
              {customPromises.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t('Total Worship Songs', 'மொத்த பாடல்கள்')}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0B1E47] tabular-nums dark:text-white">
              {songs.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t('Total Sanctuary Photos', 'மொத்த புகைப்படங்கள்')}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0B1E47] tabular-nums dark:text-white">
              {photos.length}
            </p>
          </div>
        </div>

        {/* PRAYER REQUESTS INBOX */}
        {showPrayerRequestsBlock && (
          <PrayerRequestsAdminPanel
            requests={prayerRequests}
            loading={submissionsLoading}
            error={submissionsError}
            onRefresh={loadSubmissions}
            onUpdate={async (id: string, updates: { status?: PrayerRequestStatus; adminNotes?: string | null }) => {
              const updated = await updatePrayerRequest(id, updates);
              setPrayerRequests((prev) =>
                prev.map((item) => (item.id === id ? updated : item))
              );
              await loadSubmissions();
            }}
            onDelete={async (id: string) => {
              await deletePrayerRequest(id);
              setPrayerRequests((prev) => prev.filter((item) => item.id !== id));
            }}
          />
        )}

        {/* MEMBERSHIP APPLICATIONS INBOX */}
        {showMembershipsBlock && (
          <MembershipApplicationsAdminPanel
            applications={membershipApplications}
            loading={submissionsLoading}
            error={submissionsError}
            onRefresh={loadSubmissions}
            onUpdate={async (
              id: string,
              updates: { status?: MembershipApplicationStatus; adminNotes?: string | null }
            ) => {
              const updated = await updateMembershipApplication(id, updates);
              setMembershipApplications((prev) =>
                prev.map((item) => (item.id === id ? updated : item))
              );
              await loadSubmissions();
            }}
            onDelete={async (id: string) => {
              await deleteMembershipApplication(id);
              setMembershipApplications((prev) =>
                prev.filter((item) => item.id !== id)
              );
            }}
          />
        )}

        {/* OFFERING SUBMISSIONS */}
        {showOfferingsBlock && <OfferingsAdminPanel />}

        {/* MAGAZINE ORDERS */}
        {showMagazineOrdersBlock && <MagazineOrdersAdminPanel />}

        {/* 0. DAILY PROMISE ARCHIVE CRUD (Add, Edit & Delete Admin-Managed Quotes & Images) */}
        {showPromisesBlock && (
          <div id="admin-promise-section" className="grid grid-cols-1 gap-8 xl:grid-cols-12">
            {/* Add / Edit Promise Quote Form */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-5 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Daily Promise Archive', 'தினசரி வாக்குத்தத்தத் தொகுப்பு')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                    {editingPromiseId
                      ? t('Edit Promise Quote', 'வாக்குத்தத்தத்தைத் திருத்து')
                      : t('Change / Add Promise Quote', 'புதிய வாக்குத்தத்தம் சேர்')}
                  </h2>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-[#1B5CE6] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <form onSubmit={handleSavePromise} noValidate className="mt-5 space-y-4">
                <div className="flex rounded-xl border border-slate-200 bg-[#F8FAFC]/70 p-1 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47]">
                  <button
                    type="button"
                    onClick={() => {
                      setPromiseImageMode('upload');
                      setPromiseError('');
                    }}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-tamil text-xs font-semibold transition-colors ${
                      promiseImageMode === 'upload'
                        ? 'bg-[#F4B41A] text-[#0B1E47] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1E47] dark:text-slate-300 dark:hover:text-[#F4B41A]'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Upload Image', 'படம் பதிவேற்றம்')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPromiseImageMode('url');
                      setPromiseError('');
                    }}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-tamil text-xs font-semibold transition-colors ${
                      promiseImageMode === 'url'
                        ? 'bg-[#F4B41A] text-[#0B1E47] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1E47] dark:text-slate-300 dark:hover:text-[#F4B41A]'
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Image URL', 'பட இணைப்பு')}</span>
                  </button>
                </div>

                {promiseImageMode === 'upload' ? (
                  <div>
                    <label
                      htmlFor="admin-promise-file"
                      className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t('Promise Word Image (PNG / JPG / WebP, max 5 MB)', 'வாக்குத்தத்தப் படம் (அதிகபட்சம் 5 MB)')}{' '}
                      <span className="text-rose-600">*</span>
                    </label>
                    <input
                      ref={promiseFileInputRef}
                      id="admin-promise-file"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePromiseFileChange}
                      className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC]/60 px-3.5 py-3 text-xs text-slate-700 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#F4B41A] file:px-3.5 file:py-1.5 file:font-tamil file:text-xs file:font-bold file:text-[#0B1E47] hover:border-[#F4B41A] dark:border-[#F4B41A]/35 dark:bg-[#0B1E47] dark:text-slate-200"
                    />
                    {promiseFileName && (
                      <p className="mt-1.5 truncate font-tamil text-xs text-slate-500 dark:text-slate-300">
                        {t('Selected:', 'தேர்ந்தெடுக்கப்பட்டது:')} {promiseFileName}
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="admin-promise-url"
                      className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t('Promise Word Image URL', 'வாக்குத்தத்தப் பட URL')}{' '}
                      <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="admin-promise-url"
                      type="url"
                      value={promiseImageUrl}
                      onChange={(e) => setPromiseImageUrl(e.target.value)}
                      placeholder="https://... or /assets/..."
                      className={inputClass}
                    />
                  </div>
                )}

                {activePromisePreviewSrc && (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC]/50 p-2 dark:border-[#F4B41A]/25 dark:bg-[#081636]">
                    <img
                      src={activePromisePreviewSrc}
                      alt={t('Promise Word preview', 'வாக்குத்தத்த முன்னோட்டம்')}
                      className="max-h-60 w-full rounded-xl object-contain"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-promise-reference"
                    className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {t('Title / Scripture Reference (Optional)', 'தலைப்பு / வேத வசனக் குறிப்பு (விரும்பினால்)')}
                  </label>
                  <input
                    id="admin-promise-reference"
                    type="text"
                    maxLength={100}
                    value={promiseReference}
                    onChange={(e) => setPromiseReference(e.target.value)}
                    placeholder={t('e.g. Job 42:2 (optional)', 'உதாரணம்: யோபு 42:2 (விரும்பினால்)')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-promise-verse"
                    className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {t('Promise Quote Text (Optional)', 'வாக்குத்தத்த வசனம் (விரும்பினால்)')}
                  </label>
                  <textarea
                    id="admin-promise-verse"
                    rows={2}
                    value={promiseVerse}
                    onChange={(e) => setPromiseVerse(e.target.value)}
                    placeholder={t('Enter the promise verse or quote...', 'வாக்குத்தத்த வசனத்தை உள்ளிடவும்...')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-promise-reflection"
                    className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {t('Description / Reflection (Optional)', 'விளக்கம் (விரும்பினால்)')}
                  </label>
                  <textarea
                    id="admin-promise-reflection"
                    rows={2}
                    value={promiseReflection}
                    onChange={(e) => setPromiseReflection(e.target.value)}
                    placeholder={t('Optional short description...', 'விளக்கத்தை உள்ளிடவும்...')}
                    className={inputClass}
                  />
                </div>

                {promiseError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
                  >
                    {promiseError}
                  </p>
                )}

                {promiseSuccess && (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{promiseSuccess}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={promiseSubmitting}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C] disabled:opacity-60 whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {promiseSubmitting
                        ? t('Saving Promise...', 'சேமிக்கிறது...')
                        : editingPromiseId && editingIsCustom
                          ? t('Save Changes', 'மாற்றங்களைச் சேமி')
                          : t('Save & Publish Promise Word', 'வாக்குத்தத்தத்தை வெளியிடு')}
                    </span>
                  </button>
                  {editingPromiseId && (
                    <button
                      type="button"
                      onClick={resetPromiseForm}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
                    >
                      {t('Cancel', 'ரத்து')}
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Admin-Added Promise Quotes (Edit & Delete with Confirmation) */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Added / Saved in Database', 'தரவுத்தளத்தில் சேமிக்கப்பட்டவை')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                    {t('Published Promise Quotes', 'வெளியிடப்பட்ட வாக்குத்தத்தங்கள்')}
                  </h2>
                </div>
                <span className="font-mono text-xs font-semibold text-[#1B5CE6] tabular-nums dark:text-[#F4B41A]">
                  {customPromises.length} {t('Total', 'மொத்தம்')}
                </span>
              </div>

              {customPromises.length === 0 ? (
                <p className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center font-tamil text-xs text-slate-500 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47] dark:text-slate-300">
                  {t(
                    'No custom Promise Quotes added yet. Use the form on the left to add one.',
                    'புதிய வாக்குத்தத்தங்கள் எதுவும் இல்லை. இடதுபுற படிவத்தைப் பயன்படுத்தி சேர்க்கவும்.'
                  )}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-amber-100 dark:divide-[#F4B41A]/15">
                  {customPromises.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-slate-400 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-tamil font-bold text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                            {lang === 'ta' ? item.referenceTa : item.reference}
                          </span>
                        </div>
                        {item.imageSrc && (
                          <div className="mt-2 overflow-hidden rounded-xl border border-slate-200/80 bg-[#F8FAFC]/50 p-1.5 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                            <img
                              src={item.imageSrc}
                              alt={lang === 'ta' ? item.referenceTa : item.reference}
                              className="max-h-36 w-full rounded-lg object-contain"
                            />
                          </div>
                        )}
                        {item.verse && (
                          <p className="mt-2 font-tamil font-display text-sm font-semibold text-[#0B1E47] dark:text-white">
                            “{lang === 'ta' ? item.verseTa : item.verse}”
                          </p>
                        )}
                        {item.reflection && (
                          <p className="mt-1 font-tamil text-xs text-slate-500 dark:text-slate-300">
                            {lang === 'ta' ? item.reflectionTa : item.reflection}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                        <button
                          type="button"
                          onClick={() => handleStartEditPromise(item)}
                          aria-label={`Edit quote ${item.reference}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('Edit', 'திருத்து')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPromiseError('');
                            setPromisePendingDelete(item);
                          }}
                          aria-label={`Delete quote ${item.reference}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {promisePendingDelete && (
              <div
                role="dialog"
                aria-modal="true"
                className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
              >
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
                  <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                    {t('Delete Promise Quote?', 'வாக்குத்தத்தத்தை நீக்கவா?')}
                  </h3>
                  <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
                    {t(
                      `Are you sure you want to delete "${promisePendingDelete.reference}"?`,
                      `"${promisePendingDelete.referenceTa}" வாக்குத்தத்தத்தை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`
                    )}
                  </p>
                  <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      disabled={promiseDeleting}
                      onClick={() => setPromisePendingDelete(null)}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2 font-tamil text-xs font-semibold text-slate-700"
                    >
                      {t('Cancel', 'ரத்து')}
                    </button>
                    <button
                      type="button"
                      disabled={promiseDeleting}
                      onClick={() => void handleConfirmDeletePromise()}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-rose-600 px-5 py-2 font-tamil text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                      {promiseDeleting ? t('Deleting...', 'நீக்குகிறது...') : t('Confirm Delete', 'நீக்குதலை உறுதிப்படுத்து')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 1. ADD SONG DETAILS SECTION + SONG SECTION */}
        {showSongsBlock && (
          <div
            id="admin-song-section"
            className="grid grid-cols-1 gap-8 xl:grid-cols-12"
          >
            {/* Add Song Details Section */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-5 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Song Management', 'பாடல் நிர்வாகம்')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                    {editingSongId
                      ? t('Edit Song Details', 'பாடல் விவரத்தைத் திருத்து')
                      : t('Add Song Details', 'பாடல் விவரங்களைச் சேர்')}
                  </h2>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-[#1B5CE6] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
                  <Music className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <form onSubmit={handleAddSong} noValidate className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="admin-song-name"
                    className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {t('Name of the Song', 'பாடலின் பெயர்')}{' '}
                    <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="admin-song-name"
                    type="text"
                    required
                    maxLength={140}
                    value={songName}
                    onChange={(e) => setSongName(e.target.value)}
                    placeholder={t('e.g. Megasthambame', 'உதாரணம்: Megasthambame')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-song-name-ta"
                    className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {t('Tamil Song Name (Optional)', 'தமிழ் பாடல் பெயர் (விரும்பினால்)')}
                  </label>
                  <input
                    id="admin-song-name-ta"
                    type="text"
                    maxLength={140}
                    value={songNameTa}
                    onChange={(e) => setSongNameTa(e.target.value)}
                    placeholder={t('e.g. மேகஸ்தம்பமே', 'உதாரணம்: மேகஸ்தம்பமே')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-song-link"
                    className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {t('Link of the Song (YouTube URL)', 'பாடலின் இணைப்பு (YouTube Link)')}{' '}
                    <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="admin-song-link"
                    type="url"
                    required
                    maxLength={500}
                    value={songLink}
                    onChange={(e) => setSongLink(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    className={inputClass}
                  />
                </div>

                {parsedSongPreview && (
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC]/80 p-3 dark:border-[#F4B41A]/25 dark:bg-[#081636]">
                    <img
                      src={`https://i.ytimg.com/vi/${parsedSongPreview.youtubeId}/hqdefault.jpg`}
                      alt="YouTube song link preview"
                      referrerPolicy="no-referrer"
                      className="h-14 w-24 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-tamil text-xs font-semibold text-[#0B1E47] dark:text-white">
                        {t('Verified YouTube Song Link', 'சரிபார்க்கப்பட்ட YouTube பாடல்')}
                      </p>
                      <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-300">
                        {parsedSongPreview.normalizedUrl}
                      </p>
                    </div>
                  </div>
                )}

                {songError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
                  >
                    {songError}
                  </p>
                )}

                {songSuccess && (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{songSuccess}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={songSubmitting}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C] disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {songSubmitting
                        ? t('Saving Song...', 'பாடல் சேமிக்கப்படுகிறது...')
                        : editingSongId
                          ? t('Update Song Details', 'பாடலைப் புதுப்பி')
                          : t('Add Song Details', 'பாடல் விவரத்தைச் சேர்க்கவும்')}
                    </span>
                  </button>
                  {editingSongId && (
                    <button
                      type="button"
                      onClick={resetSongForm}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
                    >
                      {t('Cancel', 'ரத்து')}
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Song Section Directory Table (Name of the Song + Link of the Song) */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-[#F4B41A]/15">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Published Catalog', 'வெளியிடப்பட்ட தொகுப்பு')}
                  </p>
                  <h2 className="mt-1 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                    {t('Song Section — Name & Link of the Song', 'பாடல் பிரிவு — பெயர் & பாடல் இணைப்பு')}
                  </h2>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={songQuery}
                    onChange={(e) => setSongQuery(e.target.value)}
                    placeholder={t('Filter songs or links...', 'பாடல்களைத் தேடு...')}
                    aria-label={t('Filter songs or links', 'பாடல்களைத் தேடு')}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC]/60 py-2 pr-3 pl-9 font-tamil text-xs text-[#0B1E47] placeholder:text-slate-400 focus:border-[#D99B0E] focus:bg-white focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200/80 font-tamil text-xs font-semibold text-slate-500 dark:border-[#F4B41A]/20 dark:text-slate-300">
                      <th className="py-2.5 pr-3 w-10">#</th>
                      <th className="py-2.5 pr-4">{t('Name of the Song', 'பாடலின் பெயர்')}</th>
                      <th className="py-2.5 pr-4">{t('Link of the Song', 'பாடலின் இணைப்பு')}</th>
                      <th className="py-2.5 text-right">{t('Actions', 'செயல்கள்')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100 text-sm dark:divide-[#F4B41A]/15">
                    {filteredSongs.length > 0 ? (
                      filteredSongs.map((song, idx) => (
                        <tr
                          key={song.id}
                          className="transition-colors hover:bg-[#F8FAFC]/60 dark:hover:bg-[#081636]/70"
                        >
                          <td className="py-3 pr-3 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                            {String(idx + 1).padStart(2, '0')}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-tamil font-semibold text-[#0B1E47] dark:text-white">
                              {lang === 'ta' ? song.titleTa : song.title}
                            </p>
                            {song.titleTa !== song.title && (
                              <p className="font-tamil text-xs text-slate-500 dark:text-slate-400">
                                {lang === 'ta' ? song.title : song.titleTa}
                                {' · '}
                                {song.isCustom
                                  ? t('Added by Admin', 'நிர்வாகியால் சேர்க்கப்பட்டது')
                                  : t('Church Catalog', 'திருச்சபை தொகுப்பு')}
                              </p>
                            )}
                            {song.titleTa === song.title && (
                              <p className="font-tamil text-xs text-slate-500 dark:text-slate-400">
                                {song.isCustom
                                  ? t('Added by Admin', 'நிர்வாகியால் சேர்க்கப்பட்டது')
                                  : t('Church Catalog', 'திருச்சபை தொகுப்பு')}
                              </p>
                            )}
                          </td>
                          <td className="max-w-[260px] py-3 pr-4">
                            <a
                              href={song.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex max-w-full items-center gap-1.5 font-mono text-xs text-[#1B5CE6] hover:underline dark:text-[#F4B41A]"
                            >
                              <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{song.url}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </a>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleCopyLink(song.id, song.url)}
                                aria-label={`Copy link for ${song.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:text-slate-300 dark:hover:text-[#F4B41A]"
                              >
                                {copiedSongId === song.id ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEditSong(song)}
                                aria-label={`Edit ${song.title}`}
                                title={t('Edit Song', 'திருத்து')}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:text-slate-300 dark:hover:text-[#F4B41A]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSongError('');
                                  setSongPendingDelete(song);
                                }}
                                aria-label={`Delete ${song.title}`}
                                title={t('Delete Song', 'நீக்கு')}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-950/40"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center font-tamil text-sm text-slate-500 dark:text-slate-400"
                        >
                          {t(
                            'No songs match your search. Clear the filter or add a new song using the Add Song Details form.',
                            'தேடலுக்குப் பொருந்தும் பாடல்கள் இல்லை.'
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 1B. HOME PAGE FEATURED CONTENT (DAILY MANNA RIGHT-SIDE CARD) */}
        {showHomeFeaturedBlock && <AdminHomeFeaturedContentPanel />}

        {/* 2. SANCTUARY CAROUSEL & GALLERY MANAGEMENT */}
        {showPhotosBlock && <AdminSanctuaryMediaPanel />}

        {/* 4. SERMONS MANAGER */}
        {showSermonsBlock && (
          <div id="admin-sermon-section" className="grid grid-cols-1 gap-8 xl:grid-cols-12">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-5 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                {editingSermonId
                  ? t('Edit Sermon (YouTube)', 'தேவ செய்தியைத் திருத்து (YouTube)')
                  : t('Add New Sermon (YouTube)', 'புதிய தேவ செய்தி சேர் (YouTube)')}
              </h2>
              <form onSubmit={handleAddSermon} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="admin-sermon-title" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t('Sermon Title', 'செய்தி தலைப்பு')} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="admin-sermon-title"
                    type="text"
                    value={sermonTitle}
                    onChange={(e) => setSermonTitle(e.target.value)}
                    placeholder={t('e.g. Sunday Worship Message', 'உதாரணம்: ஞாயிறு ஆராதனை செய்தி')}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-sermon-speaker" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t('Speaker Name', 'போதகர் பெயர்')}
                  </label>
                  <input
                    id="admin-sermon-speaker"
                    type="text"
                    value={sermonSpeaker}
                    onChange={(e) => setSermonSpeaker(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-sermon-url" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t('YouTube Link', 'YouTube இணைப்பு')} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="admin-sermon-url"
                    type="url"
                    value={sermonUrl}
                    onChange={(e) => setSermonUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className={inputClass}
                  />
                </div>
                {sermonError && (
                  <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {sermonError}
                  </p>
                )}
                {sermonSuccess && (
                  <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                    {sermonSuccess}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={sermonSubmitting}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] hover:bg-[#E0A10C] disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {sermonSubmitting
                        ? t('Saving...', 'சேமிக்கிறது...')
                        : editingSermonId
                          ? t('Update Sermon', 'செய்தியைப் புதுப்பி')
                          : t('Add Sermon', 'செய்தியைச் சேர்')}
                    </span>
                  </button>
                  {editingSermonId && (
                    <button
                      type="button"
                      onClick={resetSermonForm}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
                    >
                      {t('Cancel', 'ரத்து')}
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
                <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                  {t('Published Sermons', 'வெளியிடப்பட்ட செய்திகள்')}
                </h2>
                <span className="font-mono text-xs font-semibold text-[#1B5CE6] dark:text-[#F4B41A]">
                  {sermons.length} {t('Total', 'மொத்தம்')}
                </span>
              </div>
              <div className="mt-4 max-h-80 divide-y divide-amber-100 overflow-y-auto dark:divide-[#F4B41A]/15">
                {sermons.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-tamil text-sm font-semibold text-[#0B1E47] dark:text-white">
                        {lang === 'ta' ? item.titlePlaceholderTa : item.titlePlaceholder}
                      </p>
                      <p className="truncate font-tamil text-xs text-slate-500 dark:text-slate-300">
                        {lang === 'ta' ? item.speakerPlaceholderTa : item.speakerPlaceholder}
                      </p>
                    </div>
                    <div className="inline-flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditSermon(item)}
                        aria-label={`Edit sermon ${item.titlePlaceholder}`}
                        title={t('Edit Sermon', 'திருத்து')}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:text-slate-300"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSermonError('');
                          setSermonPendingDelete(item);
                        }}
                        aria-label={`Delete sermon ${item.titlePlaceholder}`}
                        title={t('Delete Sermon', 'நீக்கு')}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. AAYUTHATHARI MAGAZINE MANAGEMENT */}
        {showMagazineBlock && <AdminMagazinePanel />}

        {/* 5B. MINISTRIES MANAGEMENT (FULL CRUD) */}
        {showMinistriesBlock && <AdminMinistriesPanel />}

        {/* Song Delete Confirmation Dialog */}
        {songPendingDelete && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
              <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                {t('Delete Song?', 'பாடலை நீக்கவா?')}
              </h3>
              <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
                {t(
                  `Are you sure you want to delete "${songPendingDelete.title}" from the Published Catalog?`,
                  `"${songPendingDelete.titleTa}" பாடலை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`
                )}
              </p>
              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={songDeleting}
                  onClick={() => setSongPendingDelete(null)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2 font-tamil text-xs font-semibold text-slate-700"
                >
                  {t('Cancel', 'ரத்து')}
                </button>
                <button
                  type="button"
                  disabled={songDeleting}
                  onClick={() => void handleConfirmDeleteSong()}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-rose-600 px-5 py-2 font-tamil text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {songDeleting ? t('Deleting...', 'நீக்குகிறது...') : t('Confirm Delete', 'நீக்குதலை உறுதிப்படுத்து')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sermon Delete Confirmation Dialog */}
        {sermonPendingDelete && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
              <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                {t('Delete Sermon?', 'செய்தியை நீக்கவா?')}
              </h3>
              <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
                {t(
                  `Are you sure you want to delete "${sermonPendingDelete.titlePlaceholder}" from Published Sermons?`,
                  `"${sermonPendingDelete.titlePlaceholder}" செய்தியை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`
                )}
              </p>
              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={sermonDeleting}
                  onClick={() => setSermonPendingDelete(null)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2 font-tamil text-xs font-semibold text-slate-700"
                >
                  {t('Cancel', 'ரத்து')}
                </button>
                <button
                  type="button"
                  disabled={sermonDeleting}
                  onClick={() => void handleConfirmDeleteSermon()}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-rose-600 px-5 py-2 font-tamil text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {sermonDeleting ? t('Deleting...', 'நீக்குகிறது...') : t('Confirm Delete', 'நீக்குதலை உறுதிப்படுத்து')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 6. BRANCH CHURCHES MANAGER */}
        {showBranchesBlock && (
          <div className="space-y-8">
            <AdminFellowshipChurchesPanel />
            <div id="admin-branch-section" className="grid grid-cols-1 gap-8 xl:grid-cols-12">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-5 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                {editingBranchId
                  ? t('Edit Branch Church', 'கிளை சபையைத் திருத்து')
                  : t('Add Branch Church', 'கிளை சபை சேர்')}
              </h2>
              <form onSubmit={handleAddBranch} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="admin-branch-name" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t('Branch Name', 'கிளை சபை பெயர்')} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="admin-branch-name"
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    placeholder="e.g. Hebron Church – Tambaram"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-branch-address" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t('Branch Address', 'கிளை முகவரி')} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="admin-branch-address"
                    type="text"
                    value={branchAddress}
                    onChange={(e) => setBranchAddress(e.target.value)}
                    placeholder="Street, Area, Pincode"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="admin-branch-city" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('City / Town', 'நகரம்')}
                    </label>
                    <input
                      id="admin-branch-city"
                      type="text"
                      value={branchCity}
                      onChange={(e) => setBranchCity(e.target.value)}
                      placeholder="Chennai, Tamil Nadu"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-branch-phone" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Phone (Optional)', 'தொலைபேசி')}
                    </label>
                    <input
                      id="admin-branch-phone"
                      type="text"
                      value={branchPhone}
                      onChange={(e) => setBranchPhone(e.target.value)}
                      placeholder="+91 ..."
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="admin-branch-timing" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t('Service Timing', 'ஆராதனை நேரம்')}
                  </label>
                  <input
                    id="admin-branch-timing"
                    type="text"
                    value={branchTiming}
                    onChange={(e) => setBranchTiming(e.target.value)}
                    placeholder="Sunday 9:00 AM – 11:00 AM"
                    className={inputClass}
                  />
                </div>
                {branchError && (
                  <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {branchError}
                  </p>
                )}
                {branchSuccess && (
                  <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                    {branchSuccess}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={branchSubmitting}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] hover:bg-[#E0A10C] disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {branchSubmitting
                        ? t('Saving...', 'சேமிக்கிறது...')
                        : editingBranchId
                          ? t('Update Branch', 'கிளையைப் புதுப்பி')
                          : t('Add Branch', 'கிளையைச் சேர்')}
                    </span>
                  </button>
                  {editingBranchId && (
                    <button
                      type="button"
                      onClick={resetBranchForm}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
                    >
                      {t('Cancel', 'ரத்து')}
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
                <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                  {t('Branch Churches List', 'கிளை சபைகள் பட்டியல்')}
                </h2>
                <span className="font-mono text-xs font-semibold text-[#1B5CE6] dark:text-[#F4B41A]">
                  {regionalBranches.length} {t('Total', 'மொத்தம்')}
                </span>
              </div>
              <div className="mt-4 max-h-96 divide-y divide-amber-100 overflow-y-auto dark:divide-[#F4B41A]/15">
                {regionalBranches.map((branch) => (
                  <div key={branch.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-tamil text-sm font-semibold text-[#0B1E47] dark:text-white">
                        {lang === 'ta' ? branch.nameTa : branch.name}
                      </p>
                      {(lang === 'ta' ? branch.cityTa : branch.city) && (
                        <p className="mt-0.5 font-tamil text-[11px] font-medium text-[#1D4E89] dark:text-[#F4B41A]">
                          {lang === 'ta' ? branch.cityTa : branch.city}
                        </p>
                      )}
                      {(lang === 'ta' ? branch.addressTa : branch.address) && (
                        <p className="mt-0.5 font-tamil text-xs text-slate-500 dark:text-slate-300">
                          {lang === 'ta' ? branch.addressTa : branch.address}
                        </p>
                      )}
                    </div>
                    <div className="inline-flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditBranch(branch)}
                        aria-label={`Edit branch ${branch.name}`}
                        title={t('Edit Branch', 'திருத்து')}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:text-slate-300"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBranchError('');
                          setBranchPendingDelete(branch);
                        }}
                        aria-label={`Delete branch ${branch.name}`}
                        title={t('Delete Branch', 'நீக்கு')}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {branchPendingDelete && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-branch-dialog-title"
                className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
              >
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
                  <h3
                    id="delete-branch-dialog-title"
                    className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white"
                  >
                    {t('Delete Branch Church?', 'கிளை சபையை நீக்கவா?')}
                  </h3>
                  <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      `Are you sure you want to delete "${branchPendingDelete.name}"${branchPendingDelete.city ? ` (${branchPendingDelete.city})` : ''}? It will be removed from the Regional Fellowship Directory.`,
                      `"${branchPendingDelete.nameTa || branchPendingDelete.name}" கிளையை நிச்சயமாக நீக்க விரும்புகிறீர்களா? இது மண்டல சபைகளின் பட்டியலிலிருந்து நீக்கப்படும்.`
                    )}
                  </p>
                  {branchError && (
                    <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {branchError}
                    </p>
                  )}
                  <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      disabled={branchDeleting}
                      onClick={() => setBranchPendingDelete(null)}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2 font-tamil text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 disabled:opacity-60 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
                    >
                      {t('Cancel', 'ரத்து')}
                    </button>
                    <button
                      type="button"
                      disabled={branchDeleting}
                      onClick={() => void handleConfirmDeleteBranch()}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-rose-600 px-5 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                    >
                      {branchDeleting
                        ? t('Deleting...', 'நீக்குகிறது...')
                        : t('Confirm Delete', 'நீக்குதலை உறுதிப்படுத்து')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          </div>
        )}

        {/* 7. TESTIMONIES MANAGEMENT (FULL CRUD) */}
        {showTestimoniesBlock && <AdminTestimonialsPanel />}

        {/* 6. WEBSITE TEXT, TIMINGS & CONTACT SETTINGS */}
        {showSettingsBlock && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
            <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
              {t('Edit Website Text, Service Timings & Contact Info', 'இணையதள உரை, ஆராதனை நேரங்கள் & தொடர்பு விவரங்கள்')}
            </h2>
            <p className="mt-1 font-tamil text-xs text-slate-500 dark:text-slate-300">
              {t(
                'Leave any box blank to keep the default website text. Changes update the live site immediately.',
                'இயல்புநிலை உரையை வைத்திருக்க பெட்டியை காலியாக விடவும்.'
              )}
            </p>
            <form onSubmit={handleSaveSettings} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="admin-set-church-name" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Church Name (Footer)', 'திருச்சபை பெயர்')}
                </label>
                <input
                  id="admin-set-church-name"
                  type="text"
                  value={churchName}
                  onChange={(e) => setChurchName(e.target.value)}
                  placeholder="HEBRON CASTLE CHURCH"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-motto" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Home Banner Motto Verse', 'முகப்பு ஆதார வசனம்')}
                </label>
                <input
                  id="admin-set-motto"
                  type="text"
                  value={mottoVerse}
                  onChange={(e) => setMottoVerse(e.target.value)}
                  placeholder="All these men of war... came to Hebron with a loyal heart..."
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-ref" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Motto Verse Reference', 'வசனக் குறிப்பு')}
                </label>
                <input
                  id="admin-set-ref"
                  type="text"
                  value={mottoReference}
                  onChange={(e) => setMottoReference(e.target.value)}
                  placeholder="1 Chronicles 12:38"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-phone" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Church Phone Number', 'திருச்சபை தொலைபேசி எண்')}
                </label>
                <input
                  id="admin-set-phone"
                  type="text"
                  value={phoneDisplay}
                  onChange={(e) => setPhoneDisplay(e.target.value)}
                  placeholder="+91 44 2817 0000"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-email" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Church Email', 'திருச்சபை மின்னஞ்சல்')}
                </label>
                <input
                  id="admin-set-email"
                  type="text"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="office@hebroncastlechurch.org"
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="admin-set-address" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Main Sanctuary Address', 'பிரதான ஆலய முகவரி')}
                </label>
                <input
                  id="admin-set-address"
                  type="text"
                  value={contactAddress}
                  onChange={(e) => setContactAddress(e.target.value)}
                  placeholder="Peter Mansion, No. 17, Pushpa Nagar Main Road, Nungambakkam, Chennai – 600034, Tamil Nadu"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-min-address" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Hebron Ministries Office Address', 'எபிரோன் ஊழியங்கள் அலுவலக முகவரி')}
                </label>
                <input
                  id="admin-set-min-address"
                  type="text"
                  value={ministriesAddress}
                  onChange={(e) => setMinistriesAddress(e.target.value)}
                  placeholder="Peter Mansion, No. 17, Pushpa Nagar Main Road, Nungambakkam, Chennai – 600034, Tamil Nadu"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-min-phone" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Hebron Ministries Office Phone', 'ஊழியங்கள் அலுவலக தொலைபேசி')}
                </label>
                <input
                  id="admin-set-min-phone"
                  type="text"
                  value={ministriesPhone}
                  onChange={(e) => setMinistriesPhone(e.target.value)}
                  placeholder="+91 44 2817 0000"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-s1-label" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('1st Service Name', '1-ம் ஆராதனை பெயர்')}
                </label>
                <input
                  id="admin-set-s1-label"
                  type="text"
                  value={service1Label}
                  onChange={(e) => setService1Label(e.target.value)}
                  placeholder="1st Service"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-s1" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('1st Sunday Service Timing', '1-ம் ஞாயிறு ஆராதனை நேரம்')}
                </label>
                <input
                  id="admin-set-s1"
                  type="text"
                  value={service1Timing}
                  onChange={(e) => setService1Timing(e.target.value)}
                  placeholder="6:00 AM – 8:00 AM"
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="admin-set-s1-note" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('1st Service Description', '1-ம் ஆராதனை விளக்கம்')}
                </label>
                <input
                  id="admin-set-s1-note"
                  type="text"
                  value={service1Note}
                  onChange={(e) => setService1Note(e.target.value)}
                  placeholder="Morning Tamil & Telugu worship service..."
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-set-s2-label" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('2nd Service Name', '2-ம் ஆராதனை பெயர்')}
                </label>
                <input
                  id="admin-set-s2-label"
                  type="text"
                  value={service2Label}
                  onChange={(e) => setService2Label(e.target.value)}
                  placeholder="2nd Service"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-s2" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('2nd Sunday Service Timing', '2-ம் ஞாயிறு ஆராதனை நேரம்')}
                </label>
                <input
                  id="admin-set-s2"
                  type="text"
                  value={service2Timing}
                  onChange={(e) => setService2Timing(e.target.value)}
                  placeholder="8:30 AM – 10:30 AM"
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="admin-set-s2-note" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('2nd Service Description', '2-ம் ஆராதனை விளக்கம்')}
                </label>
                <input
                  id="admin-set-s2-note"
                  type="text"
                  value={service2Note}
                  onChange={(e) => setService2Note(e.target.value)}
                  placeholder="Main Tamil congregation worship..."
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-set-s3-label" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('3rd Service Name', '3-ம் ஆராதனை பெயர்')}
                </label>
                <input
                  id="admin-set-s3-label"
                  type="text"
                  value={service3Label}
                  onChange={(e) => setService3Label(e.target.value)}
                  placeholder="3rd Service"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-s3" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('3rd Sunday Service Timing', '3-ம் ஞாயிறு ஆராதனை நேரம்')}
                </label>
                <input
                  id="admin-set-s3"
                  type="text"
                  value={service3Timing}
                  onChange={(e) => setService3Timing(e.target.value)}
                  placeholder="11:00 AM – 1:00 PM"
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="admin-set-s3-note" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('3rd Service Description', '3-ம் ஆராதனை விளக்கம்')}
                </label>
                <input
                  id="admin-set-s3-note"
                  type="text"
                  value={service3Note}
                  onChange={(e) => setService3Note(e.target.value)}
                  placeholder="Late-morning bilingual Tamil & English worship..."
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-set-srv-head" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Services Section Heading', 'ஆராதனை பிரிவு தலைப்பு')}
                </label>
                <input
                  id="admin-set-srv-head"
                  type="text"
                  value={servicesHeading}
                  onChange={(e) => setServicesHeading(e.target.value)}
                  placeholder="Sunday Worship Services"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-srv-intro" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Services Intro Text', 'ஆராதனை அறிமுக உரை')}
                </label>
                <input
                  id="admin-set-srv-intro"
                  type="text"
                  value={servicesIntro}
                  onChange={(e) => setServicesIntro(e.target.value)}
                  placeholder="Join our congregation in Nungambakkam, Chennai..."
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-set-pastor-name" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Senior Pastor Name', 'தலைமை போதகர் பெயர்')}
                </label>
                <input
                  id="admin-set-pastor-name"
                  type="text"
                  value={pastorName}
                  onChange={(e) => setPastorName(e.target.value)}
                  placeholder="Bishop Rev. Dr. K. B. Edison"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-pastor-role" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Pastor Designation', 'பதவி / பொறுப்பு')}
                </label>
                <input
                  id="admin-set-pastor-role"
                  type="text"
                  value={pastorDesignation}
                  onChange={(e) => setPastorDesignation(e.target.value)}
                  placeholder="Founder & Senior Pastor"
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="admin-set-pastor-bio" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('About Pastor Bio', 'போதகர் குறிப்பு')}
                </label>
                <textarea
                  id="admin-set-pastor-bio"
                  rows={2}
                  value={pastorBio}
                  onChange={(e) => setPastorBio(e.target.value)}
                  placeholder="Write pastor biography..."
                  className={`${inputClass} min-h-[72px] resize-y`}
                />
              </div>

              <div>
                <label htmlFor="admin-set-min-title" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('About Ministries Title', 'ஊழியங்கள் தலைப்பு')}
                </label>
                <input
                  id="admin-set-min-title"
                  type="text"
                  value={ministriesTitle}
                  onChange={(e) => setMinistriesTitle(e.target.value)}
                  placeholder="Hebron Ministries"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-mag-title" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('Magazine Title', 'இதழ் பெயர்')}
                </label>
                <input
                  id="admin-set-mag-title"
                  type="text"
                  value={magazineTitle}
                  onChange={(e) => setMagazineTitle(e.target.value)}
                  placeholder="Aayuthathari – Hebron Magazine"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-wa" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('WhatsApp Enquiry Number (with country code)', 'வாட்ஸ்அப் எண்')}
                </label>
                <input
                  id="admin-set-wa"
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="919962000469"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-set-min-desc" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('About Ministries Description', 'ஊழியங்கள் விளக்கம்')}
                </label>
                <input
                  id="admin-set-min-desc"
                  type="text"
                  value={ministriesDescription}
                  onChange={(e) => setMinistriesDescription(e.target.value)}
                  placeholder="Write ministries overview..."
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2 mt-2 border-t border-slate-200/80 pt-5 dark:border-[#F4B41A]/20">
                <p className="font-tamil text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {t('Page Headings & Section Text', 'பக்க தலைப்புகள் & விளக்கங்கள்')}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="admin-set-hlc-title" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('HLC Literature Centre Title', 'இலக்கிய மையம் தலைப்பு')}
                    </label>
                    <input
                      id="admin-set-hlc-title"
                      type="text"
                      value={hlcTitle}
                      onChange={(e) => setHlcTitle(e.target.value)}
                      placeholder="Hebron Literature Centre (HLC)"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-set-testimonies-heading" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Testimonies Section Heading', 'சாட்சிகள் தலைப்பு')}
                    </label>
                    <input
                      id="admin-set-testimonies-heading"
                      type="text"
                      value={testimoniesHeading}
                      onChange={(e) => setTestimoniesHeading(e.target.value)}
                      placeholder="Testimonies"
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="admin-set-hlc-desc" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('HLC Literature Centre Description', 'இலக்கிய மையம் விளக்கம்')}
                    </label>
                    <input
                      id="admin-set-hlc-desc"
                      type="text"
                      value={hlcDescription}
                      onChange={(e) => setHlcDescription(e.target.value)}
                      placeholder="Dedicated on January 26, 1999..."
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="admin-set-mag-desc" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Aayuthathari Magazine Description', 'ஆயுததாரி இதழ் விளக்கம்')}
                    </label>
                    <input
                      id="admin-set-mag-desc"
                      type="text"
                      value={magazineDescription}
                      onChange={(e) => setMagazineDescription(e.target.value)}
                      placeholder="Customize your purchase or subscription enquiry..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-set-minpage-heading" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Our Ministries Page Heading', 'ஊழியங்கள் பக்க தலைப்பு')}
                    </label>
                    <input
                      id="admin-set-minpage-heading"
                      type="text"
                      value={ministriesPageHeading}
                      onChange={(e) => setMinistriesPageHeading(e.target.value)}
                      placeholder="Our Ministries"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-set-minpage-intro" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Our Ministries Page Intro', 'ஊழியங்கள் பக்க அறிமுகம்')}
                    </label>
                    <input
                      id="admin-set-minpage-intro"
                      type="text"
                      value={ministriesPageIntro}
                      onChange={(e) => setMinistriesPageIntro(e.target.value)}
                      placeholder="Explore all ministries across worship..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-set-contact-heading" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Contact Page Heading', 'தொடர்பு பக்க தலைப்பு')}
                    </label>
                    <input
                      id="admin-set-contact-heading"
                      type="text"
                      value={contactHeading}
                      onChange={(e) => setContactHeading(e.target.value)}
                      placeholder="Contact & Location"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-set-contact-intro" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Contact Page Intro', 'தொடர்பு பக்க அறிமுகம்')}
                    </label>
                    <input
                      id="admin-set-contact-intro"
                      type="text"
                      value={contactIntro}
                      onChange={(e) => setContactIntro(e.target.value)}
                      placeholder="We welcome you to worship with us..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-set-offering-heading" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Offering Page Heading', 'காணிக்கை பக்க தலைப்பு')}
                    </label>
                    <input
                      id="admin-set-offering-heading"
                      type="text"
                      value={offeringHeading}
                      onChange={(e) => setOfferingHeading(e.target.value)}
                      placeholder="Give Generously"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-set-offering-intro" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t('Offering Page Intro', 'காணிக்கை பக்க அறிமுகம்')}
                    </label>
                    <input
                      id="admin-set-offering-intro"
                      type="text"
                      value={offeringIntro}
                      onChange={(e) => setOfferingIntro(e.target.value)}
                      placeholder="Partner with Hebron Ministries..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 mt-2 border-t border-slate-200/80 pt-5 dark:border-[#F4B41A]/20">
                <p className="font-tamil text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {t('Website Layer Images (Upload or Paste Image URL)', 'இணையதள படங்கள் (புகைப்படம் பதிவேற்றவும்)')}
                </p>
                <p className="mt-1 font-tamil text-xs text-slate-500 dark:text-slate-300">
                  {t(
                    'Change any photo shown across the website. Click "Save Website Settings" below after uploading.',
                    'இணையதளத்தின் எந்தப் படத்தையும் இங்கே எளிதாக மாற்றலாம். மாற்றிய பின் கீழே சேமி என்பதை அழுத்தவும்.'
                  )}
                </p>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {(
                    [
                      {
                        id: 'logo',
                        slotKey: 'churchLogoImage' as SiteImageSlotKey,
                        label: t('Church Logo (Header & Footer)', 'திருச்சபை சின்னம் (Logo)'),
                        value: churchLogoImage,
                        setter: setChurchLogoImage,
                        fallback: '/assets/aistudio/1599115761397_hcc_logo__2__cbfb01c2.png',
                      },
                      {
                        id: 'pastor-portrait',
                        slotKey: 'pastorPortraitImage' as SiteImageSlotKey,
                        label: t('Pastor Photo (Home · Next to Daily Manna)', 'போதகர் படம் (முகப்பு)'),
                        value: pastorPortraitImage,
                        setter: setPastorPortraitImage,
                        fallback: '/assets/aistudio/Pastor_edison_f9d32694.jpg',
                      },
                      {
                        id: 'family-photo',
                        slotKey: 'familyPhotoImage' as SiteImageSlotKey,
                        label: t('Family Photo (About Us Page)', 'குடும்பப் படம் (எங்களைப் பற்றி)'),
                        value: familyPhotoImage,
                        setter: setFamilyPhotoImage,
                        fallback: '/assets/aistudio/pastor_family.jpg',
                      },
                      {
                        id: 'hlc-photo',
                        slotKey: 'hlcImage' as SiteImageSlotKey,
                        label: t('Hebron Literature Centre (HLC) Photo', 'இலக்கிய மையம் படம்'),
                        value: hlcImage,
                        setter: setHlcImage,
                        fallback: '/assets/aistudio/hebron_literature_centre.jpg',
                      },
                      {
                        id: 'magazine-cover',
                        slotKey: 'magazineCoverImage' as SiteImageSlotKey,
                        label: t('Aayuthathari Magazine Cover', 'ஆயுததாரி இதழ் அட்டைப்படம்'),
                        value: magazineCoverImage,
                        setter: setMagazineCoverImage,
                        fallback: '/images/aayuthathari-magazine-cover.jpg',
                      },
                    ]
                  ).map((slot) => (
                    <div
                      key={slot.id}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/80 p-4 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={slot.value || slot.fallback}
                          alt={slot.label}
                          className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 bg-white object-cover dark:border-[#F4B41A]/30"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-tamil text-xs font-bold text-[#0B1E47] dark:text-white">
                            {slot.label}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <label className="inline-flex cursor-pointer items-center rounded-full bg-[#1B5CE6] px-3 py-1.5 font-tamil text-[11px] font-semibold text-white hover:bg-[#1548B8]">
                              <span>{t('Upload Photo', 'படம் பதிவேற்று')}</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) =>
                                  handleSiteImageFile(slot.slotKey, e.target.files?.[0], slot.setter)
                                }
                              />
                            </label>
                            {slot.value && (
                              <button
                                type="button"
                                onClick={() => {
                                  slot.setter('');
                                  setSiteImageFiles((prev) => {
                                    const next = { ...prev };
                                    delete next[slot.slotKey];
                                    return next;
                                  });
                                }}
                                className="rounded-full border border-slate-300 bg-white px-3 py-1.5 font-tamil text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-200"
                              >
                                {t('Reset Default', 'இயல்புநிலை')}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={slot.value.startsWith('data:') ? '' : slot.value}
                        onChange={(e) => {
                          slot.setter(e.target.value);
                          setSiteImageFiles((prev) => {
                            const next = { ...prev };
                            delete next[slot.slotKey];
                            return next;
                          });
                        }}
                        placeholder={
                          slot.value.startsWith('data:')
                            ? t('Uploaded image ready — click Save below', 'படம் தயார் — கீழே சேமிக்கவும்')
                            : t('Or paste image URL (https://...)', 'அல்லது படத்தின் URL இடவும்')
                        }
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-end md:col-span-2">
                <button
                  type="submit"
                  disabled={settingsSubmitting}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-8 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] hover:bg-[#E0A10C] disabled:opacity-60"
                >
                  <span>{settingsSubmitting ? t('Saving...', 'சேமிக்கிறது...') : t('Save Website Settings', 'அமைப்புகளைச் சேமி')}</span>
                </button>
              </div>
              {settingsError && (
                <p role="alert" className="md:col-span-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {settingsError}
                </p>
              )}
              {settingsSuccess && (
                <p role="status" className="md:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  {settingsSuccess}
                </p>
              )}
            </form>
          </div>
        )}

        {/* 9. ADMIN PASSWORD CHANGE (SUPABASE AUTH) */}
        {showSecurityBlock && (
          <div className="rounded-3xl border border-[#1D4E89]/15 bg-white p-6 shadow-sm sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-[#E5B52E]/15">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F7FA] text-[#1D4E89] dark:bg-[#10234F] dark:text-[#E5B52E]">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Account Security · Supabase Auth', 'கணக்கு பாதுகாப்பு · Supabase Auth')}
                  </p>
                  <h2 className="font-tamil font-display text-xl font-bold text-[#10234F] dark:text-white">
                    {t('Change Admin Password', 'நிர்வாக கடவுச்சொல் மாற்றம்')}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowSecurityPasswords((prev) => !prev)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-[#F5F7FA] px-3.5 py-1.5 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200"
              >
                {showSecurityPasswords ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Hide Passwords', 'மறை')}</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Show Passwords', 'காட்டு')}</span>
                  </>
                )}
              </button>
            </div>

            <form
              onSubmit={handlePasswordChangeSubmit}
              noValidate
              className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              <div>
                <label
                  htmlFor="admin-current-password"
                  className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {t('Current Password', 'தற்போதைய கடவுச்சொல்')} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="admin-current-password"
                  type={showSecurityPasswords ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={currentAdminPassword}
                  onChange={(e) => setCurrentAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-new-password"
                  className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {t('New Password (min 8 chars)', 'புதிய கடவுச்சொல் (குறைந்தது 8 எழுத்துகள்)')}{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="admin-new-password"
                  type={showSecurityPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {t('Confirm New Password', 'புதிய கடவுச்சொல்லை உறுதி செய்க')}{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="admin-confirm-password"
                  type={showSecurityPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>

              {passwordChangeError && (
                <p
                  role="alert"
                  className="md:col-span-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
                >
                  {passwordChangeError}
                </p>
              )}

              {passwordChangeSuccess && (
                <p
                  role="status"
                  className="md:col-span-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200"
                >
                  {passwordChangeSuccess}
                </p>
              )}

              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={passwordChangeSubmitting}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-7 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {passwordChangeSubmitting
                      ? t('Updating Password...', 'புதுப்பிக்கிறது...')
                      : t('Update Password', 'கடவுச்சொல்லைப் புதுப்பி')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {showThemeBlock && <AdminThemeCustomizerPanel />}
      </div>
    </section>
  );
}
