/**
 * Google Reviews — homepage section.
 *
 * Renders only live data from lib/google-reviews.js; the page leaves the
 * section out entirely when that returns null. Stars are Scarlet rather than
 * Google's yellow so the section stays inside the brand palette, and each
 * review keeps its author's name, photo and a link back to Google, which the
 * Places API terms require.
 */

const STAR_PATH =
  'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z';

function StarRow({ value, size = 16, label }) {
  const pct = `${Math.max(0, Math.min(5, value)) * 20}%`;
  const row = (className) => (
    <span className={className} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <path d={STAR_PATH} />
        </svg>
      ))}
    </span>
  );
  return (
    <span className="g-stars" role="img" aria-label={label || `${value} out of 5 stars`}>
      {row('g-stars__base')}
      <span className="g-stars__fill" style={{ width: pct }}>
        {row('g-stars__row')}
      </span>
    </span>
  );
}

/* Long reviews are clamped in the card; past this length the card offers the
   full text on Google rather than expanding in place. */
const LONG_REVIEW = 280;

export default function GoogleReviews({ data, label }) {
  const { rating, count, reviews, placeUrl, writeReviewUrl } = data;
  const ratingText = rating.toFixed(1);

  return (
    <section className="section reviews-section" id="reviews" data-section-label={label}>
      <div className="container">

        <div className="grid-12 reviews-header" data-reviews-anim="fade">
          <div className="col-span-6">
            <span className="editorial-label">{label} / Google Reviews</span>
            <h2 className="editorial-heading reviews-headline mt-md">
              In our guests&apos;<br /><span className="text-accent">own words</span>.
            </h2>
          </div>

          <div className="col-span-5 col-start-8 reviews-summary">
            <div className="reviews-score">
              <span className="reviews-score__value">{ratingText}</span>
              <div className="reviews-score__meta">
                <StarRow value={rating} size={20} label={`Rated ${ratingText} out of 5 on Google`} />
                <a href={placeUrl} target="_blank" rel="noopener noreferrer" className="reviews-score__count">
                  Based on {count.toLocaleString('en-IN')} Google {count === 1 ? 'review' : 'reviews'}
                </a>
              </div>
            </div>
            <div className="reviews-actions">
              <a href={writeReviewUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Write a Review
              </a>
              <a href={placeUrl} target="_blank" rel="noopener noreferrer" className="reviews-link">
                See all on Google &rarr;
              </a>
            </div>
          </div>
        </div>

        {reviews.length > 0 && (
          <ul className="reviews-grid" data-reviews-anim="fade">
            {reviews.map((review) => (
              <li className="review-card" key={review.id}>
                <StarRow value={review.rating} size={14} />
                <p className="review-card__text">{review.text}</p>
                {review.text.length > LONG_REVIEW && review.reviewUrl && (
                  <a href={review.reviewUrl} target="_blank" rel="noopener noreferrer" className="review-card__more">
                    Read full review
                  </a>
                )}
                <div className="review-card__author">
                  {review.authorPhoto ? (
                    // Google-hosted avatar; next/image would need the host allow-listed.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={review.authorPhoto} alt="" width="36" height="36" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="review-card__avatar" />
                  ) : (
                    <span className="review-card__avatar review-card__avatar--initial" aria-hidden="true">
                      {review.authorName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="review-card__who">
                    {review.authorUrl ? (
                      <a href={review.authorUrl} target="_blank" rel="noopener noreferrer" className="review-card__name">{review.authorName}</a>
                    ) : (
                      <span className="review-card__name">{review.authorName}</span>
                    )}
                    {review.timeLabel && <span className="review-card__time">{review.timeLabel}</span>}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="reviews-attribution">Reviews from Google Maps</p>

      </div>
    </section>
  );
}
