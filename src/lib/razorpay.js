import Razorpay from 'razorpay';
import crypto from 'crypto';

const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

let instance = null;

/**
 * Returns a configured Razorpay server instance, or null if keys are not set.
 */
export function getRazorpayServerClient() {
  if (!keyId || !keySecret) {
    return null;
  }
  if (!instance) {
    instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }
  return instance;
}

/**
 * Checks if Razorpay keys are configured on the server.
 */
export function isRazorpayConfigured() {
  return Boolean(keyId && keySecret);
}

/**
 * Verifies Razorpay HMAC SHA256 payment signature.
 *
 * Signature = HMAC_SHA256(order_id + "|" + payment_id, secret)
 */
export function verifyPaymentSignature({ orderId, paymentId, signature, customSecret = null }) {
  const secret = customSecret || process.env.RAZORPAY_KEY_SECRET || keySecret;
  if (!secret) {
    console.error('[razorpay] RAZORPAY_KEY_SECRET is not configured.');
    return false;
  }
  if (!orderId || !paymentId || !signature) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const actualBuf = Buffer.from(String(signature), 'utf8');
    if (expectedBuf.length !== actualBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  } catch (err) {
    console.error('[razorpay] Signature verification error:', err);
    return false;
  }
}

/**
 * Verifies Razorpay Webhook signature using raw payload string.
 */
export function verifyWebhookSignature(rawBody, signature, customSecret = null) {
  const secret = customSecret || process.env.RAZORPAY_WEBHOOK_SECRET || webhookSecret;
  if (!secret || !signature || !rawBody) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const actualBuf = Buffer.from(String(signature), 'utf8');
    if (expectedBuf.length !== actualBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  } catch (err) {
    console.error('[razorpay] Webhook signature verification error:', err);
    return false;
  }
}

/**
 * Fail-closed gate for Razorpay webhook delivery.
 * Rejects whenever payments are disabled, webhook secret is unconfigured,
 * signature header is missing, or HMAC verification fails.
 */
export function evaluateWebhookRequest({ paymentsEnabled, webhookSecret: secret, signature, rawBody }) {
  if (!paymentsEnabled) {
    return { ok: false, status: 503, error: 'Online payment webhooks are not enabled.' };
  }

  const cleanSecret = typeof secret === 'string' ? secret.trim() : '';
  if (!cleanSecret) {
    return { ok: false, status: 503, error: 'Webhook signature verification is not configured.' };
  }

  if (!signature) {
    return { ok: false, status: 400, error: 'Missing x-razorpay-signature header.' };
  }

  if (!verifyWebhookSignature(rawBody, signature, cleanSecret)) {
    return { ok: false, status: 401, error: 'Invalid webhook signature.' };
  }

  return { ok: true, status: 200, error: null };
}

/**
 * Format amount in INR (e.g. 500 -> "₹500")
 */
export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}
