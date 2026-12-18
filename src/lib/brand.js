/**
 * The Hour Edit logo — one place for every logo on the site.
 *
 * TO UPDATE THE LOGO
 *   1. Replace the image files in public/assets/brand/ (keep the same names):
 *        logo.png          — for light backgrounds (header, booking page,
 *                            homepage video corner)
 *        logo-on-dark.png  — the same logo with light lettering, for the dark
 *                            footer
 *   2. If the new image has a different shape, update `width` and `height`
 *      below to its pixel size, so the page reserves the right space while it
 *      loads.
 *   That is all: every placement reads from here. Sizes on the page are set in
 *   src/styles/main.css (search for "brand-logo-full").
 *
 * The files are served as-is. Browsers cache them, so after replacing one,
 * hard-refresh (Ctrl+Shift+R) to see the change; a new deployment serves it to
 * everyone.
 */

export const BRAND_NAME = 'The Hour Edit';

export const LOGO = {
  src: '/assets/brand/logo.png',
  width: 466,
  height: 681,
};

export const LOGO_ON_DARK = {
  src: '/assets/brand/logo-on-dark.png',
  width: 466,
  height: 681,
};
