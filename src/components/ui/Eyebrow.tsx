import './Eyebrow.scss';

/** Small monospaced metadata line; items are separated by a middle dot drawn in CSS. */
export function Eyebrow({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <p className={['eyebrow', 'meta', className].filter(Boolean).join(' ')}>
      {items.map((item) => (
        <span key={item} className="eyebrow__item">
          {item}
        </span>
      ))}
    </p>
  );
}
