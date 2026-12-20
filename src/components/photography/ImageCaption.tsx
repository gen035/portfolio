import { useTranslations } from 'next-intl';
import './ImageCaption.scss';

/** `{index} — {title}` (or the title alone) left, `{place}, {year}` right; missing parts omitted. */
export function ImageCaption({
  index,
  title,
  location,
  year,
  tone = 'default',
}: {
  index?: number;
  title: string;
  location?: string;
  year?: number;
  tone?: 'default' | 'on-dark';
}) {
  const t = useTranslations('photography');
  const place =
    location && year !== undefined
      ? t('captionPlaceYear', { place: location, year: String(year) })
      : (location ?? (year !== undefined ? String(year) : undefined));
  return (
    <figcaption className={`image-caption image-caption--${tone} meta`}>
      <span>
        {index === undefined
          ? title
          : t('captionIndex', { index: String(index).padStart(2, '0'), title })}
      </span>
      {place ? <span className="image-caption__place">{place}</span> : null}
    </figcaption>
  );
}
