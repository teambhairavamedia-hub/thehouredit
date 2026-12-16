/**
 * Pure display helpers shared across admin dashboard views and account pages so
 * payment statuses, reservation statuses, and guest summaries stay consistent
 * and directly unit-testable.
 */

export function formatPaymentStatus(paymentStatus, amountPaid = 0) {
  const status = String(paymentStatus || 'free').trim().toLowerCase();
  const amount = Number(amountPaid) || 0;

  switch (status) {
    case 'paid':
      return {
        status: 'paid',
        label: 'Paid',
        detail: `Paid ₹${amount}`,
        tone: 'paid',
      };
    case 'pending':
      return {
        status: 'pending',
        label: 'Pending Payment',
        detail: 'Pending Payment',
        tone: 'pending',
      };
    case 'failed':
      return {
        status: 'failed',
        label: 'Payment Failed',
        detail: 'Payment Failed',
        tone: 'failed',
      };
    case 'refunded':
      return {
        status: 'refunded',
        label: 'Refunded',
        detail: 'Refunded',
        tone: 'refunded',
      };
    case 'free':
    case '':
      return {
        status: 'free',
        label: 'Free RSVP',
        detail: 'Free RSVP',
        tone: 'free',
      };
    default:
      return {
        status,
        label: status.charAt(0).toUpperCase() + status.slice(1),
        detail: status.charAt(0).toUpperCase() + status.slice(1),
        tone: 'muted',
      };
  }
}

export function getReservationStatusMeta(status) {
  const normalized = String(status || 'confirmed').trim().toLowerCase();

  switch (normalized) {
    case 'confirmed':
      return { status: 'confirmed', label: 'Confirmed', tone: 'confirmed' };
    case 'attended':
      return { status: 'attended', label: 'Attended', tone: 'confirmed' };
    case 'reserved':
      return { status: 'reserved', label: 'Reserved', tone: 'pending' };
    case 'cancelled':
      return { status: 'cancelled', label: 'Cancelled', tone: 'cancelled' };
    default:
      return {
        status: normalized,
        label: normalized.charAt(0).toUpperCase() + normalized.slice(1),
        tone: 'muted',
      };
  }
}

export function formatSpaceGuests(guests) {
  const text = String(guests || '').trim();
  if (!text) return 'Guests TBD';
  if (/(people|guest|just me)/i.test(text)) return text;
  return `${text} guests`;
}
