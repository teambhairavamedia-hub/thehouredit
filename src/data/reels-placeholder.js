/**
 * Placeholder reels for Stories From The Hour.
 *
 * These stand in until INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_USER_ID are set, at
 * which point src/lib/instagram.js supplies the real thing and this file is
 * never read. The shape is identical to what normalise() in that module
 * produces, so nothing downstream knows or cares which source it got.
 *
 * To swap in your own dev clips: drop 9:16 files into public/assets/reels/ and
 * set `videoUrl` (the component renders a muted looping <video> when it is
 * present, and the poster image when it is not). `posterUrl` currently points
 * at the existing venue photography, cropped to 9:16 by the frame.
 *
 * Deliberately no invented testimonials — no quotes, no named guests. Anything
 * a visitor could read as a real customer endorsement has to come from a real
 * customer, so these captions only describe the space and what happens in it.
 */

export const PLACEHOLDER_REELS = [
  {
    id: 'placeholder-01',
    kind: 'Workshop',
    caption: 'Long tables, low light, and a room that rearranges itself around the day.',
    dateLabel: '',
    posterUrl: '/assets/photos/workshop.jpg',
    videoUrl: '',
    permalink: 'https://www.instagram.com/thehour.edit/',
  },
  {
    id: 'placeholder-02',
    kind: 'Behind the scenes',
    caption: 'Twelve feet of ceiling, north light all afternoon, and nothing in the frame we did not choose.',
    dateLabel: '',
    posterUrl: '/assets/photos/photoshoot.jpg',
    videoUrl: '',
    permalink: 'https://www.instagram.com/thehour.edit/',
  },
  {
    id: 'placeholder-03',
    kind: 'Community',
    caption: 'Sunday mornings, mats down, the city left at the door.',
    dateLabel: '',
    posterUrl: '/assets/photos/wellness.jpg',
    videoUrl: '',
    permalink: 'https://www.instagram.com/thehour.edit/',
  },
  {
    id: 'placeholder-04',
    kind: 'Evenings',
    caption: 'The room set for dinner — one table, one hour, the whole space given over to it.',
    dateLabel: '',
    posterUrl: '/assets/photos/dinner.jpg',
    videoUrl: '',
    permalink: 'https://www.instagram.com/thehour.edit/',
  },
];
