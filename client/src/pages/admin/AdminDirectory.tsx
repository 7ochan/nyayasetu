import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { Checkbox, FormErrors, Select, TextArea, TextField } from '../../components/form';
import { VerifiedLabel } from '../../components/ServiceItem';
import { Button, ButtonLink, EmptyState, Load, Notice } from '../../components/ui';
import { api, toApiError, useApi, type ApiError } from '../../lib/api';
import { usePageTitle } from '../../lib/format';
import type { Lookups, Service, ServicePage } from '../../lib/types';
import { AdminHeading, ConfirmDelete } from './Admin';

export function AdminDirectory() {
  usePageTitle('Manage directory');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [text, setText] = useState(q);
  const state = useApi<ServicePage>(`/services?q=${encodeURIComponent(q)}&page=${page}&pageSize=20`);
  const saved = (useLocation().state as { message?: string } | null)?.message;
  const [message, setMessage] = useState(saved);
  const [error, setError] = useState<ApiError>();
  const [target, setTarget] = useState<Service>();
  const goTo = (next: number) => { setParams({ ...(q && { q }), page: String(next) }); window.scrollTo(0, 0); };

  async function remove(service: Service) {
    setError(undefined);
    setMessage(undefined);
    try {
      await api(`/admin/services/${service.id}`, { method: 'DELETE' });
      setMessage(`“${service.name}” deleted.`);
      state.reload();
    } catch (caught) {
      setError(toApiError(caught));
    } finally {
      setTarget(undefined);
    }
  }

  return (
    <>
      <AdminHeading title="Legal aid directory" action={<ButtonLink to="/admin/directory/new" variant="positive">Add a record</ButtonLink>} />
      <form role="search" className="mb-6 flex max-w-md" onSubmit={(e) => { e.preventDefault(); setParams(text.trim() ? { q: text.trim() } : {}); }}>
        <input type="search" aria-label="Search records" placeholder="Search by name, place or type" className="control min-w-0 rounded-r-none border-r-0" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" className="rounded-l-none">Search</Button>
      </form>
      <div className="mb-6 space-y-3 empty:hidden">
        {message && <Notice tone="success">{message}</Notice>}
        {error && <Notice tone="error">{error.message}</Notice>}
      </div>
      <Load state={state}>
        {(data) => {
          if (data.items.length === 0) return <EmptyState title="No records found">{page > 1 ? <Button variant="secondary" onClick={() => goTo(1)}>Back to first page</Button> : 'Try a different search, or add a new record.'}</EmptyState>;
          const pages = Math.ceil(data.total / data.pageSize);
          return (
            <>
              <ul className="divide-y divide-line border border-line bg-white">
                {data.items.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
                    <div className="min-w-0 flex-1 basis-72">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-sm text-muted">{[s.district, s.stateName ?? 'All India'].filter(Boolean).join(', ')}</p>
                    </div>
                    <VerifiedLabel verified={s.isVerified} />
                    <div className="flex gap-5">
                      <Link className="link" to={`/admin/directory/${s.id}`} aria-label={`Edit ${s.name}`}>Edit</Link>
                      <button type="button" className="font-medium text-red-700 underline underline-offset-4" aria-label={`Delete ${s.name}`} onClick={() => setTarget(s)}>Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
              {pages > 1 && (
                <nav aria-label="Record pages" className="mt-6 flex items-center justify-between">
                  <Button variant="secondary" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</Button>
                  <span className="text-muted">Page {page} of {pages}</span>
                  <Button variant="secondary" disabled={page >= pages} onClick={() => goTo(page + 1)}>Next</Button>
                </nav>
              )}
            </>
          );
        }}
      </Load>
      {target && <ConfirmDelete what={`“${target.name}”`} onCancel={() => setTarget(undefined)} onConfirm={() => remove(target)} />}
    </>
  );
}

export function ServiceEditor() {
  const { id = 'new' } = useParams();
  const isNew = id === 'new';
  usePageTitle(isNew ? 'Add a record' : 'Edit record');
  const lookups = useApi<Lookups>('/lookups');
  const service = useApi<Service>(isNew ? null : `/services/${id}`);
  return (
    <>
      <AdminHeading title={isNew ? 'Add a legal aid record' : 'Edit legal aid record'} />
      <Load state={lookups}>
        {(data) => isNew ? <ServiceForm lookups={data} /> : <Load state={service}>{(s) => <ServiceForm key={s.id} lookups={data} service={s} />}</Load>}
      </Load>
    </>
  );
}

const LABELS: Record<string, string> = {
  name: 'Name', typeId: 'Service type', stateId: 'State', district: 'District', address: 'Address', phone: 'Phone', email: 'Email',
  website: 'Website', description: 'Description', categoryIds: 'Legal categories', sourceUrl: 'Official source',
};

function ServiceForm({ lookups, service }: { lookups: Lookups; service?: Service }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: service?.name ?? '', typeId: String(service?.typeId ?? ''), stateId: String(service?.stateId ?? ''), district: service?.district ?? '',
    address: service?.address ?? '', phone: service?.phone ?? '', email: service?.email ?? '', website: service?.website ?? '',
    description: service?.description ?? '', sourceUrl: service?.sourceUrl ?? '',
  });
  const [categoryIds, setCategoryIds] = useState(service?.categories.map((c) => c.id) ?? []);
  const [isVerified, setVerified] = useState(service?.isVerified ?? false);
  const [isFeatured, setFeatured] = useState(service?.isFeatured ?? false);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);

  const bind = (key: keyof typeof form) => ({
    id: key, label: LABELS[key]!, value: form[key], error: error?.fields[key],
    onChange: (event: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: event.target.value })),
  });
  const allSelected = categoryIds.length === lookups.categories.length;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const saved = await api<Service>(service ? `/admin/services/${service.id}` : '/admin/services', {
        method: service ? 'PUT' : 'POST',
        body: { ...form, categoryIds, isVerified, isFeatured },
      });
      navigate('/admin/directory', { state: { message: `“${saved.name}” ${service ? 'updated' : 'added'}.` } });
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-6 border border-line bg-white p-5 sm:p-8">
      <FormErrors error={error} labels={LABELS} />
      <TextField {...bind('name')} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Select {...bind('typeId')}>
          <option value="">Choose</option>
          {lookups.serviceTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
        <Select {...bind('stateId')}>
          <option value="">All India</option>
          {lookups.states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <TextField {...bind('district')} optional />
        <TextField {...bind('phone')} optional hint="Separate numbers with commas." />
        <TextField {...bind('email')} type="email" optional />
        <TextField {...bind('website')} type="url" optional hint="Starts with https://" />
      </div>
      <TextArea {...bind('address')} rows={2} optional />
      <TextArea {...bind('description')} rows={3} />
      <fieldset id="categoryIds" tabIndex={-1}>
        <legend className="font-semibold">Legal categories</legend>
        <button type="button" className="link mt-1 text-sm" onClick={() => setCategoryIds(allSelected ? [] : lookups.categories.map((c) => c.id))}>
          {allSelected ? 'Clear all' : 'Select all'}
        </button>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {lookups.categories.map((c) => (
            <Checkbox key={c.id} id={`category-${c.id}`} checked={categoryIds.includes(c.id)} onChange={(on) => setCategoryIds((ids) => on ? [...ids, c.id] : ids.filter((x) => x !== c.id))}>{c.name}</Checkbox>
          ))}
        </div>
        {error?.fields.categoryIds && <p className="mt-2 text-sm font-semibold text-red-700">{error.fields.categoryIds}</p>}
      </fieldset>
      <div className="space-y-5 border-t border-line pt-6">
        <Checkbox id="isVerified" checked={isVerified} onChange={setVerified}>
          <span className="font-semibold">Verified contact</span>
          <span className="block text-muted">Tick only if you have checked every detail against an official page. Otherwise it is shown as a demo record.</span>
        </Checkbox>
        <TextField {...bind('sourceUrl')} type="url" optional={!isVerified} hint="The official page the details came from. Saving a verified record sets its checked date to today." />
        <Checkbox id="isFeatured" checked={isFeatured} onChange={setFeatured}>Feature on the homepage</Checkbox>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="positive" disabled={busy}>{busy ? 'Saving…' : 'Save record'}</Button>
        <ButtonLink to="/admin/directory" variant="secondary">Cancel</ButtonLink>
      </div>
    </form>
  );
}
