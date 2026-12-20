import { EmailJSResponseStatus, send } from '@emailjs/browser';
import { clientEnv, type ClientEnv } from '@/config/env';

export interface ContactSubmission {
  name: string;
  email: string;
  message: string;
  /** Localized topic label; sent as the template's `subject` parameter. */
  topicLabel: string;
}

export type SendResult = 'sent' | 'dry-run';

/** Real sends only in production, unless explicitly allowed (tests, QA). */
export function canSendEmail(env: ClientEnv = clientEnv): boolean {
  return (
    env.NEXT_PUBLIC_VERCEL_ENV === 'production' ||
    env.NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION === 'true'
  );
}

/**
 * Sends through the existing EmailJS template (`from_name`, `from_email`, `subject`, `message`).
 * Never logs values or responses.
 */
export async function sendContact(
  submission: ContactSubmission,
  env: ClientEnv = clientEnv,
): Promise<SendResult> {
  if (!canSendEmail(env)) return 'dry-run';
  const serviceId = env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
  if (!serviceId || !templateId || !publicKey) {
    throw new EmailJSResponseStatus(500, 'EmailJS is not configured');
  }
  await send(
    serviceId,
    templateId,
    {
      from_name: submission.name.trim(),
      from_email: submission.email.trim(),
      subject: submission.topicLabel,
      message: submission.message.trim(),
    },
    { publicKey },
  );
  return 'sent';
}

/** Analytics-safe reason: EmailJS answered with an HTTP status (service) or the request failed. */
export function sendErrorReason(error: unknown): 'network' | 'service' {
  return error instanceof EmailJSResponseStatus && error.status > 0 ? 'service' : 'network';
}
