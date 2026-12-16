import { notFound } from 'next/navigation';

import { requireUser, isAdmin } from '@/lib/auth';
import { getVerifiedUserEmails } from '@/lib/auth-helpers';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import {
  BUSINESS,
  documentTitle,
  formatDocumentDate,
  formatRupees,
  isUuid,
} from '@/lib/invoice';
import SiteHeader from '@/components/SiteHeader';
import InvoiceActions from '@/components/InvoiceActions';

export const metadata = {
  title: 'Payment Receipt - The Hour Edit',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

function InvoiceNotice({ label, heading, body }) {
  return (
    <main className="page-main" id="invoice-page">
      <section className="page-section" data-animate>
        <div className="container">
          <div className="invoice-sheet invoice-sheet--notice">
            <span className="editorial-label">{label}</span>
            <h1 className="editorial-heading mt-xs" style={{ fontSize: 'var(--text-2xl)' }}>
              {heading}
            </h1>
            <p className="text-secondary mt-sm text-sm">{body}</p>
            <div className="mt-lg">
              <a href="/account" className="btn btn-secondary">&larr; Back to Account</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default async function InvoicePage({ params }) {
  const { id } = await params;

  /* A malformed id would otherwise reach Postgres as an invalid uuid and come
     back as a database error rather than a 404. */
  if (!isUuid(id)) notFound();

  const user = await requireUser(`/account/invoice/${id}`);
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return (
      <>
        <SiteHeader />
        <InvoiceNotice
          label="Receipt unavailable"
          heading="We can't reach your booking records."
          body="The booking database is not reachable right now, so this receipt cannot be produced. Please try again shortly, or write to us and we will send it over."
        />
      </>
    );
  }

  const { data: reservation } = await supabase
    .from('event_reservations')
    .select('*, events(title, category_label, starts_at, time_label, slug)')
    .eq('id', id)
    .maybeSingle();

  if (!reservation) notFound();

  /* Ownership, then the admin override — a receipt carries a name, an email and
     an amount, so "not yours" is answered with a 404 rather than a 403: whether
     this reservation exists at all is not the visitor's business. Only verified
     email addresses are matched so attaching an unverified email cannot read
     another guest's receipt. */
  const emails = getVerifiedUserEmails(user);

  const owns =
    (reservation.user_id && reservation.user_id === user.id) ||
    (reservation.email && emails.includes(String(reservation.email).toLowerCase()));

  if (!owns && !(await isAdmin())) notFound();

  if (reservation.payment_status !== 'paid') {
    const status = String(reservation.payment_status || 'free').toLowerCase();
    const noticeByStatus = {
      pending: {
        heading: 'Payment is still pending.',
        body: 'A payment receipt is issued once payment is completed and recorded. Check back after your payment is confirmed.',
      },
      failed: {
        heading: 'Payment was not completed.',
        body: 'No completed payment is attached to this reservation, so no receipt can be issued.',
      },
      refunded: {
        heading: 'This payment was refunded.',
        body: 'This booking has been refunded and cancelled. Write to us if you need a refund confirmation note.',
      },
    };
    const notice = noticeByStatus[status] || {
      heading: 'This was a free RSVP.',
      body: "No payment was collected for this reservation, so there is nothing to receipt. Your spot is confirmed either way — you'll find it under My Bookings.",
    };

    return (
      <>
        <SiteHeader />
        <InvoiceNotice
          label="No receipt for this booking"
          heading={notice.heading}
          body={notice.body}
        />
      </>
    );
  }

  /* Allocates the number on first view and returns that same number on every
     view after it. If the migration defining the function has not been applied
     the call fails — and the visitor is told so, rather than handed a receipt
     carrying a number this page invented. */
  const { data: issued, error: issueError } = await supabase.rpc('assign_invoice_number', {
    p_reservation_id: id,
  });

  if (issueError || !issued?.ok) {
    console.error(
      '[account/invoice] could not allocate a receipt number:',
      issueError?.message || issued?.error || 'unknown',
    );
    return (
      <>
        <SiteHeader />
        <InvoiceNotice
          label="Receipt unavailable"
          heading="This receipt can't be issued yet."
          body="Your payment is recorded and your booking is confirmed — it is only the receipt document that is unavailable. Write to us at the address in the footer and we will send it across."
        />
      </>
    );
  }

  const event = reservation.events || {};
  const seats = reservation.seats || 1;
  const total = Number(reservation.amount_paid) || 0;
  const perSeat = seats > 0 ? total / seats : total;
  const title = documentTitle();

  return (
    <>
      <SiteHeader />

      <main className="page-main" id="invoice-page">
        <section className="page-section" data-animate>
          <div className="container">
            <InvoiceActions />

            <article className="invoice-sheet">
              <header className="invoice-sheet__head">
                <div>
                  <span className="editorial-label">{BUSINESS.name}</span>
                  <h1 className="editorial-heading invoice-sheet__title">{title}</h1>
                  {BUSINESS.gstin ? (
                    <p className="text-xs text-muted mt-2xs">GSTIN {BUSINESS.gstin}</p>
                  ) : null}
                </div>

                <div className="invoice-sheet__meta">
                  <span className="editorial-label">Receipt number</span>
                  <p className="invoice-sheet__number">{issued.invoice_number}</p>
                  <span className="editorial-label">Issued</span>
                  <p className="text-sm">{formatDocumentDate(issued.issued_at)}</p>
                </div>
              </header>

              <div className="invoice-sheet__parties">
                <div>
                  <span className="editorial-label">From</span>
                  <p className="invoice-sheet__party-name">{BUSINESS.name}</p>
                  {BUSINESS.addressLines.map((line) => (
                    <p className="text-sm text-secondary" key={line}>{line}</p>
                  ))}
                  <p className="text-sm text-secondary mt-2xs">{BUSINESS.email}</p>
                  <p className="text-sm text-secondary">{BUSINESS.phone}</p>
                </div>

                <div>
                  <span className="editorial-label">Billed to</span>
                  <p className="invoice-sheet__party-name">{reservation.name}</p>
                  <p className="text-sm text-secondary">{reservation.email}</p>
                  {reservation.phone ? (
                    <p className="text-sm text-secondary">{reservation.phone}</p>
                  ) : null}
                </div>
              </div>

              <table className="invoice-sheet__lines">
                <thead>
                  <tr>
                    <th scope="col"><span className="editorial-label">Description</span></th>
                    <th scope="col" className="invoice-sheet__amount">
                      <span className="editorial-label">Amount</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong className="invoice-sheet__line-title">
                        {event.title || 'Experience reservation'}
                      </strong>
                      <div className="text-sm text-secondary mt-2xs">
                        {formatDocumentDate(event.starts_at)}
                        {event.time_label ? ` · ${event.time_label}` : ''}
                        {event.category_label ? ` · ${event.category_label}` : ''}
                      </div>
                      <div className="text-xs text-muted mt-2xs">
                        {seats} {seats === 1 ? 'seat' : 'seats'}
                        {seats > 1 ? ` × ${formatRupees(perSeat)}` : ''}
                      </div>
                    </td>
                    <td className="invoice-sheet__amount">{formatRupees(total)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="invoice-sheet__totals">
                <div className="invoice-sheet__total-row">
                  <span className="text-sm text-secondary">Subtotal</span>
                  <span className="text-sm">{formatRupees(total)}</span>
                </div>
                <div className="invoice-sheet__total-row invoice-sheet__total-row--final">
                  <span>Total paid</span>
                  <span>{formatRupees(total)}</span>
                </div>
              </div>

              <footer className="invoice-sheet__foot">
                {reservation.payment_id ? (
                  <p className="text-xs text-muted">
                    Payment reference{' '}
                    <span className="invoice-sheet__mono">{reservation.payment_id}</span>
                    {' · paid online via Razorpay'}
                  </p>
                ) : null}
                {reservation.order_id ? (
                  <p className="text-xs text-muted">
                    Order <span className="invoice-sheet__mono">{reservation.order_id}</span>
                  </p>
                ) : null}
                <p className="text-xs text-muted">
                  This is a computer-generated document and needs no signature.
                </p>
              </footer>
            </article>
          </div>
        </section>
      </main>
    </>
  );
}
