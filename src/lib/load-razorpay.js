let razorpayScriptPromise = null;

/**
 * Dynamically loads the official Razorpay Checkout SDK in the browser.
 * Caches the script promise to avoid multiple script tags.
 */
export function loadRazorpayScript() {
  if (typeof window === 'undefined') {
    return Promise.resolve(null);
  }

  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(window.Razorpay));
        existingScript.addEventListener('error', () => reject(new Error('Failed to load Razorpay SDK.')));
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        resolve(window.Razorpay);
      };
      script.onerror = () => {
        razorpayScriptPromise = null;
        reject(new Error('Failed to load Razorpay payment gateway script.'));
      };
      document.body.appendChild(script);
    });
  }

  return razorpayScriptPromise;
}
