import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';

export const metadata = {
  title: 'Gallery - The Hour Edit | Pune',
  description:
    'The Hour Edit in use: workshops, studios, wellness sessions, exhibitions, dinners and performances in one space in Pune.',
};

/* Placeholder photography until the client's own shots are supplied — see the
   open items in the plan. Each entry maps to a real configuration of the room. */
const SHOTS = [
  { caption: 'Workshop', span: 'wide', img: 'https://images.unsplash.com/photo-1576267423048-15c0040fec78?auto=format&fit=crop&w=1600&q=80' },
  { caption: 'Podcast Studio', span: '', img: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1000&q=80' },
  { caption: 'Wellness Session', span: '', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=80' },
  { caption: 'Photoshoot', span: '', img: 'https://images.unsplash.com/photo-1588682283995-1f95db504ee8?auto=format&fit=crop&w=1000&q=80' },
  { caption: 'Exhibition', span: '', img: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1000&q=80' },
  { caption: 'Dinner', span: 'wide', img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80' },
  { caption: 'Corporate Meeting', span: '', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80' },
  { caption: 'Performance', span: '', img: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1000&q=80' },
  { caption: 'Pop-up Store', span: '', img: 'https://images.unsplash.com/photo-1581023773539-7815fa25d309?auto=format&fit=crop&w=1000&q=80' },
];

export default function GalleryPage() {
  return (
    <>
      <SiteHeader active="gallery" />

      <main className="page-main" id="gallery-detail">

        <PageMasthead
          label="Gallery"
          headline={<>One room,<br />nine ways.</>}
          intro="The same space, arranged around what each hour needed."
        />

        <section className="page-section" data-animate>
          <div className="container">
            <div className="gallery-grid">
              {SHOTS.map((shot) => (
                <figure
                  className={shot.span === 'wide' ? 'gallery-item gallery-item--wide' : 'gallery-item'}
                  key={shot.caption}
                >
                  <img src={shot.img} alt={`${shot.caption} at The Hour Edit`} />
                  <figcaption className="gallery-item__caption">
                    <span className="editorial-label">{shot.caption}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <PageCta
          label="Somewhere in here is your hour"
          headline={<>See the space<br />in person.</>}
          href="/booking"
          action="Plan Your Experience &rarr;"
        />

      </main>
    </>
  );
}
