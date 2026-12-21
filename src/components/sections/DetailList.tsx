import { TrackedLink } from '@/components/ui/TrackedLink';
import type { OutboundDestination } from '@/lib/analytics/events';
import type { ProfessionalDetail } from '@/types/content';
import './DetailList.scss';

function destination(url: string): OutboundDestination {
  return new URL(url).hostname.replace(/^www\./, '') === 'github.com' ? 'github' : 'other';
}

/** One row: label + text, a wrapping list (several values) or one external link (`url`). */
export function DetailItem({ detail }: { detail: ProfessionalDetail }) {
  const [only] = detail.values;
  let value;
  if (detail.url) {
    value = (
      <TrackedLink
        href={detail.url}
        external
        className="detail-item__link"
        event={{
          name: 'outbound_click',
          params: { destination: destination(detail.url), placement: 'engineering' },
        }}
      >
        {detail.values.join(', ')}
      </TrackedLink>
    );
  } else if (detail.values.length === 1) {
    value = only;
  } else {
    value = (
      <ul className="detail-item__values">
        {detail.values.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return (
    <div className="detail-item">
      <dt className="detail-item__label meta">{detail.label}</dt>
      <dd className="detail-item__value">{value}</dd>
    </div>
  );
}

/** Semantic description list; row order = CMS reference order. */
export function DetailList({ details }: { details: readonly ProfessionalDetail[] }) {
  return (
    <dl className="detail-list">
      {details.map((detail) => (
        <DetailItem key={detail.id} detail={detail} />
      ))}
    </dl>
  );
}
