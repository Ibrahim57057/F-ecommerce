import { IconPlus, IconMinus } from './ui/icons';

export default function QuantitySelector({ value = 1, onChange, min = 1 }) {
  return (
    <div className="qty">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <IconMinus size={14} />
      </button>
      <span className="qty__value">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(value + 1)}
      >
        <IconPlus size={14} />
      </button>
    </div>
  );
}
