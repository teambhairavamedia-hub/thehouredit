/**
 * Receipt details for a paid experience reservation.
 *
 * The number itself is allocated in Postgres (see 0009_invoices.sql) — nothing
 * here invents one, because a receipt number that changes between two views is
 * worse than no receipt at all.
 */

/* Registration status is a legal claim, so it is read rather than assumed: with
   no GSTIN set the document is titled "Payment Receipt" and says nothing about
   GST either way. Set BUSINESS_GSTIN once the registration exists and it
   becomes a tax invoice carrying the number. */
export const BUSINESS = {
  name: process.env.BUSINESS_LEGAL_NAME || 'The Hour Edit',
  addressLines: (
    process.env.BUSINESS_ADDRESS ||
    'No. 601 & 602, 6th floor, The Business Centre|Sanjeevani Hospital Lane, Erandwane, Pune 411004'
  ).split('|'),
  email: process.env.BUSINESS_EMAIL || 'thehouredit.office@gmail.com',
  phone: process.env.BUSINESS_PHONE || '+91 90963 02609',
  gstin: process.env.BUSINESS_GSTIN || null,
};

export function documentTitle() {
  return BUSINESS.gstin ? 'Tax Invoice' : 'Payment Receipt';
}

/* Indian grouping — ₹1,20,000 rather than ₹120,000 — and no decimals on whole
   rupees, which is how every amount on this site is quoted. */
export function formatRupees(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDocumentDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return typeof value === 'string' && UUID.test(value);
}
