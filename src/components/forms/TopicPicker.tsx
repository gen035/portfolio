import { useTranslations } from 'next-intl';
import type { ContactTopic } from '@/lib/analytics/events';
import './TopicPicker.scss';

export const CONTACT_TOPICS: readonly ContactTopic[] = ['role', 'project', 'photo', 'hello'];

/** Pill radio group (mockup `fieldset.topics`); native radios keep arrow-key behaviour. */
export function TopicPicker({
  value,
  onChange,
}: {
  value: ContactTopic;
  onChange: (topic: ContactTopic) => void;
}) {
  const t = useTranslations('contact');
  return (
    <fieldset className="topic-picker">
      <legend className="topic-picker__legend meta">{t('topicLegend')}</legend>
      <div className="topic-picker__options">
        {CONTACT_TOPICS.map((topic) => (
          <label key={topic} className="topic-picker__option">
            <input
              className="topic-picker__input"
              type="radio"
              name="topic"
              value={topic}
              checked={value === topic}
              onChange={() => onChange(topic)}
            />
            <span className="topic-picker__label">{t(`topics.${topic}`)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
