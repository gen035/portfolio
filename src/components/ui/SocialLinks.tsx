import type { OutboundPlacement } from '@/lib/analytics/events';
import type { SocialLink } from '@/types/content';
import { Icon } from './Icon';
import { TrackedLink } from './TrackedLink';
import './SocialLinks.scss';

/** External profile links; each click records `outbound_click` (after consent only). */
export function SocialLinks({
  links,
  placement,
  arrow = false,
  className,
}: {
  links: readonly SocialLink[];
  placement: OutboundPlacement;
  /** Show the ↗ glyph after each label (photography intro). */
  arrow?: boolean;
  className?: string;
}) {
  return (
    <ul className={['social-links', className].filter(Boolean).join(' ')}>
      {links.map((link) => (
        <li key={link.id}>
          <TrackedLink
            href={link.url}
            external
            className="social-links__link"
            event={{
              name: 'outbound_click',
              params: { destination: link.platform, placement },
            }}
          >
            {link.label}
            {arrow ? <Icon name="arrow-up-right" className="social-links__icon" /> : null}
          </TrackedLink>
        </li>
      ))}
    </ul>
  );
}
