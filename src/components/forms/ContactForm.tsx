'use client';

import { useTranslations } from 'next-intl';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { buttonClassName } from '@/components/ui/Button';
import { DisplayText } from '@/components/ui/Heading';
import { Link } from '@/i18n/navigation';
import type { ContactTopic } from '@/lib/analytics/events';
import { track } from '@/lib/analytics/track';
import { sendContact, sendErrorReason } from '@/lib/contact/send';
import {
  CONTACT_FIELDS,
  validateContact,
  validateField,
  type ContactField,
  type ContactValues,
  type ValidationError,
} from '@/lib/contact/validation';
import { FormFeedback } from './FormFeedback';
import { FormField, TextArea, TextInput } from './FormField';
import { SubmitButton } from './SubmitButton';
import { TopicPicker } from './TopicPicker';
import './ContactForm.scss';

interface ContactFormProps {
  heading: ReactNode;
  headingLevel: 1 | 2;
  /** Shared by the form heading and the success title (labels the dialog in both states). */
  headingId: string;
  intro: string;
  successBody: string;
  initialTopic?: ContactTopic;
  initialMessage?: string;
  /** Receives the name input so a dialog can focus it on open. */
  nameInputRef?: RefObject<HTMLInputElement | null>;
  /** Dialog: closes it. Without it, "Back to the site" links to the home page. */
  onBack?: () => void;
}

type Status = 'editing' | 'failed' | 'sent';

/**
 * Contact form: validates on blur (then live while invalid), blocks duplicate sends, keeps values
 * after a failure and works without analytics consent. Collects only name, email and message.
 */
export function ContactForm({
  heading,
  headingLevel,
  headingId,
  intro,
  successBody,
  initialTopic = 'role',
  initialMessage = '',
  nameInputRef,
  onBack,
}: ContactFormProps) {
  const t = useTranslations();
  const fieldId = useId();
  const [topic, setTopic] = useState<ContactTopic>(initialTopic);
  const [values, setValues] = useState<ContactValues>({
    name: '',
    email: '',
    message: initialMessage,
  });
  const [errors, setErrors] = useState<Partial<Record<ContactField, ValidationError>>>({});
  const [summary, setSummary] = useState('');
  const [status, setStatus] = useState<Status>('editing');
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const localNameRef = useRef<HTMLInputElement>(null);
  const nameRef = nameInputRef ?? localNameRef;
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const fieldRefs = { name: nameRef, email: emailRef, message: messageRef };

  useEffect(() => {
    if (status === 'sent') document.getElementById(headingId)?.focus();
  }, [status, headingId]);

  const errorText = (error: ValidationError | undefined) =>
    error
      ? 'values' in error
        ? t(`validation.${error.key}`, error.values)
        : t(`validation.${error.key}`)
      : undefined;

  const update = (field: ContactField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field])
      setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
  };

  const blur = (field: ContactField) => {
    if (values[field].trim() === '') return;
    setErrors((current) => ({ ...current, [field]: validateField(field, values[field]) }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingRef.current) return;

    const found = validateContact(values);
    const invalid = CONTACT_FIELDS.filter((field) => found[field]);
    setErrors(found);
    if (invalid[0]) {
      setSummary(t('validation.summary', { count: invalid.length }));
      fieldRefs[invalid[0]].current?.focus();
      return;
    }
    setSummary('');

    // Honeypot filled: show success without sending anything.
    if (honeypotRef.current?.value) {
      setStatus('sent');
      return;
    }

    pendingRef.current = true;
    setPending(true);
    try {
      await sendContact({ ...values, topicLabel: t(`contact.topics.${topic}`) });
      track({ name: 'contact_submit', params: { topic } });
      setStatus('sent');
    } catch (error) {
      track({ name: 'contact_error', params: { reason: sendErrorReason(error) } });
      setStatus('failed');
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  const Title = `h${headingLevel}` as const;
  const back = onBack ? (
    <button type="button" className={buttonClassName({ variant: 'line' })} onClick={onBack}>
      {t('contact.backToSite')}
    </button>
  ) : (
    <Link href="/" className={buttonClassName({ variant: 'line' })}>
      {t('contact.backToSite')}
    </Link>
  );

  if (status === 'sent') {
    const firstName = values.name.trim().split(/\s+/)[0] ?? '';
    return (
      <div className="contact-form__success">
        <DisplayText
          as={Title}
          size="m"
          id={headingId}
          tabIndex={-1}
          className="contact-form__title"
        >
          {t('contact.successTitle', { name: firstName })}
        </DisplayText>
        <p className="contact-form__intro">{successBody}</p>
        {back}
      </div>
    );
  }

  return (
    // POST: if the browser ever submits natively, field values stay out of the URL (logs, history,
    // analytics page_location).
    <form className="contact-form" method="post" noValidate onSubmit={submit}>
      <DisplayText as={Title} size="m" id={headingId} className="contact-form__title">
        {heading}
      </DisplayText>
      <p className="contact-form__intro">{intro}</p>

      <TopicPicker value={topic} onChange={setTopic} />

      <div className="contact-form__pair">
        <FormField
          id={`${fieldId}-name`}
          label={t('contact.fields.name')}
          error={errorText(errors.name)}
        >
          <TextInput
            ref={nameRef}
            id={`${fieldId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={200}
            invalid={!!errors.name}
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
            onBlur={() => blur('name')}
          />
        </FormField>
        <FormField
          id={`${fieldId}-email`}
          label={t('contact.fields.email')}
          error={errorText(errors.email)}
        >
          <TextInput
            ref={emailRef}
            id={`${fieldId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            invalid={!!errors.email}
            value={values.email}
            onChange={(event) => update('email', event.target.value)}
            onBlur={() => blur('email')}
          />
        </FormField>
      </div>
      <FormField
        id={`${fieldId}-message`}
        label={t('contact.fields.message')}
        error={errorText(errors.message)}
      >
        <TextArea
          ref={messageRef}
          id={`${fieldId}-message`}
          name="message"
          rows={5}
          invalid={!!errors.message}
          value={values.message}
          onChange={(event) => update('message', event.target.value)}
          onBlur={() => blur('message')}
        />
      </FormField>

      {/* Spam trap: hidden from people and assistive technology; bots tend to fill it. */}
      <div className="visually-hidden" aria-hidden="true">
        <input ref={honeypotRef} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="visually-hidden" aria-live="polite">
        {summary}
      </p>
      {status === 'failed' ? <FormFeedback message={t('contact.failure')} /> : null}

      <div className="contact-form__footer">
        <span className="contact-form__note meta">{t('contact.note')}</span>
        <SubmitButton pending={pending} />
      </div>
    </form>
  );
}
