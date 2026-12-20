import { useTranslations } from 'next-intl';
import { buttonClassName } from '@/components/ui/Button';

/** Disabled with a localized pending label while the message is being sent. */
export function SubmitButton({ pending }: { pending: boolean }) {
  const t = useTranslations('contact');
  return (
    <button type="submit" className={buttonClassName({ variant: 'solid' })} disabled={pending}>
      {pending ? t('sending') : t('submit')}
    </button>
  );
}
