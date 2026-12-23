import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { IconArrowRight } from '../components/ui/icons';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import Magnetic from '../components/Magnetic';
import { useCatalog } from '../hooks/useCatalog';
import heroBg from '../assets/scandinavian-interior-mockup-wall-decal-background2.webp';
import catDining from '../assets/image82.webp';
import catLiving from '../assets/image77.webp';
import catBedroom from '../assets/image84.webp';
import insp1 from '../assets/rectangle36.webp';
import insp2 from '../assets/rectangle37.webp';
import insp3 from '../assets/rectangle38.webp';
import insp4 from '../assets/rectangle39.webp';
import insp5 from '../assets/rectangle40.webp';
import insp6 from '../assets/rectangle41.webp';
import insp7 from '../assets/rectangle43.webp';
import insp8 from '../assets/rectangle44.webp';
import insp9 from '../assets/rectangle45.webp';
import inspMain from '../assets/rectangle24.webp';
import inspMainInner from '../assets/rectangle36.webp';
import inspSide1 from '../assets/rectangle25.webp';
import inspSide2 from '../assets/rectangle26.webp';

const CATEGORIES = [
  { name: 'Dining', image: catDining },
  { name: 'Living', image: catLiving },
  { name: 'Bedroom', image: catBedroom },
];

const INSPIRATIONS = [insp1, insp2, insp3, insp4, insp5, insp6, insp7, insp8, insp9];
void INSPIRATIONS;

const heroItem = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Home() {
  const { products, loading } = useCatalog();
  const featured = products.slice(0, 8);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  // background drifts down slower than the card rises — classic parallax
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const cardY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const cardOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="hero" ref={heroRef}>
        <motion.div className="hero__bg" aria-hidden="true" style={{ y: bgY }}>
          <img
            src={heroBg}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </motion.div>
        <div className="hero__shader" aria-hidden="true" />
        <motion.div
          className="hero__card"
          style={{ y: cardY, opacity: cardOpacity }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } },
          }}
          initial="hidden"
          animate="show"
        >
          <motion.p
            className="hero__eyebrow"
            variants={heroItem}
          >
            New Arrival
          </motion.p>
          <motion.h1 className="hero__title" variants={heroItem}>
            Discover Our
            <br />
            New Collection
          </motion.h1>
          <motion.p className="hero__desc" variants={heroItem}>
            Explore our newest arrivals — carefully crafted sofas, chairs,
            and tables designed to make every room feel like home.
          </motion.p>
          <motion.div variants={heroItem}>
            <Magnetic>
              <Link to="/shop" className="hero__btn">
                BUY Now
              </Link>
            </Magnetic>
          </motion.div>
        </motion.div>
      </section>

      {/* ------------------------ Browse The Range ------------------------ */}
      <section className="browse container">
        <Reveal className="browse__head">
          <div>
            <h2 className="browse__title">Browse The Range</h2>
          </div>
          <p className="browse__subtitle">
            From dining rooms to bedrooms, find everything you need to furnish
            your home in one place.
          </p>
        </Reveal>

        <div className="browse__grid">
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat.name} delay={i * 0.1}>
              <Link to="/shop" className="browse__item">
                <div className="browse__img">
                  <img src={cat.image} alt={cat.name} loading="lazy" />
                </div>
                <span className="browse__label">{cat.name}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* --------------------------- Our Products -------------------------- */}
      <section className="our-products container">
        <div className="products-grid">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="pcard-skeleton" aria-hidden="true" />
              ))
            : featured.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 0.08}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
        </div>
        <Reveal className="our-products__more" delay={0.2}>
          <Link to="/shop" className="btn btn--ghost-gold">
            Show More
          </Link>
        </Reveal>
      </section>

      {/* --------------------------- Inspirations --------------------------- */}
      <section className="inspirations">
        <div className="container inspirations__inner">
          <Reveal className="inspirations__head">
            <h2 className="inspirations__title">
              50+ Beautiful rooms
              <br />
              inspiration
            </h2>
            <p className="inspirations__desc">
              Our designers have styled dozens of real rooms. Browse the
              lookbooks for ideas you can recreate with pieces from our shop.
            </p>
            <Link to="/shop" className="btn btn--gold-fill inspirations__btn">
              Explore More
            </Link>
          </Reveal>

          <Reveal className="inspirations__carousel" delay={0.15}>
            <div className="insp-card insp-card--main">
              <img className="insp-card__bg" src={inspMain} alt="Bedroom interior" loading="lazy" />
              <img className="insp-card__inner" src={inspMainInner} alt="" aria-hidden="true" loading="lazy" />
              <button className="insp-card__arrow" aria-label="Next">
                <IconArrowRight size={24} />
              </button>
              <div className="insp-card__content">
                <p className="insp-card__count">01</p>
                <p className="insp-card__tag">Bed Room</p>
                <p className="insp-card__name">Inner Peace</p>
              </div>
            </div>
            <div className="insp-card insp-card--side">
              <img src={inspSide1} alt="Room inspiration" loading="lazy" />
            </div>
            <div className="insp-card insp-card--side">
              <img src={inspSide2} alt="Room inspiration" loading="lazy" />
            </div>
          </Reveal>

          <div className="inspirations__dots" aria-hidden="true">
            <span className="inspirations__dot is-active" />
            <span className="inspirations__dot" />
            <span className="inspirations__dot" />
          </div>
        </div>
      </section>

      {/* ------------------------------ Share ------------------------------ */}
      <section className="share">
        <div className="container">
          <Reveal className="share__title">
            <p className="share__sub">Share your setup with</p>
            <p className="share__tag">#FuniroFurniture</p>
          </Reveal>
          <Reveal className="share__scroller" delay={0.15}>
            {INSPIRATIONS.map((src, i) => (
              <img
                key={src}
                className={`share__item share__item--${i % 4}`}
                src={src}
                alt={`Shared setup ${i + 1}`}
                loading="lazy"
              />
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
