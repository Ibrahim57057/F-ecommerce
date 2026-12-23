import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { IconChevronRight } from './ui/icons';
import heroImg from '../assets/scandinavian-interior-mockup-wall-decal-background2.webp';
import logo from '../assets/meubel-house-logos05.webp';

/**
 * Blurred banner hero used by inner pages (Shop, Product, Cart,
 * Checkout, Contact, Blog, Compare).
 */
export default function PageHero({ title, current }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section className="page-hero" ref={ref}>
      <motion.div className="page-hero__bg" aria-hidden="true" style={{ y: bgY }}>
        <img src={heroImg} alt="" />
      </motion.div>
      <motion.div
        className="page-hero__content"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <motion.h1
          className="page-hero__title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <img className="page-hero__logo" src={logo} alt="" />
          <span className="page-title">{title}</span>
        </motion.h1>
        <motion.nav
          className="breadcrumb"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link to="/">Home</Link>
          <span className="breadcrumb__sep">
            <IconChevronRight size={16} />
          </span>
          <span className="breadcrumb__current">{current ?? title}</span>
        </motion.nav>
      </motion.div>
    </section>
  );
}
