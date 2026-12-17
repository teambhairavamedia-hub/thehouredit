/**
 * WhatsApp is the primary booking channel. Every booking button builds its
 * link here, so the number and the message format live in one place.
 */

/* International format, digits only — what wa.me expects. */
export const WHATSAPP_NUMBER = '919096302609';

/* The same number as people read it, for link text. */
export const WHATSAPP_DISPLAY = '+91 90963 02609';

/**
 * A wa.me link that opens a chat with The Hour Edit, with `message` already
 * typed in the visitor's compose box. Nothing is sent until they press send.
 */
export function whatsappLink(message = '') {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Opens the chat in a new tab. Called synchronously from a click handler so
 * popup blockers let it through; if the tab is blocked anyway, fall back to
 * navigating this one.
 */
export function openWhatsApp(message) {
  const url = whatsappLink(message);
  /* No 'noopener' feature string: with it, window.open always returns null,
     which would trip the fallback. Cut the opener link by hand instead. */
  const win = window.open(url, '_blank');
  if (win) {
    win.opener = null;
  } else {
    window.location.href = url;
  }
}
