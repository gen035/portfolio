'use client';

import './ConsentToggle.scss';

/** On/off switch (`role="switch"`); named by the category heading via `labelledBy`. */
export function ConsentToggle({
  checked,
  onChange,
  labelledBy,
  describedBy,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  labelledBy: string;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="consent-toggle"
      onClick={() => onChange(!checked)}
    >
      <span className="consent-toggle__thumb" aria-hidden="true" />
    </button>
  );
}
