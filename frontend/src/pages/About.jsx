import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Reveal from '../components/Reveal';
import { IconTrophy, IconGuarantee, IconShipping, IconSupport } from '../components/ui/icons';

const VALUES = [
  {
    icon: IconGuarantee,
    title: 'Built to last',
    text: 'Every piece is made from solid hardwoods, quality upholstery, and hardware rated for decades of daily use — not seasons.',
  },
  {
    icon: IconShipping,
    title: 'Delivered with care',
    text: 'Orders ship fast and arrive protected. White-glove delivery is available on sofas and larger pieces so nothing gets damaged in transit.',
  },
  {
    icon: IconSupport,
    title: 'People, not tickets',
    text: 'Our support team answers questions about products, assembly, and care — because furniture questions deserve real answers.',
  },
  {
    icon: IconTrophy,
    title: 'Design-first curation',
    text: 'We stock pieces our own designers would put in their homes. If it does not look good in person, it does not make the catalog.',
  },
];

export default function About() {
  return (
    <>
      <PageHero title="About" current="About" />
      <section className="shop">
        <div className="container">
          <Reveal className="contact__intro">
            <h2 className="contact__title">Furniture that feels like home</h2>
            <p className="contact__desc">
              Furniro started with a simple frustration: great furniture was
              either expensive and exclusive, or cheap and disposable. We set
              out to build the middle ground — honestly made pieces, fair
              prices, and designs that work in real homes.
            </p>
          </Reveal>

          <Reveal
            delay={0.1}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: 26,
            }}
          >
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div className="contact__card" key={title}>
                <div className="contact__info-item" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                  <Icon size={26} className="contact__info-icon" />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </div>
              </div>
            ))}
          </Reveal>

          <Reveal style={{ textAlign: 'center', marginTop: 60 }}>
            <Link to="/shop" className="btn btn--gold-fill">
              Shop the collection
            </Link>
          </Reveal>
        </div>
      </section>
      <Features />
    </>
  );
}
