import { IconStar } from './icons';

const STARS = [0, 1, 2, 3, 4];

export default function Rating({ value = 0, count, size = 20, color = '#B88E2F', emptyColor = '#D8D8D8' }) {
  return (
    <span className="rating">
      {STARS.map((i) => (
        <span key={i} className="rating__star" style={{ color: i < Math.round(value) ? color : emptyColor }}>
          <IconStar size={size} filled={i < Math.round(value)} />
        </span>
      ))}
      {count != null && <span className="rating__count">({count} Reviews)</span>}
    </span>
  );
}
