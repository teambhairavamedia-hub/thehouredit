import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { formatEventLongDateIST } from './dates.js';
import { whatsappLink } from './whatsapp.js';

const WHATSAPP_URL = whatsappLink();

/**
 * Amazon SES email helper for The Hour Edit.
 *
 * Sends transactional emails (booking confirmations, RSVP receipts, etc.).
 * Gracefully no-ops when credentials are not configured yet — the rest of the
 * app keeps working and a console warning is the only trace.
 *
 * Required env vars (add to .env.local, never prefix with NEXT_PUBLIC_):
 *   AWS_SES_REGION          – e.g. ap-south-1
 *   AWS_SES_ACCESS_KEY_ID   – IAM user with ses:SendEmail permission
 *   AWS_SES_SECRET_ACCESS_KEY
 *   AWS_SES_FROM_EMAIL      – verified sender, e.g. hello@thehouredit.com
 */

const region = process.env.AWS_SES_REGION;
const accessKeyId = process.env.AWS_SES_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SES_SECRET_ACCESS_KEY;
const fromEmail = process.env.AWS_SES_FROM_EMAIL;

const isConfigured = region && accessKeyId && secretAccessKey && fromEmail;

let client = null;

function getClient() {
  if (!isConfigured) return null;
  if (!client) {
    client = new SESClient({
      region,
      credentials: { accessKeyId, secretAccessKey },
    });
  }
  return client;
}

/**
 * Escapes HTML special characters so user-supplied values (names, purposes,
 * event titles, references) can never inject arbitrary HTML or links into
 * transactional emails.
 */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

