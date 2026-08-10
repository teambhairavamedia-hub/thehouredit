'use client';

import { useState } from 'react';

/**
 * The Space: pick a configuration, see it full-size, and start a booking for it.
 *
 * The booking flow itself stays where it is. Research is consistent that
 * multi-step forms convert far better than one long one, so this page captures
 * only the three answers you can give while looking at the room — setup, rough
 * date, group size — and hands them to /booking as query params. The flow reads
 * them, marks those steps answered, and opens at Details.
 */

const CONFIGURATIONS = [
  {
    id: 'workshop',
    num: '01',
    name: 'Workshop',
    purpose: 'Workshop',
    copy: 'Room for a group to make something together, without the clutter.',
    best: 'Teaching, making, hands-on sessions',
    img: '/assets/photos/workshop.jpg',
  },
  {
    id: 'podcast',
    num: '02',
    name: 'Podcast Studio',
    purpose: 'Podcast',
    copy: 'A quiet corner of the room, arranged for two chairs and a conversation.',
    best: 'Recording, interviews, long-form talk',
    img: '/assets/photos/podcast.jpg',
  },
  {
    id: 'wellness',
    num: '03',
    name: 'Wellness Session',
    purpose: 'Wellness',
    copy: 'Cleared floor, soft light, and nothing asking for your attention.',
    best: 'Movement, breathwork, stillness',
    img: '/assets/photos/wellness.jpg',
  },
  {
    id: 'photoshoot',
    num: '04',
    name: 'Photoshoot',
    purpose: 'Photoshoot',
    copy: 'Long daylight, clean walls, and space to move a set around.',
    best: 'Editorial, product, portraiture',
    img: '/assets/photos/photoshoot.jpg',
  },
  {
    id: 'exhibition',
    num: '05',
    name: 'Exhibition',
    purpose: 'Exhibition',
    copy: 'Open walls and a considered route through the work.',
    best: 'Showings, launches, open studios',
    img: '/assets/photos/exhibition.jpg',
  },
  {
    id: 'dinner',
    num: '06',
    name: 'Dinner',
    purpose: 'Celebration',
    copy: 'Yours for the evening - arranged around the people you invited.',
    best: 'Private dinners, celebrations',
    img: '/assets/photos/dinner.jpg',
  },
  {
    id: 'corporate',
    num: '07',
    name: 'Corporate Meeting',
    purpose: 'Corporate',
    copy: 'An off-site that does not feel like a meeting room.',
    best: 'Offsites, training, team days',
    img: '/assets/photos/corporate_meeting.jpg',
  },
  {
    id: 'performance',
    num: '08',
    name: 'Performance',
    purpose: 'Performance',
    copy: 'Seating and stage arranged to suit the piece, not the other way round.',
    best: 'Music, readings, movement',
    img: '/assets/photos/performance.jpg',
  },
  {
    id: 'popup',
    num: '09',
    name: 'Pop-up Store',
    purpose: 'Other',
    copy: 'Shelving, a counter and a route that lets people browse without queueing.',
    best: 'Retail moments, markets, drops',
    img: '/assets/photos/pop-up.jpg',
  },
];

/* These strings must match the booking flow's own option values exactly —
   it validates against the same lists before accepting them. */
const WHEN = ['This week', 'This month', 'Next few months'];
const GUESTS = ['Just me', '2–10', '10–25', '25–50', '50–100', '100+'];

export default function SpaceExplorer() {
  const [active, setActive] = useState(CONFIGURATIONS[0]);
  const [when, setWhen] = useState('');
  const [guests, setGuests] = useState('');

  const bookingHref = (() => {
    const params = new URLSearchParams({ purpose: active.purpose });
    if (when) params.set('when', when);
    if (guests) params.set('guests', guests);
    return `/booking?${params.toString()}`;
  })();

  const answered = 1 + (when ? 1 : 0) + (guests ? 1 : 0);

  return (
    <>
      {/* ================================================================
           Explorer — stage sticks while the index scrolls past it
           ================================================================ */}
      <div className="space-explorer">
        <div className="space-explorer__stage-col">
          <figure className="space-explorer__stage">
            {CONFIGURATIONS.map((config) => (
              <img
                key={config.id}
                src={config.img}
                alt={`${config.name} setup at The Hour Edit`}
                className={
                  config.id === active.id
                    ? 'space-explorer__img is-active'
                    : 'space-explorer__img'
                }
                decoding="async"
                loading={config.id === active.id ? undefined : 'lazy'}
              />
            ))}
            <figcaption className="space-explorer__caption">
              <span className="editorial-label">{active.num} / {active.name}</span>
            </figcaption>
          </figure>

          <div className="space-explorer__detail" aria-live="polite">
            <p className="space-explorer__copy">{active.copy}</p>
            <span className="editorial-label">Best for &mdash; {active.best}</span>
          </div>
        </div>

        <div className="space-explorer__index">
          <span className="editorial-label">Nine configurations</span>
          <ul className="config-index" role="tablist" aria-label="Space configurations">
            {CONFIGURATIONS.map((config) => (
              <li key={config.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={config.id === active.id}
                  className="config-index__item"
                  onClick={() => setActive(config)}
                >
                  <span className="config-index__num">{config.num}</span>
                  <span className="config-index__name">{config.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ================================================================
           Booking starter
           ================================================================ */}
      <section className="space-book" id="book">
        <div className="space-book__head">
          <span className="editorial-label">Book this setup</span>
          <h2 className="step-question mt-sm">{active.name}, for your hour.</h2>
          <p className="step-hint">
            Two quick answers here, then a couple of details. Nothing is booked or
            charged &mdash; it starts a conversation.
          </p>
        </div>

        {/* Same question pattern as the booking flow: a legend, a row of chips,
            role="radio" + aria-checked driving the selected style. */}
        <div className="space-book__fields">
          <fieldset className="space-book__field">
            <legend className="field-legend" id="whenLegend">When are you thinking?</legend>
            <div className="chip-row" role="radiogroup" aria-labelledby="whenLegend">
              {WHEN.map((option) => (
                <button
                  type="button"
                  key={option}
                  className="chip"
                  role="radio"
                  aria-checked={when === option}
                  onClick={() => setWhen(when === option ? '' : option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-book__field">
            <legend className="field-legend" id="guestsLegend">How many people?</legend>
            <div className="chip-row" role="radiogroup" aria-labelledby="guestsLegend">
              {GUESTS.map((option) => (
                <button
                  type="button"
                  key={option}
                  className="chip"
                  role="radio"
                  aria-checked={guests === option}
                  onClick={() => setGuests(guests === option ? '' : option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="space-book__actions">
          <a href={bookingHref} className="btn btn-primary">Continue &rarr;</a>
          <span className="space-book__progress">
            {answered} of 5 answered &mdash; you can change any of it later.
          </span>
        </div>
      </section>
    </>
  );
}
