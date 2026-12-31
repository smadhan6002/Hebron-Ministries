import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  HeartHandshake,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  exportMembershipsToExcel,
  exportPrayerRequestsToExcel,
} from '../../lib/excelExport';
import { useLanguage } from '../../context/LanguageContext';
import {
  MEMBERSHIP_APPLICATION_STATUSES,
  PRAYER_REQUEST_STATUSES,
  type MembershipApplicationRecord,
  type MembershipApplicationStatus,
  type PrayerRequestRecord,
  type PrayerRequestStatus,
} from '../../services/formsService';

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

const PRAYER_STATUS_STYLES: Record<PrayerRequestStatus, string> = {
  new: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-[#F4B41A]/50 dark:bg-[#F4B41A]/15 dark:text-[#F4B41A]',
  read: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-500/40 dark:bg-slate-800 dark:text-slate-200',
  praying:
    'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-400/40 dark:bg-blue-950/50 dark:text-blue-200',
  completed:
    'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-200',
};

const MEMBERSHIP_STATUS_STYLES: Record<MembershipApplicationStatus, string> = {
  new: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-[#F4B41A]/50 dark:bg-[#F4B41A]/15 dark:text-[#F4B41A]',
  reviewed:
    'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-400/40 dark:bg-blue-950/50 dark:text-blue-200',
  approved:
    'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-200',
  rejected:
    'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200',
};

interface PrayerRequestsAdminPanelProps {
  requests: PrayerRequestRecord[];
  loading: boolean;
  error: string;
  onRefresh: () => Promise<void>;
  onUpdate: (
    id: string,
    updates: { status?: PrayerRequestStatus; adminNotes?: string | null }
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function PrayerRequestsAdminPanel({
  requests,
  loading,
  error,
  onRefresh,
  onUpdate,
  onDelete,
}: PrayerRequestsAdminPanelProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PrayerRequestStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<PrayerRequestStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.contactNumber.toLowerCase().includes(q) ||
        item.prayerRequest.toLowerCase().includes(q)
      );
    });
  }, [requests, query, statusFilter]);

  const selectedRequest = useMemo(
    () => requests.find((item) => item.id === selectedId) ?? null,
    [requests, selectedId]
  );

  const openDetails = (item: PrayerRequestRecord) => {
    setSelectedId(item.id);
    setEditStatus(item.status);
    setEditNotes(item.adminNotes ?? '');
    setActionError('');
    setActionSuccess('');
  };

  const handleSaveDetails = async () => {
    if (!selectedRequest || saving) return;
    setActionError('');
    setActionSuccess('');
    setSaving(true);
    try {
      await onUpdate(selectedRequest.id, {
        status: editStatus,
        adminNotes: editNotes.trim() || null,
      });
      setActionSuccess(
        t('Prayer request updated.', 'ஜெப விண்ணப்பம் புதுப்பிக்கப்பட்டது.')
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : t('Could not update prayer request.', 'புதுப்பிக்க முடியவில்லை.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPrayerStatus = async (
    id: string,
    status: PrayerRequestStatus
  ) => {
    if (saving) return;
    setActionError('');
    setActionSuccess('');
    setSaving(true);
    try {
      await onUpdate(id, { status });
      if (selectedId === id) {
        setEditStatus(status);
      }
      setActionSuccess(
        t(`Prayer request marked as ${status}.`, 'ஜெப விண்ணப்ப நிலை புதுப்பிக்கப்பட்டது.')
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : t('Could not update prayer request status.', 'நிலையைப் புதுப்பிக்க முடியவில்லை.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setActionError('');
    setDeletingId(id);
    try {
      await onDelete(id);
      if (selectedId === id) {
        setSelectedId(null);
      }
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : t('Could not delete prayer request.', 'நீக்க முடியவில்லை.')
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      id="admin-prayer-requests-section"
      className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center dark:border-[#F4B41A]/15">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-[#1B5CE6] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {t('Confidential Pastoral Inbox', 'ரகசிய ஜெபப் பெட்டி')}
            </p>
            <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
              {t('Prayer Requests', 'ஜெப விண்ணப்பங்கள்')} ({requests.length})
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search name or phone...', 'பெயர் அல்லது எண் தேடு...')}
              aria-label={t('Search prayer requests', 'ஜெப விண்ணப்பங்களைத் தேடு')}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC]/60 py-2 pr-3 pl-9 font-tamil text-xs text-[#0B1E47] placeholder:text-slate-400 focus:border-[#D99B0E] focus:bg-white focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | PrayerRequestStatus)
            }
            aria-label={t('Filter by status', 'நிலையின் அடிப்படையில் வடிகட்டவும்')}
            className="min-h-[36px] rounded-xl border border-slate-200 bg-[#F8FAFC]/60 px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] focus:border-[#D99B0E] focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
          >
            <option value="all">{t('All Statuses', 'அனைத்து நிலைகளும்')}</option>
            {PRAYER_REQUEST_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.toUpperCase()}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              const res = exportPrayerRequestsToExcel(requests);
              setActionSuccess(`Exported ${res.rowCount} Prayer Requests to ${res.filename}.`);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 font-tamil text-xs font-bold text-white transition-colors hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Prayer Requests – Excel</span>
          </button>

          <button
            type="button"
            onClick={() => void onRefresh()}
            disabled={loading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] disabled:opacity-60 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{t('Refresh', 'புதுப்பி')}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void onRefresh()}
            className="font-semibold underline"
          >
            {t('Retry', 'மீண்டும் முயற்சிக்கவும்')}
          </button>
        </div>
      )}

      {actionError && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
        >
          {actionError}
        </p>
      )}

      <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className={selectedRequest ? 'xl:col-span-7' : 'xl:col-span-12'}>
          {loading && requests.length === 0 ? (
            <div className="space-y-3 py-4">
              <div className="h-16 animate-pulse rounded-2xl bg-slate-100 dark:bg-[#0B1E47]" />
              <div className="h-16 animate-pulse rounded-2xl bg-slate-100 dark:bg-[#0B1E47]" />
            </div>
          ) : filteredRequests.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-[#F8FAFC]/60 py-8 text-center font-tamil text-sm text-slate-500 dark:border-[#F4B41A]/20 dark:bg-[#081636] dark:text-slate-300">
              {requests.length === 0
                ? t(
                    'No prayer requests submitted yet.',
                    'இதுவரை ஜெப விண்ணப்பங்கள் எதுவும் சமர்ப்பிக்கப்படவில்லை.'
                  )
                : t(
                    'No prayer requests match your search or filter.',
                    'தேடலுக்குப் பொருந்தும் ஜெப விண்ணப்பங்கள் இல்லை.'
                  )}
            </p>
          ) : (
            <div className="max-h-[460px] divide-y divide-amber-100 overflow-y-auto pr-1 dark:divide-[#F4B41A]/15">
              {filteredRequests.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 py-3.5 transition-colors sm:flex-row sm:items-start ${
                    selectedId === item.id
                      ? 'rounded-xl bg-[#F8FAFC] px-3 dark:bg-[#081636]'
                      : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-tamil text-sm font-bold text-[#0B1E47] dark:text-white">
                        {item.name}
                      </p>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${PRAYER_STATUS_STYLES[item.status]}`}
                      >
                        {item.status}
                      </span>
                      {item.wantContact && (
                        <span className="rounded-full bg-[#F4B41A]/20 px-2 py-0.5 font-tamil text-[10px] font-semibold text-[#0B1E47] dark:text-[#F4B41A]">
                          {t('Wants Prayer Call', 'தொடர்பு கொள்ள விரும்புகிறார்')}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {item.contactNumber} · {formatTimestamp(item.createdAt)}
                    </p>
                    <p className="mt-1.5 line-clamp-2 font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.prayerRequest}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 self-end sm:self-start">
                    {item.status === 'new' && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleQuickPrayerStatus(item.id, 'read')}
                        className="inline-flex h-8 items-center rounded-lg border border-blue-200 bg-blue-50 px-2.5 font-tamil text-[11px] font-semibold text-blue-800 transition-colors hover:bg-blue-100 disabled:opacity-60 dark:border-blue-400/35 dark:bg-blue-950/40 dark:text-blue-200"
                      >
                        {t('Mark Reviewed', 'பார்க்கப்பட்டது')}
                      </button>
                    )}
                    {item.status !== 'completed' && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleQuickPrayerStatus(item.id, 'completed')}
                        className="inline-flex h-8 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 font-tamil text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-500/35 dark:bg-emerald-950/40 dark:text-emerald-200"
                      >
                        {t('Complete', 'முடிந்தது')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openDetails(item)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#E5B52E] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('View', 'காண்க')}</span>
                    </button>

                    {confirmDeleteId === item.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDelete(item.id)}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {deletingId === item.id ? '...' : t('Confirm', 'உறுதி')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 dark:border-slate-600 dark:text-slate-300"
                        >
                          {t('Cancel', 'ரத்து')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete prayer request from ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedRequest && (
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC]/80 p-5 xl:col-span-5 dark:border-[#F4B41A]/30 dark:bg-[#081636]">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-[#F4B41A]/20">
              <div>
                <p className="font-tamil text-xs font-semibold text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {t('Prayer Request Details', 'ஜெப விண்ணப்ப விவரம்')}
                </p>
                <h3 className="mt-0.5 font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                  {selectedRequest.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close details"
                className="rounded-lg p-1 text-slate-500 hover:text-[#0B1E47] dark:text-slate-300 dark:hover:text-[#F4B41A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 font-tamil text-xs text-slate-700 dark:text-slate-200">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${selectedRequest.contactNumber.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1B5CE6] hover:underline dark:text-[#F4B41A]"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedRequest.contactNumber}</span>
                </a>
                <span>·</span>
                <span>
                  {t('Language:', 'மொழி:')} {(selectedRequest.language || 'en').toUpperCase()}
                </span>
                <span>·</span>
                <span>
                  {t('Contact Consent:', 'தொடர்பு சம்மதம்:')}{' '}
                  {selectedRequest.wantContact ? t('Yes', 'ஆம்') : t('No', 'இல்லை')}
                </span>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Submitted:', 'சமர்ப்பிக்கப்பட்டது:')} {formatTimestamp(selectedRequest.createdAt)}
              </p>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#0B1E47] dark:border-[#F4B41A]/20 dark:bg-[#0B1E47] dark:text-slate-100">
                {selectedRequest.prayerRequest}
              </div>

              <div>
                <label
                  htmlFor="admin-prayer-status"
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  {t('Status', 'நிலை')}
                </label>
                <select
                  id="admin-prayer-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as PrayerRequestStatus)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B1E47] focus:border-[#D99B0E] focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
                >
                  {PRAYER_REQUEST_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-prayer-notes"
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  {t('Pastoral / Admin Notes', 'நிர்வாகக் குறிப்புகள்')}
                </label>
                <textarea
                  id="admin-prayer-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder={t('Add follow-up notes...', 'குறிப்புகளைச் சேர்க்கவும்...')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1E47] focus:border-[#D99B0E] focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
                />
              </div>

              {actionSuccess && (
                <p
                  role="status"
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{actionSuccess}</span>
                </p>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveDetails()}
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-full bg-[#F4B41A] px-5 py-2 text-xs font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C] disabled:opacity-60"
              >
                {saving
                  ? t('Saving Update...', 'சேமிக்கிறது...')
                  : t('Save Status & Notes', 'நிலை & குறிப்பைச் சேமி')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface MembershipApplicationsAdminPanelProps {
  applications: MembershipApplicationRecord[];
  loading: boolean;
  error: string;
  onRefresh: () => Promise<void>;
  onUpdate: (
    id: string,
    updates: { status?: MembershipApplicationStatus; adminNotes?: string | null }
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function MembershipApplicationsAdminPanel({
  applications,
  loading,
  error,
  onRefresh,
  onUpdate,
  onDelete,
}: MembershipApplicationsAdminPanelProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MembershipApplicationStatus>('all');
  const [pastoralFilter, setPastoralFilter] = useState<'all' | 'home_visit' | 'unbaptized'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<MembershipApplicationStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredApplications = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (pastoralFilter === 'home_visit' && item.homeVisit !== 'Yes') return false;
      if (pastoralFilter === 'unbaptized' && item.baptism !== 'No') return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.mobileNumber.toLowerCase().includes(q) ||
        item.whatsappNumber.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q)
      );
    });
  }, [applications, query, statusFilter, pastoralFilter]);

  const selectedApplication = useMemo(
    () => applications.find((item) => item.id === selectedId) ?? null,
    [applications, selectedId]
  );

  const openDetails = (item: MembershipApplicationRecord) => {
    setSelectedId(item.id);
    setEditStatus(item.status);
    setEditNotes(item.adminNotes ?? '');
    setActionError('');
    setActionSuccess('');
  };

  const handleSaveDetails = async () => {
    if (!selectedApplication || saving) return;
    setActionError('');
    setActionSuccess('');
    setSaving(true);
    try {
      await onUpdate(selectedApplication.id, {
        status: editStatus,
        adminNotes: editNotes.trim() || null,
      });
      setActionSuccess(
        t('Membership application updated.', 'அங்கத்துவ விண்ணப்பம் புதுப்பிக்கப்பட்டது.')
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : t('Could not update application.', 'புதுப்பிக்க முடியவில்லை.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickMembershipStatus = async (
    id: string,
    status: MembershipApplicationStatus
  ) => {
    if (saving) return;
    setActionError('');
    setActionSuccess('');
    setSaving(true);
    try {
      await onUpdate(id, { status });
      if (selectedId === id) {
        setEditStatus(status);
      }
      setActionSuccess(
        t(
          `Application marked as ${status}.`,
          'விண்ணப்ப நிலை வெற்றிகரமாக மாற்றப்பட்டது.'
        )
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : t('Could not update application status.', 'நிலையைப் புதுப்பிக்க முடியவில்லை.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setActionError('');
    setDeletingId(id);
    try {
      await onDelete(id);
      if (selectedId === id) {
        setSelectedId(null);
      }
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : t('Could not delete application.', 'நீக்க முடியவில்லை.')
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      id="admin-membership-applications-section"
      className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center dark:border-[#F4B41A]/15">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-[#1B5CE6] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {t('Church Registry Submissions', 'சபை அங்கத்துவப் பதிவுகள்')}
            </p>
            <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
              {t('Membership Applications', 'அங்கத்துவ விண்ணப்பங்கள்')} ({applications.length})
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search name, mobile, address...', 'பெயர், எண், முகவரி...')}
              aria-label={t('Search membership applications', 'அங்கத்துவ விண்ணப்பங்களைத் தேடு')}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC]/60 py-2 pr-3 pl-9 font-tamil text-xs text-[#0B1E47] placeholder:text-slate-400 focus:border-[#D99B0E] focus:bg-white focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | MembershipApplicationStatus)
            }
            aria-label={t('Filter by application status', 'விண்ணப்ப நிலை வடிகட்டி')}
            className="min-h-[36px] rounded-xl border border-slate-200 bg-[#F8FAFC]/60 px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] focus:border-[#D99B0E] focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
          >
            <option value="all">{t('All Statuses', 'அனைத்து நிலைகளும்')}</option>
            {MEMBERSHIP_APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.toUpperCase()}
              </option>
            ))}
          </select>

          <select
            value={pastoralFilter}
            onChange={(e) =>
              setPastoralFilter(
                e.target.value as 'all' | 'home_visit' | 'unbaptized'
              )
            }
            aria-label={t('Pastoral filter', 'ஆவிக்குரிய வடிகட்டி')}
            className="min-h-[36px] rounded-xl border border-slate-200 bg-[#F8FAFC]/60 px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] focus:border-[#D99B0E] focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
          >
            <option value="all">{t('All Applicants', 'அனைத்து விண்ணப்பதாரர்கள்')}</option>
            <option value="home_visit">{t('Requests Home Visit', 'இல்ல சந்திப்பு வேண்டும்')}</option>
            <option value="unbaptized">{t('Needs Baptism Follow-up', 'ஞானஸ்நானம் பெறாதவர்')}</option>
          </select>

          <button
            type="button"
            onClick={() => {
              const res = exportMembershipsToExcel(applications);
              setActionSuccess(`Exported ${res.rowCount} Memberships to ${res.filename}.`);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 font-tamil text-xs font-bold text-white transition-colors hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Memberships – Excel</span>
          </button>

          <button
            type="button"
            onClick={() => void onRefresh()}
            disabled={loading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] disabled:opacity-60 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{t('Refresh', 'புதுப்பி')}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void onRefresh()}
            className="font-semibold underline"
          >
            {t('Retry', 'மீண்டும் முயற்சிக்கவும்')}
          </button>
        </div>
      )}

      {actionError && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
        >
          {actionError}
        </p>
      )}

      <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className={selectedApplication ? 'xl:col-span-6' : 'xl:col-span-12'}>
          {loading && applications.length === 0 ? (
            <div className="space-y-3 py-4">
              <div className="h-16 animate-pulse rounded-2xl bg-slate-100 dark:bg-[#0B1E47]" />
              <div className="h-16 animate-pulse rounded-2xl bg-slate-100 dark:bg-[#0B1E47]" />
            </div>
          ) : filteredApplications.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-[#F8FAFC]/60 py-8 text-center font-tamil text-sm text-slate-500 dark:border-[#F4B41A]/20 dark:bg-[#081636] dark:text-slate-300">
              {applications.length === 0
                ? t(
                    'No membership applications submitted yet.',
                    'இதுவரை அங்கத்துவ விண்ணப்பங்கள் எதுவும் சமர்ப்பிக்கப்படவில்லை.'
                  )
                : t(
                    'No membership applications match your search or filter.',
                    'தேடலுக்குப் பொருந்தும் விண்ணப்பங்கள் இல்லை.'
                  )}
            </p>
          ) : (
            <div className="max-h-[480px] divide-y divide-amber-100 overflow-y-auto pr-1 dark:divide-[#F4B41A]/15">
              {filteredApplications.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 py-3.5 transition-colors sm:flex-row sm:items-start ${
                    selectedId === item.id
                      ? 'rounded-xl bg-[#F8FAFC] px-3 dark:bg-[#081636]'
                      : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-tamil text-sm font-bold text-[#0B1E47] dark:text-white">
                        {item.name}
                      </p>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${MEMBERSHIP_STATUS_STYLES[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-0.5 font-tamil text-xs text-slate-600 dark:text-slate-300">
                      {item.mobileNumber} · {t('Family:', 'குடும்பம்:')} {item.familyMembers} ·{' '}
                      {t('Age:', 'வயது:')} {item.age} ({item.gender})
                    </p>
                    <p className="mt-1 truncate font-tamil text-xs text-slate-500 dark:text-slate-400">
                      {item.address} · {formatTimestamp(item.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 self-end sm:self-start">
                    {item.status === 'new' && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleQuickMembershipStatus(item.id, 'reviewed')}
                        className="inline-flex h-8 items-center rounded-lg border border-blue-200 bg-blue-50 px-2.5 font-tamil text-[11px] font-semibold text-blue-800 transition-colors hover:bg-blue-100 disabled:opacity-60 dark:border-blue-400/35 dark:bg-blue-950/40 dark:text-blue-200"
                      >
                        {t('Review', 'பரிசீலி')}
                      </button>
                    )}
                    {item.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleQuickMembershipStatus(item.id, 'approved')}
                        className="inline-flex h-8 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 font-tamil text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-500/35 dark:bg-emerald-950/40 dark:text-emerald-200"
                      >
                        {t('Approve', 'ஒப்புதல்')}
                      </button>
                    )}
                    {item.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleQuickMembershipStatus(item.id, 'rejected')}
                        className="inline-flex h-8 items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 font-tamil text-[11px] font-semibold text-rose-800 transition-colors hover:bg-rose-100 disabled:opacity-60 dark:border-rose-500/35 dark:bg-rose-950/40 dark:text-rose-200"
                      >
                        {t('Reject', 'நிராகரி')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openDetails(item)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#E5B52E] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Details', 'விவரம்')}</span>
                    </button>

                    {confirmDeleteId === item.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDelete(item.id)}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {deletingId === item.id ? '...' : t('Confirm', 'உறுதி')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 dark:border-slate-600 dark:text-slate-300"
                        >
                          {t('Cancel', 'ரத்து')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete application from ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedApplication && (
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC]/80 p-5 xl:col-span-6 dark:border-[#F4B41A]/30 dark:bg-[#081636]">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-[#F4B41A]/20">
              <div>
                <p className="font-tamil text-xs font-semibold text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {t('Full Membership Application', 'முழு அங்கத்துவ விண்ணப்பம்')}
                </p>
                <h3 className="mt-0.5 font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                  {selectedApplication.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close details"
                className="rounded-lg p-1 text-slate-500 hover:text-[#0B1E47] dark:text-slate-300 dark:hover:text-[#F4B41A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 font-tamil text-xs text-slate-700 dark:text-slate-200">
              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">{t('Mobile:', 'கைபேசி:')}</span>{' '}
                  <span className="font-mono font-semibold">{selectedApplication.mobileNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">{t('WhatsApp:', 'வாட்ஸ்அப்:')}</span>{' '}
                  <span className="font-mono font-semibold">{selectedApplication.whatsappNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">{t('Family Size:', 'குடும்ப எண்ணிக்கை:')}</span>{' '}
                  <span className="font-semibold">{selectedApplication.familyMembers}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">{t('Age / Gender:', 'வயது / பாலினம்:')}</span>{' '}
                  <span className="font-semibold">
                    {selectedApplication.age} · {selectedApplication.gender}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">{t('Marital Status:', 'திருமண நிலை:')}</span>{' '}
                  <span className="font-semibold">{selectedApplication.maritalStatus}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">{t('Submitted:', 'தேதி:')}</span>{' '}
                  <span className="font-semibold">{formatTimestamp(selectedApplication.createdAt)}</span>
                </div>
                <div className="col-span-2 border-t border-slate-100 pt-2 dark:border-[#F4B41A]/15">
                  <span className="text-slate-500 dark:text-slate-400">{t('Address:', 'முகவரி:')}</span>{' '}
                  <span className="font-medium">{selectedApplication.address}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]">
                <p>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t('Accepted Christ:', 'இயேசுவை ஏற்றுக்கொண்டாரா:')}
                  </span>{' '}
                  <strong>{selectedApplication.acceptedChrist}</strong>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t('Home Visit:', 'இல்ல சந்திப்பு:')}
                  </span>{' '}
                  <strong>{selectedApplication.homeVisit}</strong>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t('Postal Greetings:', 'தபால் வாழ்த்து:')}
                  </span>{' '}
                  <strong>{selectedApplication.seasonalGreetings}</strong>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t('Baptism:', 'ஞானஸ்நானம்:')}
                  </span>{' '}
                  <strong>{selectedApplication.baptism}</strong>
                </p>
              </div>

              <div>
                <label
                  htmlFor="admin-membership-status"
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  {t('Application Status', 'விண்ணப்ப நிலை')}
                </label>
                <select
                  id="admin-membership-status"
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as MembershipApplicationStatus)
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B1E47] focus:border-[#D99B0E] focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
                >
                  {MEMBERSHIP_APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-membership-notes"
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  {t('Admin Review Notes', 'நிர்வாகக் குறிப்புகள்')}
                </label>
                <textarea
                  id="admin-membership-notes"
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder={t('Add pastoral review notes...', 'குறிப்புகளைச் சேர்க்கவும்...')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1E47] focus:border-[#D99B0E] focus:outline-none dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
                />
              </div>

              {actionSuccess && (
                <p
                  role="status"
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{actionSuccess}</span>
                </p>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveDetails()}
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-full bg-[#F4B41A] px-5 py-2 text-xs font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C] disabled:opacity-60"
              >
                {saving
                  ? t('Saving Update...', 'சேமிக்கிறது...')
                  : t('Save Application Status & Notes', 'நிலை & குறிப்பைச் சேமி')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