function sanitizeSubject(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Send a transactional email via SES.
 *
 * @param {Object} opts
 * @param {string} opts.to       – recipient email
 * @param {string} opts.subject  – email subject line
 * @param {string} opts.html     – HTML body
 * @param {string} [opts.text]   – plain-text fallback (auto-stripped from html if omitted)
 * @returns {Promise<boolean>}   – true if sent, false if skipped or failed
 */
export async function sendEmail({ to, subject, html, text }) {
  const ses = getClient();
  if (!ses) {
    // ponytail: no-op until SES credentials are added
    console.warn('[email] SES is not configured — skipping email to', to);
    return false;
  }

  const params = {
    Source: fromEmail,
    Destination: { ToAddresses: [to] },
    Message: {
      Subject: { Data: sanitizeSubject(subject), Charset: 'UTF-8' },
      Body: {
        Html: { Data: html, Charset: 'UTF-8' },
        Text: { Data: text || html.replace(/<[^>]*>/g, ''), Charset: 'UTF-8' },
      },
    },
  };

  try {
    await ses.send(new SendEmailCommand(params));
    return true;
  } catch (err) {
    console.error('[email] SES send failed:', err.message);
    return false;
  }
}

/* --------------------------------------------------------------------------
   Email templates
   -------------------------------------------------------------------------- */

function buildEventDetailRows({ startsAt, timeLabel }) {
  const rows = [];
  const formattedDate = startsAt ? formatEventLongDateIST(startsAt, '') : '';
  if (formattedDate) {
    rows.push(`
        <tr style="border-bottom: 1px solid #e0ddd8;">
          <td style="padding: 10px 0; color: #6b6b6b;">Date</td>
          <td style="padding: 10px 0; text-align: right; font-weight: 500;">${escapeHtml(formattedDate)}</td>
        </tr>`);
  }
  if (timeLabel) {
    rows.push(`
        <tr style="border-bottom: 1px solid #e0ddd8;">
          <td style="padding: 10px 0; color: #6b6b6b;">Time</td>
          <td style="padding: 10px 0; text-align: right; font-weight: 500;">${escapeHtml(timeLabel)}</td>
        </tr>`);
  }
  rows.push(`
        <tr style="border-bottom: 1px solid #e0ddd8;">
          <td style="padding: 10px 0; color: #6b6b6b;">Venue</td>
          <td style="padding: 10px 0; text-align: right; font-weight: 500;">The Hour Edit, Erandwane, Pune</td>
        </tr>`);
  return rows.join('');
}

/**
 * Confirmation email after a paid booking (Razorpay payment verified).
 */
export function buildPaymentConfirmationEmail({
  name,
  eventTitle,
  startsAt,
  timeLabel,
  seats,
  amountPaid,
  paymentId,
  orderId,
}) {
  const safeTitleText = sanitizeSubject(eventTitle) || 'The Hour Edit';
  const subject = `Booking Confirmed — ${safeTitleText}`;
  const safeName = escapeHtml(name || 'there');
  const safeTitle = escapeHtml(eventTitle || 'your experience');
  const safeSeats = escapeHtml(seats || 1);
  const safeAmount = escapeHtml(amountPaid || 0);
  const safePaymentId = escapeHtml(paymentId || '—');
  const safeOrderId = escapeHtml(orderId || '—');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; color: #2c2c2c;">
      <div style="border-bottom: 2px solid #2c2c2c; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="font-size: 20px; font-weight: 400; margin: 0;">The Hour Edit</h1>
      </div>

      <p style="font-size: 15px; line-height: 1.6;">Hi ${safeName},</p>

      <p style="font-size: 15px; line-height: 1.6;">
        Your booking for <strong>${safeTitle}</strong> has been confirmed.
      </p>

      <table style="width: 100%; border-collapse: collapse; margin: 24px 0; font-size: 14px;">
        ${buildEventDetailRows({ startsAt, timeLabel })}
        <tr style="border-bottom: 1px solid #e0ddd8;">
          <td style="padding: 10px 0; color: #6b6b6b;">Seats</td>
          <td style="padding: 10px 0; text-align: right; font-weight: 500;">${safeSeats}</td>
        </tr>
        <tr style="border-bottom: 1px solid #e0ddd8;">
          <td style="padding: 10px 0; color: #6b6b6b;">Amount Paid</td>
          <td style="padding: 10px 0; text-align: right; font-weight: 500;">₹${safeAmount}</td>
        </tr>
        <tr style="border-bottom: 1px solid #e0ddd8;">
          <td style="padding: 10px 0; color: #6b6b6b;">Payment ID</td>
          <td style="padding: 10px 0; text-align: right; font-family: monospace; font-size: 12px;">${safePaymentId}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #6b6b6b;">Order ID</td>
          <td style="padding: 10px 0; text-align: right; font-family: monospace; font-size: 12px;">${safeOrderId}</td>
        </tr>
      </table>

      <p style="font-size: 14px; line-height: 1.6; color: #6b6b6b;">
        If you need to cancel or reschedule, please reach out on
        <a href="${WHATSAPP_URL}" style="color: #9F2336;">WhatsApp</a> or email
        <a href="mailto:thehouredit.office@gmail.com" style="color: #9F2336;">thehouredit.office@gmail.com</a>.
      </p>

      <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #e0ddd8; font-size: 12px; color: #999;">
        The Hour Edit · No. 601 &amp; 602, 6th floor, The Business Centre, Erandwane, Pune 411004
      </div>
    </div>
  `;

  return { subject, html };
}

/**
 * Confirmation email for a free RSVP (no payment).
 */
export function buildRsvpConfirmationEmail({ name, eventTitle, startsAt, timeLabel, seats }) {
  const safeTitleText = sanitizeSubject(eventTitle) || 'The Hour Edit';
  const subject = `You're In — ${safeTitleText}`;
  const safeName = escapeHtml(name || 'there');
  const safeTitle = escapeHtml(eventTitle || 'this experience');
  const seatCount = Number(seats) || 1;
  const safeSeats = escapeHtml(seatCount);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; color: #2c2c2c;">
      <div style="border-bottom: 2px solid #2c2c2c; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="font-size: 20px; font-weight: 400; margin: 0;">The Hour Edit</h1>
      </div>

      <p style="font-size: 15px; line-height: 1.6;">Hi ${safeName},</p>

      <p style="font-size: 15px; line-height: 1.6;">
        Your spot for <strong>${safeTitle}</strong> is confirmed — ${safeSeats} seat${seatCount > 1 ? 's' : ''} reserved.
      </p>

      <table style="width: 100%; border-collapse: collapse; margin: 24px 0; font-size: 14px;">
        ${buildEventDetailRows({ startsAt, timeLabel })}
        <tr>
          <td style="padding: 10px 0; color: #6b6b6b;">Seats Reserved</td>
          <td style="padding: 10px 0; text-align: right; font-weight: 500;">${safeSeats}</td>
        </tr>
      </table>

      <p style="font-size: 14px; line-height: 1.6; color: #6b6b6b;">
        If you can no longer attend, please cancel so your seat can be released to someone else.
        Reach out on <a href="${WHATSAPP_URL}" style="color: #9F2336;">WhatsApp</a> or email
        <a href="mailto:thehouredit.office@gmail.com" style="color: #9F2336;">thehouredit.office@gmail.com</a>.
      </p>

      <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #e0ddd8; font-size: 12px; color: #999;">
        The Hour Edit · No. 601 &amp; 602, 6th floor, The Business Centre, Erandwane, Pune 411004
      </div>
    </div>
  `;

  return { subject, html };
}

/**
 * Confirmation email for a space booking inquiry.
 */
export function buildBookingInquiryEmail({ name, purpose }) {
  const subject = `Inquiry Received — The Hour Edit`;
  const safeName = escapeHtml(name || 'there');
  const safePurpose = escapeHtml(purpose || 'your event');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; color: #2c2c2c;">
      <div style="border-bottom: 2px solid #2c2c2c; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="font-size: 20px; font-weight: 400; margin: 0;">The Hour Edit</h1>
      </div>

      <p style="font-size: 15px; line-height: 1.6;">Hi ${safeName},</p>

      <p style="font-size: 15px; line-height: 1.6;">
        We've received your space inquiry for <strong>${safePurpose}</strong>.
        Our team will review the details and get back to you shortly.
      </p>

      <p style="font-size: 14px; line-height: 1.6; color: #6b6b6b;">
        Questions in the meantime? Reach out on
        <a href="${WHATSAPP_URL}" style="color: #9F2336;">WhatsApp</a> or email
        <a href="mailto:thehouredit.office@gmail.com" style="color: #9F2336;">thehouredit.office@gmail.com</a>.
      </p>

      <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #e0ddd8; font-size: 12px; color: #999;">
        The Hour Edit · No. 601 &amp; 602, 6th floor, The Business Centre, Erandwane, Pune 411004
      </div>
    </div>
  `;

  return { subject, html };
}
