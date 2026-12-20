import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailJSResponseStatus } from '@emailjs/browser';
import type * as EmailJs from '@emailjs/browser';
import type * as EnvModule from '@/config/env';
import { validateContact } from '@/lib/contact/validation';
import { renderWithIntl } from '@/test/render';
import { ContactDialog } from './ContactDialog';
import { ContactDialogProvider } from './ContactDialogProvider';
import { ContactForm } from './ContactForm';
import { ContactTrigger } from './ContactTrigger';

const emailjs = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock('@emailjs/browser', async (importOriginal) => ({
  ...(await importOriginal<typeof EmailJs>()),
  send: emailjs.send,
}));
vi.mock('@/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof EnvModule>();
  return {
    ...actual,
    clientEnv: {
      ...actual.clientEnv,
      NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION: 'true',
      NEXT_PUBLIC_EMAILJS_SERVICE_ID: 'service_test',
      NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: 'template_test',
      NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: 'public_test',
    },
  };
});

beforeEach(() => {
  emailjs.send.mockResolvedValue({ status: 200, text: 'OK' });
});
afterEach(() => {
  emailjs.send.mockReset();
});

function renderForm() {
  const user = userEvent.setup();
  renderWithIntl(
    <ContactForm
      heading="Say bonjour."
      headingLevel={2}
      headingId="contact-title"
      intro="Tell me."
      successBody="I’ll reply soon."
      onBack={() => undefined}
    />,
  );
  const field = (name: string) => screen.getByLabelText(name);
  return { user, field, submit: () => screen.getByRole('button', { name: 'Send message' }) };
}

async function fillValid(user: UserEvent, field: (n: string) => HTMLElement) {
  await user.type(field('Name'), 'Ada Lovelace');
  await user.type(field('Email'), 'ada@example.com');
  await user.type(field('Message'), 'Hello there, about a role.');
}

describe('validateContact', () => {
  it('trims and enforces length limits', () => {
    expect(validateContact({ name: '  ', email: 'a@b', message: '123456789' })).toEqual({
      name: { key: 'nameRequired' },
      email: { key: 'invalidEmail' },
      message: { key: 'messageTooShort', values: { min: 10 } },
    });
    expect(
      validateContact({ name: 'Ada', email: 'ada@example.com', message: 'x'.repeat(5001) }),
    ).toEqual({ message: { key: 'messageTooLong', values: { max: 5000 } } });
  });
});

describe('ContactForm', () => {
  it('shows three errors on an empty submit and focuses the name field', async () => {
    const { user, field, submit } = renderForm();
    await user.click(submit());
    expect(screen.getByText('Please add your name.')).toBeInTheDocument();
    expect(screen.getByText('Please add your email.')).toBeInTheDocument();
    expect(screen.getByText(/A few more words\?/)).toBeInTheDocument();
    expect(screen.getByText('Please fix 3 fields.')).toBeInTheDocument();
    expect(field('Name')).toHaveFocus();
    expect(field('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it('validates the email on blur', async () => {
    const { user, field } = renderForm();
    await user.type(field('Email'), 'a@b');
    await user.tab();
    expect(field('Email')).toHaveAccessibleDescription('That email doesn’t look quite right.');
  });

  it('rejects a nine-character message', async () => {
    const { user, field } = renderForm();
    await user.type(field('Message'), '123456789');
    await user.tab();
    expect(screen.getByText('A few more words? (10 characters minimum)')).toBeInTheDocument();
  });

  it('treats a filled honeypot as success without sending', async () => {
    const { user, field, submit } = renderForm();
    await fillValid(user, field);
    const trap = document.querySelector<HTMLInputElement>('input[name="website"]');
    if (!trap) throw new Error('honeypot missing');
    await user.type(trap, 'spam');
    await user.click(submit());
    expect(await screen.findByRole('heading', { name: 'Merci, Ada.' })).toHaveFocus();
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it('sends once on a double click with the template parameters', async () => {
    const { promise, resolve } = Promise.withResolvers<EmailJSResponseStatus>();
    emailjs.send.mockReturnValue(promise);
    const { user, field, submit } = renderForm();
    await fillValid(user, field);
    await user.dblClick(submit());
    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    resolve(new EmailJSResponseStatus(200, 'OK'));

    expect(await screen.findByRole('heading', { name: 'Merci, Ada.' })).toHaveFocus();
    expect(emailjs.send).toHaveBeenCalledExactlyOnceWith(
      'service_test',
      'template_test',
      {
        from_name: 'Ada Lovelace',
        from_email: 'ada@example.com',
        subject: 'A role',
        message: 'Hello there, about a role.',
      },
      { publicKey: 'public_test' },
    );
  });

  it('announces a failed send and keeps the values', async () => {
    emailjs.send.mockRejectedValue(new EmailJSResponseStatus(400, 'Bad Request'));
    const { user, field, submit } = renderForm();
    await fillValid(user, field);
    await user.click(submit());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your message couldn’t be sent. Please try again in a moment.',
    );
    expect(field('Name')).toHaveValue('Ada Lovelace');
    expect(field('Message')).toHaveValue('Hello there, about a role.');
  });
});

describe('ContactDialog', () => {
  it('opens from a trigger with a prefilled topic, focuses the name field, restores focus', async () => {
    const user = userEvent.setup();
    renderWithIntl(
      <ContactDialogProvider>
        <ContactTrigger source="section" topic="photo">
          Contact
        </ContactTrigger>
        <ContactDialog
          sectionIndex={3}
          heading="Say bonjour."
          intro="Tell me."
          successBody="Soon."
        />
      </ContactDialogProvider>,
    );
    const trigger = screen.getByRole('link', { name: 'Contact' });
    expect(trigger).toHaveAttribute('href', '/en/contact');

    await user.click(trigger);
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'A photo' })).toBeChecked();
    expect(screen.getByText('03 — Contact')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(trigger).toHaveFocus();
  });
});
