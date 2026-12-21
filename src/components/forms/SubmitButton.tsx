import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';
import { buttonClassName } from '@/components/ui/Button';

const subscribeNever = () => () => {};

/**
 * Disabled with a localized pending label while the message is being sent, and until hydration:
 * the form only sends through JavaScript, so a native submission (slow load, JavaScript off) would
 * lose the message. A disabled default button also blocks implicit submission with Enter.
 */
export function SubmitButton({ pending }: { pending: boolean }) {
  const t = useTranslations('contact');
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return (
    <button
      type="submit"
      className={buttonClassName({ variant: 'solid' })}
      disabled={pending || !hydrated}
    >
      {pending ? t('sending') : t('submit')}
    </button>
  );
}
