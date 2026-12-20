export type ContactField = 'name' | 'email' | 'message';

export interface ContactValues {
  name: string;
  email: string;
  message: string;
}

export const CONTACT_LIMITS = { nameMax: 100, emailMax: 254, messageMin: 10, messageMax: 5000 };

/** Message key under `validation.*` plus ICU values. */
export type ValidationError =
  | { key: 'nameRequired' | 'emailRequired' | 'invalidEmail' }
  | { key: 'tooLong' | 'messageTooLong'; values: { max: number } }
  | { key: 'messageTooShort'; values: { min: number } };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateField(field: ContactField, raw: string): ValidationError | undefined {
  const value = raw.trim();
  switch (field) {
    case 'name':
      if (!value) return { key: 'nameRequired' };
      if (value.length > CONTACT_LIMITS.nameMax)
        return { key: 'tooLong', values: { max: CONTACT_LIMITS.nameMax } };
      return undefined;
    case 'email':
      if (!value) return { key: 'emailRequired' };
      if (value.length > CONTACT_LIMITS.emailMax)
        return { key: 'tooLong', values: { max: CONTACT_LIMITS.emailMax } };
      return EMAIL.test(value) ? undefined : { key: 'invalidEmail' };
    case 'message':
      if (value.length < CONTACT_LIMITS.messageMin)
        return { key: 'messageTooShort', values: { min: CONTACT_LIMITS.messageMin } };
      if (value.length > CONTACT_LIMITS.messageMax)
        return { key: 'messageTooLong', values: { max: CONTACT_LIMITS.messageMax } };
      return undefined;
  }
}

export const CONTACT_FIELDS: readonly ContactField[] = ['name', 'email', 'message'];

/** Errors for every invalid field, in form order. */
export function validateContact(
  values: ContactValues,
): Partial<Record<ContactField, ValidationError>> {
  const errors: Partial<Record<ContactField, ValidationError>> = {};
  for (const field of CONTACT_FIELDS) {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}
