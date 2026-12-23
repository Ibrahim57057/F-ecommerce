import { motion } from 'motion/react';

const TAGS = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  aside: motion.aside,
  nav: motion.nav,
  ul: motion.ul,
  li: motion.li,
  form: motion.form,
  span: motion.span,
  p: motion.p,
};

/**
 * Scroll-into-view reveal wrapper. Content fades up ~28px with a soft
 * ease once, the first time it enters the viewport (bottom 12% margin
 * so the animation is actually seen). `delay` staggers siblings.
 * `as` picks the underlying motion element (default: div).
 */
export default function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
  once = true,
  as = 'div',
  ...rest
}) {
  const Tag = TAGS[as] ?? motion.div;
  return (
    <Tag
      className={className}
      {...rest}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
