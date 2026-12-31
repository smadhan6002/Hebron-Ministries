import * as XLSX from 'xlsx';
import type {
  MembershipApplicationRecord,
  PrayerRequestRecord,
} from '../services/formsService';
import type {
  MagazineOrderRecord,
  OfferingSubmissionRecord,
} from '../services/ordersAndOfferingsService';

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatExcelDate(iso?: string | null): string {
  if (!iso) return '';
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

function downloadWorkbook(
  rows: Record<string, string | number | boolean | null | undefined>[],
  sheetName: string,
  filePrefix: string
): { filename: string; rowCount: number } {
  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Auto-size columns reasonably (cap width at 60 chars, keeping full cell content intact)
  if (rows.length > 0) {
    const keys = Object.keys(rows[0]);
    worksheet['!cols'] = keys.map((key) => {
      let maxLen = key.length;
      for (const row of rows) {
        const val = row[key];
        if (val !== undefined && val !== null) {
          const strLen = String(val).length;
          if (strLen > maxLen) maxLen = strLen;
        }
      }
      return { wch: Math.min(Math.max(maxLen + 2, 12), 60) };
    });
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));

  const filename = `${filePrefix}_${todayIsoDate()}.xlsx`;
  XLSX.writeFile(workbook, filename);
  return { filename, rowCount: rows.length };
}

export function exportPrayerRequestsToExcel(records: PrayerRequestRecord[]) {
  const rows = records.map((r) => ({
    'Submission ID': r.id,
    'Name': r.name,
    'Mobile Number': r.contactNumber,
    'Prayer Request Message': r.prayerRequest,
    'Wants Contact': r.wantContact ? 'Yes' : 'No',
    'Language': r.language,
    'Status': r.status,
    'Admin Notes': r.adminNotes ?? '',
    'Submitted On': formatExcelDate(r.createdAt),
    'Raw Timestamp': r.createdAt,
  }));
  return downloadWorkbook(rows, 'Prayer Requests', 'Prayer_Requests');
}

export function exportMembershipsToExcel(records: MembershipApplicationRecord[]) {
  const rows = records.map((r) => ({
    'Submission ID': r.id,
    'Applicant Name': r.name,
    'Family Members': r.familyMembers,
    'Age': r.age,
    'Gender': r.gender,
    'Mobile Number': r.mobileNumber,
    'WhatsApp Number': r.whatsappNumber,
    'Address': r.address,
    'Marital Status': r.maritalStatus,
    'Accepted Christ': r.acceptedChrist,
    'Home Visit': r.homeVisit,
    'Seasonal Greetings': r.seasonalGreetings,
    'Baptism': r.baptism,
    'Status': r.status,
    'Admin Notes': r.adminNotes ?? '',
    'Submitted On': formatExcelDate(r.createdAt),
    'Raw Timestamp': r.createdAt,
  }));
  return downloadWorkbook(rows, 'Memberships', 'Memberships');
}

export function exportOfferingsToExcel(records: OfferingSubmissionRecord[]) {
  const rows = records.map((r) => ({
    'Submission ID': r.id,
    'Donor Name': r.donorName,
    'Mobile Number': r.mobileNumber,
    'Amount': r.amount ?? '',
    'Payment Method': r.paymentMethod,
    'Transaction Reference': r.transactionReference ?? '',
    'Purpose': r.purpose ?? '',
    'Notes': r.notes ?? '',
    'Status': r.status,
    'Admin Notes': r.adminNotes ?? '',
    'Submitted On': formatExcelDate(r.createdAt),
    'Raw Timestamp': r.createdAt,
  }));
  return downloadWorkbook(rows, 'Offerings', 'Offerings');
}

export function exportMagazineOrdersToExcel(records: MagazineOrderRecord[]) {
  const rows = records.map((r) => ({
    'Order ID': r.id,
    'Customer Name': r.customerName,
    'Mobile Number': r.mobileNumber,
    'Number of Copies': r.copies,
    'Order Status': r.status,
    'Submitted On': formatExcelDate(r.createdAt),
    'Raw Timestamp': r.createdAt,
  }));
  return downloadWorkbook(rows, 'Magazine Orders', 'Magazine_Orders');
}
