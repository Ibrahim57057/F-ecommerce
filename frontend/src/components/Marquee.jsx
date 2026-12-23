const ITEMS = [
  'Free shipping on orders over $150',
  'Handmade quality, built to last',
  '2-year warranty on every piece',
  '24/7 customer support',
  'New arrivals every week',
];

/** Infinite scrolling trust marquee shown above the footer. */
export default function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row.map((item, i) => (
          <span className="marquee__item" key={i}>
            {item}
            <span className="marquee__dot">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
