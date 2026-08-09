/**
 * The opening block shared by every interior page: section number, title,
 * headline and optional intro. Keeps the editorial rhythm consistent so the
 * pages read as one system rather than seven one-offs.
 */
export default function PageMasthead({ label, headline, intro, aside }) {
  return (
    <section className="page-masthead">
      <div className="container">
        <div className="page-masthead__inner">
          <div className="page-masthead__lead">
            <span className="editorial-label">{label}</span>
            <h1 className="editorial-heading page-headline">{headline}</h1>
            {intro ? <p className="page-intro">{intro}</p> : null}
          </div>

          {aside ? (
            <div className="page-masthead__aside">{aside}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
