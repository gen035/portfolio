import { useTranslations } from 'next-intl';
import './ImageCaption.scss';

/** `{index} — {title}` left, `{place}, {year}` right; missing parts are omitted. */
export function ImageCaption({
  index,
  title,
  location,
  year,
  tone = 'default',
}: {
  index: number;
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
      <span>{t('captionIndex', { index: String(index).padStart(2, '0'), title })}</span>
      {place ? <span className="image-caption__place">{place}</span> : null}
    </figcaption>
  );
}
