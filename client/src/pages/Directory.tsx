import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Select } from '../components/form';
import { ServiceItem } from '../components/ServiceItem';
import { Button, EmptyState, Load, PageHeader } from '../components/ui';
import { useApi } from '../lib/api';
import { usePageTitle } from '../lib/format';
import type { Lookups, RightSummary, ServicePage } from '../lib/types';

const FILTERS = ['q', 'state', 'district', 'category', 'type'] as const;
type Filter = (typeof FILTERS)[number];

export function Directory() {
  usePageTitle('Find legal aid');
  // The address bar holds the filters, so results can be shared and the back button works.
  const [params, setParams] = useSearchParams();
  const get = (key: Filter) => params.get(key) ?? '';
  const [text, setText] = useState(get('q'));
  const [showFilters, setShowFilters] = useState(false);
  const urlText = get('q');
  useEffect(() => setText(urlText), [urlText]);

  const lookups = useApi<Lookups>('/lookups');
  const query = new URLSearchParams(FILTERS.flatMap((key) => (get(key) ? [[key, get(key)]] : [])));
  const page = Math.max(1, Number(params.get('page')) || 1);
  const results = useApi<ServicePage>(`/services?${query}&page=${page}`);
  const guides = useApi<RightSummary[]>(urlText ? `/rights?q=${encodeURIComponent(urlText)}` : null);

  const update = (changes: Partial<Record<Filter, string>>) => {
    const next = new URLSearchParams(query);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  };
  const goTo = (target: number) => {
    const next = new URLSearchParams(query);
    if (target > 1) next.set('page', String(target));
    setParams(next);
    document.getElementById('results')?.scrollIntoView();
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    update({ q: text.trim() });
  };

  const districts = lookups.data?.districts.filter((d) => String(d.stateId) === get('state')) ?? [];
  const hasFilters = query.size > 0;

  return (
    <>
      <PageHeader title="Find legal aid">
        Search Legal Services Authorities, helplines and other organisations. If your district is not listed, call 15100 from anywhere in India.
      </PageHeader>
      <div className="shell grid gap-8 py-10 lg:grid-cols-[17rem_1fr] lg:gap-12">
        <aside>
          <form onSubmit={submit} role="search" className="space-y-5">
            <h2 className="sr-only">Search and filter</h2>
            <div>
              <label htmlFor="q" className="block font-semibold">Search</label>
              <p id="q-hint" className="mt-0.5 text-sm text-muted">Organisation, place or problem</p>
              <div className="mt-1.5 flex">
                <input id="q" type="search" aria-describedby="q-hint" className="control min-w-0 rounded-r-none border-r-0" value={text} onChange={(e) => setText(e.target.value)} />
                <Button type="submit" aria-label="Search" className="rounded-l-none px-3.5"><Search aria-hidden className="size-5" /></Button>
              </div>
            </div>
            <Button variant="secondary" className="w-full lg:hidden" aria-expanded={showFilters} aria-controls="filters" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal aria-hidden className="size-4" /> {showFilters ? 'Hide filters' : 'Filter by place or type'}
            </Button>
            <div id="filters" className={`space-y-5 ${showFilters ? '' : 'max-lg:hidden'}`}>
              <Select optional="unmarked" id="state" label="State or union territory" value={get('state')} onChange={(e) => update({ state: e.target.value, district: '' })}>
                <option value="">All</option>
                <option value="national">Services covering all India</option>
                {lookups.data?.states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
              <Select
                optional="unmarked"
                id="district"
                label="District"
                hint={!get('state') ? 'Choose a state first.' : districts.length === 0 && lookups.data ? 'No districts listed here yet.' : undefined}
                disabled={districts.length === 0}
                value={get('district')}
                onChange={(e) => update({ district: e.target.value })}
              >
                <option value="">All</option>
                {districts.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
              </Select>
              <Select optional="unmarked" id="category" label="Legal category" value={get('category')} onChange={(e) => update({ category: e.target.value })}>
                <option value="">All</option>
                {lookups.data?.categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </Select>
              <Select optional="unmarked" id="type" label="Service type" value={get('type')} onChange={(e) => update({ type: e.target.value })}>
                <option value="">All</option>
                {lookups.data?.serviceTypes.map((t) => <option key={t.id} value={t.slug}>{t.name}</option>)}
              </Select>
            </div>
            {hasFilters && <Button variant="secondary" className="w-full" onClick={() => setParams({})}>Clear all filters</Button>}
          </form>
        </aside>

        <section id="results" aria-label="Results" className="min-w-0">
          <Load state={results}>
            {(data) => {
              const pages = Math.ceil(data.total / data.pageSize);
              return (
                <>
                  <p role="status" className="mb-4 text-lg font-semibold text-navy-900">
                    {data.total === 1 ? '1 service found' : `${data.total} services found`}
                    {pages > 1 && <span className="font-normal text-muted">, page {data.page} of {pages}</span>}
                  </p>
                  {guides.data && guides.data.length > 0 && urlText && (
                    <div className="mb-6 rounded-sm bg-navy-50 p-4">
                      <p className="font-semibold">Rights guides that mention “{urlText}”</p>
                      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                        {guides.data.slice(0, 4).map((g) => <li key={g.id}><Link className="link" to={`/know-your-rights/${g.slug}`}>{g.title}</Link></li>)}
                      </ul>
                    </div>
                  )}
                  {data.items.length === 0 ? (
                    <EmptyState title="No services match these filters">
                      <p>Try fewer filters or a shorter search. You can also call the NALSA helpline on <a className="link" href="tel:15100">15100</a>, which covers every state and district.</p>
                      <Button variant="secondary" className="mt-4" onClick={() => setParams({})}>Clear all filters</Button>
                    </EmptyState>
                  ) : (
                    <div className="rules">
                      {data.items.map((s) => <ServiceItem key={s.id} service={s} categoryCount={lookups.data?.categories.length} />)}
                    </div>
                  )}
                  {pages > 1 && (
                    <nav aria-label="Result pages" className="mt-6 flex items-center justify-between gap-4">
                      <Button variant="secondary" disabled={data.page <= 1} onClick={() => goTo(data.page - 1)}>Previous</Button>
                      <span className="text-muted">Page {data.page} of {pages}</span>
                      <Button variant="secondary" disabled={data.page >= pages} onClick={() => goTo(data.page + 1)}>Next</Button>
                    </nav>
                  )}
                </>
              );
            }}
          </Load>
        </section>
      </div>
    </>
  );
}
