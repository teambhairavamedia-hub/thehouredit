/**
 * Closing call to action for interior pages. One primary action per page, per
 * the project's UX principles.
 */
export default function PageCta({ label, headline, href, action, target, rel }) {
  return (
    <section className="page-cta" data-animate>
      <div className="container">
        <span className="editorial-label">{label}</span>
        <h2 className="editorial-heading page-cta__headline">{headline}</h2>
        <div className="mt-lg">
          <a href={href} target={target} rel={rel} className="btn btn-primary">{action}</a>
        </div>
      </div>
    </section>
  );
}
