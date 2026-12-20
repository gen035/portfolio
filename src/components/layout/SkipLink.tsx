import { useTranslations } from 'next-intl';
import './SkipLink.scss';

/** First focusable element; visible only on focus. Targets `<main id="main">`. */
export function SkipLink() {
  const t = useTranslations('accessibility');
  return (
    <a className="skip-link" href="#main">
      {t('skipToContent')}
    </a>
  );
}
