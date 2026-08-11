/**
 * Closing call to action for interior pages.
 */
export default function PageCta({ label, headline, href, action, target, rel, href2, action2, target2, rel2 }) {
  return (
    <section className="page-cta" data-animate>
      <div className="container">
        <span className="editorial-label">{label}</span>
        <h2 className="editorial-heading page-cta__headline">{headline}</h2>
        <div className="mt-lg hero-actions" style={{ justifyContent: 'center' }}>
          <a href={href} target={target} rel={rel} className="btn btn-primary">{action}</a>
          {action2 && (
            <a href={href2} target={target2} rel={rel2} className="btn btn-secondary">{action2}</a>
          )}
        </div>
      </div>
    </section>
  );
}
