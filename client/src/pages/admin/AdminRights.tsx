import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Checkbox, FormErrors, TextArea, TextField } from '../../components/form';
import { Button, ButtonLink, EmptyState, Load, Notice } from '../../components/ui';
import { api, ApiError, toApiError, useApi } from '../../lib/api';
import { formatDate, usePageTitle } from '../../lib/format';
import type { Right, RightSummary } from '../../lib/types';
import { AdminHeading, ConfirmDelete } from './Admin';

export function AdminRights() {
  usePageTitle('Manage rights guides');
  const state = useApi<RightSummary[]>('/admin/rights');
  const saved = (useLocation().state as { message?: string } | null)?.message;
  const [message, setMessage] = useState(saved);
  const [error, setError] = useState<ApiError>();
  const [target, setTarget] = useState<RightSummary>();

  async function remove(right: RightSummary) {
    setError(undefined);
    setMessage(undefined);
    try {
      await api(`/admin/rights/${right.id}`, { method: 'DELETE' });
      setMessage(`“${right.title}” deleted.`);
      state.reload();
    } catch (caught) {
      setError(toApiError(caught));
    } finally {
      setTarget(undefined);
    }
  }

  return (
    <>
      <AdminHeading title="Rights guides" action={<ButtonLink to="/admin/rights/new" variant="positive">Add a guide</ButtonLink>} />
      <div className="mb-6 space-y-3 empty:hidden">
        {message && <Notice tone="success">{message}</Notice>}
        {error && <Notice tone="error">{error.message}</Notice>}
      </div>
      <Load state={state}>
        {(rights) => rights.length === 0 ? <EmptyState title="No guides yet">Add the first rights guide to publish it on the website.</EmptyState> : (
          <ul className="divide-y divide-line border border-line bg-white">
            {rights.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
                <div className="min-w-0 flex-1 basis-72">
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-sm text-muted">Last reviewed {formatDate(r.reviewedOn)}</p>
                </div>
                <span className={`rounded-sm px-2 py-0.5 text-sm font-semibold ${r.isPublished ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>{r.isPublished ? 'Published' : 'Draft'}</span>
                <div className="flex gap-5">
                  {r.isPublished && <Link className="link" to={`/know-your-rights/${r.slug}`} aria-label={`View ${r.title}`}>View</Link>}
                  <Link className="link" to={`/admin/rights/${r.id}`} aria-label={`Edit ${r.title}`}>Edit</Link>
                  <button type="button" className="font-medium text-red-700 underline underline-offset-4" aria-label={`Delete ${r.title}`} onClick={() => setTarget(r)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Load>
      {target && <ConfirmDelete what={`“${target.title}”`} onCancel={() => setTarget(undefined)} onConfirm={() => remove(target)} />}
    </>
  );
}

export function RightEditor() {
  const { id = 'new' } = useParams();
  const isNew = id === 'new';
  usePageTitle(isNew ? 'Add a guide' : 'Edit guide');
  const state = useApi<Right>(isNew ? null : `/admin/rights/${id}`);
  return (
    <>
      <AdminHeading title={isNew ? 'Add a rights guide' : 'Edit rights guide'} />
      {isNew ? <RightForm /> : <Load state={state}>{(right) => <RightForm key={right.id} right={right} />}</Load>}
    </>
  );
}

const LABELS: Record<string, string> = {
  title: 'Title', slug: 'Web address name', summary: 'Summary', explanation: 'Simple explanation', whyItMatters: 'Why it matters',
  provisions: 'Legal provisions', examples: 'Practical examples', actions: 'What a citizen can do', assistance: 'Where to seek assistance', sources: 'Official references',
};

const toLines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);
const slugify = (text: string) => text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Reads "left | right" lines, reporting any line that is missing a part. */
function toPairs(text: string, field: string, example: string): [string, string][] {
  return toLines(text).map((line, i) => {
    const split = line.indexOf('|');
    const pair: [string, string] = [line.slice(0, split).trim(), line.slice(split + 1).trim()];
    if (split < 0 || !pair[0] || !pair[1]) {
      throw new ApiError(400, 'Please check the highlighted fields and try again.', { [field]: `Line ${i + 1} needs two parts separated by |, for example: ${example}` });
    }
    return pair;
  });
}

function RightForm({ right }: { right?: Right }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: right?.title ?? '', slug: right?.slug ?? '', summary: right?.summary ?? '', explanation: right?.explanation ?? '', whyItMatters: right?.whyItMatters ?? '',
    provisions: right?.provisions.map((p) => `${p.law} | ${p.detail}`).join('\n') ?? '',
    examples: right?.examples.join('\n') ?? '', actions: right?.actions.join('\n') ?? '', assistance: right?.assistance.join('\n') ?? '',
    sources: right?.sources.map((s) => `${s.label} | ${s.url}`).join('\n') ?? '',
  });
  const [isFeatured, setFeatured] = useState(right?.isFeatured ?? false);
  const [isPublished, setPublished] = useState(right?.isPublished ?? false);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);

  // List errors arrive as "sources.0.url"; show them under the whole field.
  const errorFor = (key: string) => Object.entries(error?.fields ?? {}).find(([path]) => path.split('.')[0] === key)?.[1];
  const bind = (key: keyof typeof form) => ({
    id: key, label: LABELS[key]!, value: form[key], error: errorFor(key),
    onChange: (event: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: event.target.value })),
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setBusy(true);
    try {
      const body = {
        ...form,
        provisions: toPairs(form.provisions, 'provisions', 'Constitution, Article 14 | Equality before the law').map(([law, detail]) => ({ law, detail })),
        examples: toLines(form.examples), actions: toLines(form.actions), assistance: toLines(form.assistance),
        sources: toPairs(form.sources, 'sources', 'India Code | https://www.indiacode.nic.in/').map(([label, url]) => ({ label, url })),
        isFeatured, isPublished,
      };
      const saved = await api<Right>(right ? `/admin/rights/${right.id}` : '/admin/rights', { method: right ? 'PUT' : 'POST', body });
      navigate('/admin/rights', { state: { message: `“${saved.title}” saved${saved.isPublished ? ' and published' : ' as a draft'}.` } });
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-6 border border-line bg-white p-5 sm:p-8">
      <FormErrors error={error} labels={LABELS} />
      <TextField {...bind('title')} onBlur={() => { if (!form.slug) setForm((f) => ({ ...f, slug: slugify(f.title) })); }} />
      <TextField {...bind('slug')} hint="The last part of the page address, for example right-to-equality." />
      <TextArea {...bind('summary')} rows={2} />
      <TextArea {...bind('explanation')} rows={7} hint="Leave a blank line between paragraphs." />
      <TextArea {...bind('whyItMatters')} rows={4} />
      <TextArea {...bind('provisions')} rows={6} optional hint="One per line: law | what it says. Include only provisions you have verified." />
      <TextArea {...bind('examples')} rows={4} hint="One per line." />
      <TextArea {...bind('actions')} rows={4} hint="One per line." />
      <TextArea {...bind('assistance')} rows={4} hint="One per line." />
      <TextArea {...bind('sources')} rows={4} hint="One per line: name | web address" />
      <div className="space-y-4 border-t border-line pt-6">
        <Checkbox id="isPublished" checked={isPublished} onChange={setPublished}>Published on the website</Checkbox>
        <Checkbox id="isFeatured" checked={isFeatured} onChange={setFeatured}>Feature on the homepage</Checkbox>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="positive" disabled={busy}>{busy ? 'Saving…' : 'Save guide'}</Button>
        <ButtonLink to="/admin/rights" variant="secondary">Cancel</ButtonLink>
      </div>
    </form>
  );
}
