import { useTranslations } from 'next-intl';
import { useId } from 'react';
import type { RegisteredCategory } from '@/config/cookies';
import { ConsentToggle } from './ConsentToggle';
import './CookieCategory.scss';

/** One category row: name, description and a switch (or "Always on" for necessary storage). */
export function CookieCategory({
  category,
  checked,
  onChange,
}: {
  category: RegisteredCategory;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const t = useTranslations('cookies');
  const id = useId();
  return (
    <div className="cookie-category">
      <div className="cookie-category__text">
        <h3 id={`${id}-name`} className="cookie-category__name">
          {t(`categories.${category}.name`)}
        </h3>
        <p id={`${id}-description`} className="cookie-category__description">
          {t(`categories.${category}.description`)}
        </p>
      </div>
      {category === 'necessary' ? (
        <span className="cookie-category__always meta">{t('alwaysOn')}</span>
      ) : (
        <ConsentToggle
          checked={checked}
          onChange={onChange}
          labelledBy={`${id}-name`}
          describedBy={`${id}-description`}
        />
      )}
    </div>
  );
}
