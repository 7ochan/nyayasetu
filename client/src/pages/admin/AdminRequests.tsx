import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Select, TextArea } from '../../components/form';
import { Button, EmptyState, Load, Notice } from '../../components/ui';
import { api, toApiError, useApi, type ApiError } from '../../lib/api';
import { formatDateTime, STATUS_LABELS, usePageTitle } from '../../lib/format';
import type { AssistanceRequest, RequestStatus } from '../../lib/types';
import { AdminHeading, ConfirmDelete } from './Admin';

const STATUS_STYLES: Record<RequestStatus, string> = {
  new: 'bg-navy-900 text-white',
  in_review: 'bg-amber-50 text-amber-800',
  referred: 'bg-green-50 text-green-800',
  closed: 'bg-navy-100 text-navy-900',
};
export const StatusLabel = ({ status }: { status: RequestStatus }) => (
  <span className={`rounded-sm px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}>{STATUS_LABELS[status]}</span>
);
const CONTACT_LABELS = { phone: 'Phone call', email: 'Email', sms: 'Text message' };
const statuses = Object.keys(STATUS_LABELS) as RequestStatus[];

export function AdminRequests() {
  usePageTitle('Assistance requests');
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const state = useApi<AssistanceRequest[]>(`/admin/requests${status ? `?status=${status}` : ''}`);
  const [message, setMessage] = useState<string>();
  const changed = (text: string) => { setMessage(text); state.reload(); };

  return (
    <>
      <AdminHeading title="Assistance requests" />
      <div className="mb-6 max-w-xs">
        <Select optional="unmarked" id="status-filter" label="Show" value={status} onChange={(e) => setParams(e.target.value ? { status: e.target.value } : {})}>
          <option value="">All requests</option>
          {statuses.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </Select>
      </div>
      {message && <div className="mb-6"><Notice tone="success">{message}</Notice></div>}
      <Load state={state}>
        {(requests) => requests.length === 0 ? (
          <EmptyState title={status ? 'No requests with this status' : 'No requests yet'}>Requests sent through the public form will appear here.</EmptyState>
        ) : (
          <ul className="divide-y divide-line border border-line bg-white">
            {requests.map((r) => <RequestRow key={r.id} request={r} onChanged={changed} />)}
          </ul>
        )}
      </Load>
    </>
  );
}

function RequestRow({ request: r, onChanged }: { request: AssistanceRequest; onChanged: (message: string) => void }) {
  const [status, setStatus] = useState(r.status);
  const [adminNotes, setNotes] = useState(r.adminNotes);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const attempt = async (work: () => Promise<unknown>, message: string) => {
    setBusy(true);
    setError(undefined);
    try {
      await work();
      onChanged(message);
    } catch (caught) {
      setError(toApiError(caught));
    } finally {
      setBusy(false);
      setDeleting(false);
    }
  };

  const details = [
    ['Email', <a className="link break-all" href={`mailto:${r.email}`}>{r.email}</a>],
    ['Phone', <a className="link" href={`tel:+91${r.phone}`}>{r.phone}</a>],
    ['Prefers', CONTACT_LABELS[r.preferredContact]],
    ['Location', `${r.district}, ${r.stateName}`],
    ['Last updated', formatDateTime(r.updatedAt)],
  ] as const;

  return (
    <li>
      <details>
        <summary className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-navy-50">
          <span className="min-w-0"><span className="font-semibold">{r.fullName}</span> <span className="text-muted">{r.categoryName}</span></span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span>{r.referenceCode}</span><span>{formatDateTime(r.createdAt)}</span><StatusLabel status={r.status} />
          </span>
        </summary>
        <div className="grid gap-8 border-t border-line px-5 py-6 lg:grid-cols-2">
          <div className="min-w-0 space-y-5">
            <p className="wrap-anywhere whitespace-pre-wrap">{r.description}</p>
            <dl className="grid grid-cols-[7rem_1fr] gap-y-2">
              {details.map(([label, value]) => <div key={label} className="contents"><dt className="font-semibold">{label}</dt><dd className="min-w-0">{value}</dd></div>)}
            </dl>
          </div>
          <form className="space-y-4" onSubmit={(event) => {
            event.preventDefault();
            void attempt(() => api(`/admin/requests/${r.id}`, { method: 'PATCH', body: { status, adminNotes } }), `Request ${r.referenceCode} updated.`);
          }}>
            {error && <Notice tone="error">{error.message}</Notice>}
            <Select id={`status-${r.id}`} label="Status" value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)}>
              {statuses.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </Select>
            <TextArea id={`notes-${r.id}`} label="Internal notes" optional rows={3} maxLength={2000} value={adminNotes} onChange={(e) => setNotes(e.target.value)} />
            <div className="flex flex-wrap justify-between gap-3">
              <Button type="submit" disabled={busy}>Save changes</Button>
              <Button variant="danger" disabled={busy} onClick={() => setDeleting(true)}>Delete request</Button>
            </div>
          </form>
        </div>
      </details>
      {deleting && (
        <ConfirmDelete
          what={`request ${r.referenceCode}`}
          onCancel={() => setDeleting(false)}
          onConfirm={() => attempt(() => api(`/admin/requests/${r.id}`, { method: 'DELETE' }), `Request ${r.referenceCode} deleted.`)}
        />
      )}
    </li>
  );
}
