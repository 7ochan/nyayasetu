import { BadgeCheck, FlaskConical } from 'lucide-react';
import { formatDate } from '../lib/format';
import type { Service } from '../lib/types';
import { External } from './ui';

export function VerifiedLabel({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-sm bg-green-50 px-2 py-0.5 text-sm font-semibold text-green-800">
      <BadgeCheck aria-hidden className="size-4" /> Verified contact
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-sm bg-amber-50 px-2 py-0.5 text-sm font-semibold text-amber-800">
      <FlaskConical aria-hidden className="size-4" /> Demo record, not real
    </span>
  );
}

/** Numbers are stored as published, separated by commas and sometimes with a note, such as "1915 (8 am to 8 pm)". */
export function PhoneLinks({ value }: { value: string }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1">
      {value.split(',').map((entry) => {
        const [, number = entry, note = ''] = /^\s*([+\d][\d\s-]*\d)\s*(.*)$/.exec(entry) ?? [];
        return (
          <li key={entry}>
            <a href={`tel:${number.replace(/[\s-]/g, '')}`} className="link whitespace-nowrap">{number}</a>
            {note && <span className="text-muted"> {note}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function ServiceItem({ service, categoryCount }: { service: Service; categoryCount?: number }) {
  const place = [service.district, service.stateName ?? 'All India'].filter(Boolean).join(', ');
  const rows: [string, React.ReactNode][] = [];
  if (service.phone) rows.push(['Phone', <PhoneLinks value={service.phone} />]);
  if (service.email) {
    // Demo addresses go nowhere, so they are shown as plain text.
    rows.push(['Email', service.isVerified ? <a href={`mailto:${service.email}`} className="link break-all">{service.email}</a> : service.email]);
  }
  if (service.address) rows.push(['Address', service.address]);
  if (service.website) rows.push(['Website', <External href={service.website} className="link break-all">{service.website.replace(/^https?:\/\/(www\.)?|\/$/g, '')}</External>]);
  rows.push(['Helps with', categoryCount === service.categories.length ? 'All legal categories' : service.categories.map((c) => c.name).join(', ')]);

  return (
    <article className="py-6">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h3 className="text-lg leading-snug font-bold">{service.name}</h3>
        <VerifiedLabel verified={service.isVerified} />
      </div>
      <p className="mt-1 text-muted">{place}</p>
      <p className="mt-3 max-w-prose">{service.description}</p>
      <dl className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-[6.5rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-semibold max-sm:mt-1">{label}</dt>
            <dd className="min-w-0">{value}</dd>
          </div>
        ))}
      </dl>
      {service.isVerified && service.sourceUrl && service.verifiedOn && (
        <p className="mt-3 text-sm text-muted">
          Checked against the <External href={service.sourceUrl}>official source</External> on {formatDate(service.verifiedOn)}.
        </p>
      )}
    </article>
  );
}
