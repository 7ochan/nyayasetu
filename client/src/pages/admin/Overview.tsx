import { Link } from 'react-router';
import { EmptyState, Load } from '../../components/ui';
import { useApi } from '../../lib/api';
import { formatDateTime, STATUS_LABELS, usePageTitle } from '../../lib/format';
import type { Overview as OverviewData, RequestStatus } from '../../lib/types';
import { AdminHeading } from './Admin';
import { StatusLabel } from './AdminRequests';

export function Overview() {
  usePageTitle('Admin overview');
  const state = useApi<OverviewData>('/admin/overview');
  return (
    <>
      <AdminHeading title="Overview" />
      <Load state={state}>
        {(data) => {
          const totals: [string, number, string, string][] = [
            ['Legal aid records', data.services, `${data.verifiedServices} verified, ${data.services - data.verifiedServices} demo or unverified`, '/admin/directory'],
            ['Assistance requests', data.requests, `${data.requestsByStatus.new} new`, '/admin/requests'],
            ['Published rights guides', data.publishedRights, data.draftRights === 1 ? '1 draft' : `${data.draftRights} drafts`, '/admin/rights'],
          ];
          return (
            <div className="space-y-10">
              <dl className="grid gap-px border border-line bg-line sm:grid-cols-3">
                {totals.map(([label, value, note, to]) => (
                  <div key={label} className="bg-white p-5">
                    <dt className="font-semibold">{label}</dt>
                    <dd>
                      <span className="mt-1 block text-4xl font-extrabold text-navy-900 tabular-nums">{value}</span>
                      <span className="mt-1 block text-muted">{note}</span>
                      <Link to={to} className="link mt-3 inline-block">Manage</Link>
                    </dd>
                  </div>
                ))}
              </dl>
              <section>
                <h2 className="mb-3 text-xl font-bold">Requests by status</h2>
                <ul className="flex flex-wrap gap-x-8 gap-y-2">
                  {(Object.keys(STATUS_LABELS) as RequestStatus[]).map((status) => (
                    <li key={status}>
                      <Link to={`/admin/requests?status=${status}`} className="link">{STATUS_LABELS[status]}</Link>{' '}
                      <span className="font-bold tabular-nums">{data.requestsByStatus[status]}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h2 className="mb-3 text-xl font-bold">Latest requests</h2>
                {data.recentRequests.length === 0 ? (
                  <EmptyState title="No requests yet">Requests sent through the public form will appear here.</EmptyState>
                ) : (
                  <ul className="divide-y divide-line border border-line bg-white">
                    {data.recentRequests.map((r) => (
                      <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3.5">
                        <span className="min-w-0"><span className="font-semibold">{r.fullName}</span> <span className="text-muted">{r.categoryName}, {r.stateName}</span></span>
                        <span className="flex items-center gap-4 text-sm text-muted">{formatDateTime(r.createdAt)} <StatusLabel status={r.status} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          );
        }}
      </Load>
    </>
  );
}
