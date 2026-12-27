import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Checkbox, FormErrors, Select, TextArea, TextField } from '../components/form';
import { Button, ButtonLink, Load, Notice, PageHeader } from '../components/ui';
import { api, ApiError, toApiError, useApi } from '../lib/api';
import { usePageTitle } from '../lib/format';
import type { Lookups } from '../lib/types';

const LABELS = {
  fullName: 'Full name', email: 'Email', phone: 'Phone number', stateId: 'State', district: 'District',
  categoryId: 'Legal category', description: 'Your issue', preferredContact: 'Preferred contact method', consent: 'Privacy notice',
};
const EMPTY = { fullName: '', email: '', phone: '', stateId: '', district: '', categoryId: '', description: '', preferredContact: '', consent: false };
type Form = typeof EMPTY;

/** Catches missing answers before sending. The server checks everything again, including formats. */
function findMissing(form: Form): ApiError | undefined {
  const fields: Record<string, string> = {};
  for (const key of ['fullName', 'email', 'phone', 'stateId', 'district', 'categoryId', 'preferredContact'] as const) {
    if (!form[key].trim()) fields[key] = `${LABELS[key]} is required.`;
  }
  if (form.description.trim().length < 20) fields.description = 'Describe your issue in at least 20 characters.';
  if (!form.consent) fields.consent = 'Please confirm you have read the privacy notice.';
  return Object.keys(fields).length ? new ApiError(400, 'Please check the highlighted fields and try again.', fields) : undefined;
}

export function RequestAssistance() {
  usePageTitle('Request legal assistance');
  const lookups = useApi<Lookups>('/lookups');
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<ApiError>();
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState<string>();

  const bind = (key: Exclude<keyof Form, 'consent'>) => ({
    id: key,
    label: LABELS[key],
    value: form[key],
    error: error?.fields[key],
    onChange: (event: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: event.target.value })),
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const missing = findMissing(form);
    setError(missing);
    if (missing) return;
    setSending(true);
    try {
      const result = await api<{ referenceCode: string }>('/requests', { method: 'POST', body: form });
      setReference(result.referenceCode);
      setForm(EMPTY);
      window.scrollTo(0, 0);
    } catch (caught) {
      setError(toApiError(caught));
    } finally {
      setSending(false);
    }
  }

  if (reference) {
    return (
      <>
        <PageHeader title="Your request has been saved" />
        <div className="shell max-w-3xl space-y-6 py-10">
          <Notice tone="success" title={`Reference number: ${reference}`}>
            Write this number down. It identifies your request in this prototype.
          </Notice>
          <div className="space-y-3 text-lg">
            <h2 className="text-2xl font-bold tracking-tight">What happens next</h2>
            <p>Your request is now visible in the NyayaSetu admin dashboard. It has not been sent to a lawyer or a Legal Services Authority.</p>
            <p>To apply for legal aid, call <a className="link" href="tel:15100">15100</a> or contact an office directly.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/find-legal-aid">Find a legal aid office</ButtonLink>
            <Button variant="secondary" onClick={() => setReference(undefined)}>Submit another request</Button>
          </div>
        </div>
      </>
    );
  }

  const districts = lookups.data?.districts.filter((d) => String(d.stateId) === form.stateId) ?? [];
  return (
    <>
      <PageHeader title="Request legal assistance">Tell us about your issue. All fields are required.</PageHeader>
      <div className="shell grid gap-10 py-10 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <Load state={lookups}>
          {(data) => (
            <form onSubmit={submit} noValidate className="max-w-2xl space-y-6">
              <FormErrors error={error} labels={{}} />
              <TextField {...bind('fullName')} autoComplete="name" maxLength={100} />
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField {...bind('email')} type="email" autoComplete="email" />
                <TextField {...bind('phone')} type="tel" autoComplete="tel" />
                <Select {...bind('stateId')} label="State or union territory">
                  <option value="">Choose</option>
                  {data.states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
                <TextField {...bind('district')} list="district-options" maxLength={100} />
                <datalist id="district-options">{districts.map((d) => <option key={d.name} value={d.name} />)}</datalist>
                <Select {...bind('categoryId')}>
                  <option value="">Choose</option>
                  {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
                <Select {...bind('preferredContact')}>
                  <option value="">Choose</option>
                  <option value="phone">Phone call</option>
                  <option value="sms">Text message</option>
                  <option value="email">Email</option>
                </Select>
              </div>
              <TextArea
                {...bind('description')}
                rows={6}
                maxLength={3000}
                hint="What happened, when, and what help you need. Leave out passwords, OTPs, bank details and Aadhaar numbers."
              />
              <Checkbox id="consent" checked={form.consent} error={error?.fields.consent} onChange={(consent) => setForm((f) => ({ ...f, consent }))}>
                I have read the <Link className="link" to="/about#privacy" target="_blank">privacy notice</Link> and agree to my details being stored in this prototype.
              </Checkbox>
              <Button type="submit" variant="positive" disabled={sending}>{sending ? 'Submitting…' : 'Submit request'}</Button>
            </form>
          )}
        </Load>
        <aside className="space-y-6">
          <Notice title="This does not get you a lawyer">
            Submitting this form does not connect you to a lawyer or apply for legal aid. For official help, call <a className="link" href="tel:15100">15100</a>.
          </Notice>
          <div>
            <h2 className="text-lg font-bold">Protect your information</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-muted">
              <li>Your details stay in this prototype’s database, where its administrator can read them.</li>
              <li>Do not include passwords, OTPs, bank or card details.</li>
              <li>Share only what is needed to understand your issue.</li>
            </ul>
          </div>
          <p>In danger right now? Call <a className="link" href="tel:112">112</a>.</p>
        </aside>
      </div>
    </>
  );
}
