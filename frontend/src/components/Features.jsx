import { IconTrophy, IconGuarantee, IconShipping, IconSupport } from './ui/icons';
import Reveal from './Reveal';

const FEATURES = [
  { icon: IconTrophy, title: 'High Quality', desc: 'crafted from top materials' },
  { icon: IconGuarantee, title: 'Warranty Protection', desc: 'Over 2 years' },
  { icon: IconShipping, title: 'Free Shipping', desc: 'Order over 150 $' },
  { icon: IconSupport, title: '24 / 7 Support', desc: 'Dedicated support' },
];

/** Cream features strip shown on inner pages. */
export default function Features() {
  return (
    <section className="features">
      <div className="features__inner">
        {FEATURES.map(({ icon: Icon, title, desc }, i) => (
          <Reveal className="feature" key={title} delay={i * 0.1}>
            <div className="feature__icon">
              <Icon />
            </div>
            <div className="feature__text">
              <span className="feature__title">{title}</span>
              <span className="feature__desc">{desc}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
