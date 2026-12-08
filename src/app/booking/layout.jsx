import '@/styles/booking.css';
import WhatsAppFloat from '@/components/WhatsAppFloat';

export const metadata = {
  title: 'Plan Your Experience - The Hour Edit | Pune',
  description:
    'Plan your experience at The Hour Edit, Pune. Five short steps, about a minute, no payment required.',
};

/**
 * The booking flow's own shell.
 *
 * `.booking-page` sits on a wrapper rather than on <body> — it only supplies a
 * background and min-height (both already on <body> via main.css) plus two
 * descendant rules for the nav, and .header-nav is position: fixed, so nesting
 * changes nothing about how it renders.
 */
export default function BookingLayout({ children }) {
  return (
    <div className="booking-page">
      {children}
      <WhatsAppFloat />
    </div>
  );
}
