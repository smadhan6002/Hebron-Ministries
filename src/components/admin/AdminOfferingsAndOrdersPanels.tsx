import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  exportMagazineOrdersToExcel,
  exportOfferingsToExcel,
} from '../../lib/excelExport';
import {
  deleteMagazineOrder,
  deleteOfferingSubmission,
  fetchAllMagazineOrders,
  fetchAllOfferingSubmissions,
  updateMagazineOrder,
  updateOfferingSubmission,
  type MagazineOrderRecord,
  type MagazineOrderStatus,
  type OfferingStatus,
  type OfferingSubmissionRecord,
} from '../../services/ordersAndOfferingsService';

const OFFERING_STATUSES: OfferingStatus[] = ['new', 'verified', 'completed', 'cancelled'];
const ORDER_STATUSES: MagazineOrderStatus[] = ['New', 'Contacted', 'Completed', 'Cancelled'];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export function OfferingsAdminPanel() {
  const { t } = useLanguage();
  const [rows, setRows] = useState<OfferingSubmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OfferingStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<OfferingSubmissionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAllOfferingSubmissions();
      setRows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load offerings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return `${r.donorName} ${r.mobileNumber} ${r.transactionReference || ''} ${r.paymentMethod}`
        .toLowerCase()
        .includes(q);
    });
  }, [rows, query, statusFilter]);

  const handleExport = () => {
    setError('');
    const result = exportOfferingsToExcel(rows);
    setSuccess(
      t(
        `Exported ${result.rowCount} offering records to ${result.filename}.`,
        `${result.rowCount} காணிக்கை பதிவுகள் ஏற்றுமதி செய்யப்பட்டன.`
      )
    );
  };

  const handleStatusChange = async (id: string, status: OfferingStatus) => {
    setError('');
    try {
      const updated = await updateOfferingSubmission(id, { status });
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setError('');
    try {
      await deleteOfferingSubmission(deleteTarget.id);
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
      setSuccess(t('Offering record deleted.', 'காணிக்கை பதிவு நீக்கப்பட்டது.'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete offering.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
        <div>
          <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            {t('Submissions Inbox', 'சமர்ப்பிப்புகள்')}
          </p>
          <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
            {t('Offerings', 'காணிக்கைகள்')} ({rows.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 font-tamil text-xs font-bold text-white transition-colors hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Offerings – Excel</span>
          </button>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] hover:border-[#F4B41A] disabled:opacity-60 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t('Refresh', 'புதுப்பி')}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search donor, mobile, UTR...', 'தேடு...')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs outline-none focus:border-[#1D4E89] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OfferingStatus)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
        >
          <option value="all">ALL STATUSES</option>
          {OFFERING_STATUSES.map((s) => (
            <option key={s} value={s}>{s.toUpperCase()}</option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </p>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">{t('Loading offerings...', 'ஏற்றுகிறது...')}</p>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center text-sm text-slate-500 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47] dark:text-slate-300">
          {t('No offering submissions found.', 'காணிக்கை பதிவுகள் இல்லை.')}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-[#F4B41A]/20 dark:text-slate-300">
                <th className="py-2.5 pr-3">ID</th>
                <th className="py-2.5 pr-3">Donor</th>
                <th className="py-2.5 pr-3">Mobile</th>
                <th className="py-2.5 pr-3">Amount</th>
                <th className="py-2.5 pr-3">Method / Ref</th>
                <th className="py-2.5 pr-3">Submitted</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#F4B41A]/15">
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-3 font-mono text-[11px] text-slate-500">{r.id.slice(0, 8)}</td>
                  <td className="py-3 pr-3 font-semibold text-[#0B1E47] dark:text-white">{r.donorName}</td>
                  <td className="py-3 pr-3 tabular-nums">{r.mobileNumber}</td>
                  <td className="py-3 pr-3 font-semibold">{r.amount !== null && r.amount !== undefined ? `₹${r.amount}` : '—'}</td>
                  <td className="py-3 pr-3">
                    <div>{r.paymentMethod}</div>
                    {r.transactionReference && <div className="font-mono text-[10px] text-slate-500">{r.transactionReference}</div>}
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-500">{formatDate(r.createdAt)}</td>
                  <td className="py-3 pr-3">
                    <select
                      value={r.status}
                      onChange={(e) => void handleStatusChange(r.id, e.target.value as OfferingStatus)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold uppercase dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
                    >
                      {OFFERING_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(r)}
                      aria-label={`Delete offering ${r.donorName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
            <h3 className="font-display text-lg font-bold text-[#0B1E47] dark:text-white">Delete Offering Record?</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Delete offering record from <strong>{deleteTarget.donorName}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold">Cancel</button>
              <button type="button" disabled={deleting} onClick={() => void handleConfirmDelete()} className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60">
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MagazineOrdersAdminPanel() {
  const { t } = useLanguage();
  const [rows, setRows] = useState<MagazineOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MagazineOrderStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<MagazineOrderRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAllMagazineOrders();
      setRows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load magazine orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return `${r.customerName} ${r.mobileNumber}`.toLowerCase().includes(q);
    });
  }, [rows, query, statusFilter]);

  const handleExport = () => {
    setError('');
    const result = exportMagazineOrdersToExcel(rows);
    setSuccess(
      t(
        `Exported ${result.rowCount} magazine orders to ${result.filename}.`,
        `${result.rowCount} இதழ் ஆர்டர்கள் ஏற்றுமதி செய்யப்பட்டன.`
      )
    );
  };

  const handleStatusChange = async (id: string, status: MagazineOrderStatus) => {
    setError('');
    try {
      const updated = await updateMagazineOrder(id, { status });
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setError('');
    try {
      await deleteMagazineOrder(deleteTarget.id);
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
      setSuccess(t('Magazine order deleted.', 'இதழ் ஆர்டர் நீக்கப்பட்டது.'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete order.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
        <div>
          <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            {t('Aayuthathari Orders', 'ஆயுததாரி ஆர்டர்கள்')}
          </p>
          <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
            {t('Magazine Orders', 'இதழ் ஆர்டர்கள்')} ({rows.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 font-tamil text-xs font-bold text-white transition-colors hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Magazine Orders – Excel</span>
          </button>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] hover:border-[#F4B41A] disabled:opacity-60 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t('Refresh', 'புதுப்பி')}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search name or mobile...', 'பெயர் அல்லது கைபேசி தேடு...')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs outline-none focus:border-[#1D4E89] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | MagazineOrderStatus)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
        >
          <option value="all">ALL STATUSES</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s.toUpperCase()}</option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </p>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">{t('Loading orders...', 'ஏற்றுகிறது...')}</p>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center text-sm text-slate-500 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47] dark:text-slate-300">
          {t('No magazine orders found.', 'இதழ் ஆர்டர்கள் இல்லை.')}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-[#F4B41A]/20 dark:text-slate-300">
                <th className="py-2.5 pr-3">Order ID</th>
                <th className="py-2.5 pr-3">Customer Name</th>
                <th className="py-2.5 pr-3">Mobile</th>
                <th className="py-2.5 pr-3">Copies</th>
                <th className="py-2.5 pr-3">Submitted On</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#F4B41A]/15">
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-3 font-mono text-[11px] text-slate-500">{r.id.slice(0, 8)}</td>
                  <td className="py-3 pr-3 font-semibold text-[#0B1E47] dark:text-white">{r.customerName}</td>
                  <td className="py-3 pr-3 tabular-nums">{r.mobileNumber}</td>
                  <td className="py-3 pr-3 font-bold text-[#1D4E89] dark:text-[#F4B41A]">{r.copies}</td>
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-500">{formatDate(r.createdAt)}</td>
                  <td className="py-3 pr-3">
                    <select
                      value={r.status}
                      onChange={(e) => void handleStatusChange(r.id, e.target.value as MagazineOrderStatus)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold uppercase dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(r)}
                      aria-label={`Delete order ${r.customerName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
            <h3 className="font-display text-lg font-bold text-[#0B1E47] dark:text-white">Delete Magazine Order?</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Delete order by <strong>{deleteTarget.customerName}</strong> ({deleteTarget.copies} copies)?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold">Cancel</button>
              <button type="button" disabled={deleting} onClick={() => void handleConfirmDelete()} className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60">
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
