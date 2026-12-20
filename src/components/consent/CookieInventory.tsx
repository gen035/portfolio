import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { cookieRegistry, usedCookieCategories } from '@/config/cookies';
import './CookieInventory.scss';

/** Bilingual inventory generated from `src/config/cookies.ts`, grouped by category. */
export function CookieInventory() {
  const t = useTranslations();
  const captionId = useId();
  return (
    // Horizontally scrollable on small screens, so it must be reachable by keyboard.
    <div className="cookie-inventory" role="region" aria-labelledby={captionId} tabIndex={0}>
      <table className="cookie-inventory__table">
        <caption id={captionId} className="cookie-inventory__caption">
          {t('cookies.inventory.heading')}
        </caption>
        <thead>
          <tr>
            <th scope="col">{t('cookies.inventory.name')}</th>
            <th scope="col">{t('cookies.inventory.provider')}</th>
            <th scope="col">{t('cookies.inventory.purpose')}</th>
            <th scope="col">{t('cookies.inventory.storage')}</th>
            <th scope="col">{t('cookies.inventory.duration')}</th>
          </tr>
        </thead>
        {usedCookieCategories.map((category) => (
          <tbody key={category}>
            <tr>
              <th scope="colgroup" colSpan={5} className="cookie-inventory__category">
                {t(`cookies.categories.${category}.name`)}
              </th>
            </tr>
            {cookieRegistry
              .filter((entry) => entry.category === category)
              .map((entry) => (
                <tr key={entry.id}>
                  <td>
                    <code>{entry.match === 'prefix' ? `${entry.name}*` : entry.name}</code>
                  </td>
                  <td>
                    {entry.provider}
                    <span className="cookie-inventory__party">
                      {entry.thirdParty
                        ? t('cookies.inventory.thirdParty')
                        : t('cookies.inventory.firstParty')}
                    </span>
                  </td>
                  <td>{t(entry.purposeKey)}</td>
                  <td>{t(`cookies.storageTypes.${entry.storageType}`)}</td>
                  <td>
                    {entry.duration.kind === 'session'
                      ? t('cookies.inventory.session')
                      : t('cookies.inventory.months', { count: entry.duration.months })}
                  </td>
                </tr>
              ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
