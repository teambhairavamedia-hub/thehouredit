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
export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!keySecret) {
    console.error('[razorpay] RAZORPAY_KEY_SECRET is not configured.');
    return false;
  }
  if (!orderId || !paymentId || !signature) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature, 'utf8'),
      Buffer.from(signature, 'utf8'),
    );
  } catch (err) {
    console.error('[razorpay] Signature verification error:', err);
    return false;
  }
}

/**
 * Verifies Razorpay Webhook signature using raw payload string.
 */
export function verifyWebhookSignature(rawBody, signature, customSecret = null) {
  const secret = customSecret || webhookSecret;
  if (!secret || !signature || !rawBody) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature, 'utf8'),
      Buffer.from(signature, 'utf8'),
    );
  } catch (err) {
    console.error('[razorpay] Webhook signature verification error:', err);
    return false;
  }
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
