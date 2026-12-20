import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import './Button.scss';

export type ButtonVariant = 'solid' | 'line' | 'quiet' | 'light' | 'quiet-light';
export type ButtonSize = 'default' | 'compact';

export function buttonClassName({
  variant = 'solid',
  size = 'default',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return ['button', `button--${variant}`, size === 'compact' && 'button--compact', className]
    .filter(Boolean)
    .join(' ');
}

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

type ButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> & { href: string };
type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & { href?: undefined };

/** Pill button. Renders `<a>` when `href` is given, otherwise `<button type="button">`. */
export function Button(props: ButtonAsLink | ButtonAsButton) {
  if (props.href !== undefined) {
    const { variant, size, className, children, ...anchor } = props;
    return (
      <a className={buttonClassName({ variant, size, className })} {...anchor}>
        {children}
      </a>
    );
  }
  const { variant, size, className, children, type = 'button', ...button } = props;
  return (
    <button type={type} className={buttonClassName({ variant, size, className })} {...button}>
      {children}
    </button>
  );
}
