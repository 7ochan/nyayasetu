import { Search } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { CategoryGrid, FaqList, HelplineList, RightsList } from '../components/content';
import { ServiceItem } from '../components/ServiceItem';
import { Button, ButtonLink, Load } from '../components/ui';
import { useApi } from '../lib/api';
import { usePageTitle } from '../lib/format';
import type { Faq, Helpline, Lookups, RightSummary, ServicePage } from '../lib/types';

function Section({ title, intro, more, tinted, children }: { title: string; intro?: string; more?: [to: string, label: string]; tinted?: boolean; children: ReactNode }) {
  return (
    <section className={tinted ? 'border-y border-line bg-paper' : undefined}>
      <div className="shell py-12 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
            {intro && <p className="mt-2 max-w-2xl text-lg text-muted">{intro}</p>}
          </div>
          {more && <Link to={more[0]} className="link">{more[1]}</Link>}
        </div>
        {children}
      </div>
    </section>
  );
}

function HeroSearch({ lookups }: { lookups?: Lookups }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [state, setState] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (state) params.set('state', state);
    navigate(`/find-legal-aid?${params}`);
  };
  return (
    <form onSubmit={submit} role="search" className="mt-8 rounded-md bg-white p-4 text-ink sm:p-5">
      <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
        <div>
          <label htmlFor="hero-q" className="mb-1.5 block font-semibold">What do you need help with?</label>
          <input id="hero-q" type="search" className="control" placeholder="Unpaid salary, divorce, eviction" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div>
          <label htmlFor="hero-state" className="mb-1.5 block font-semibold">State</label>
          <select id="hero-state" className="control" value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">All states</option>
            {lookups?.states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>
      <Button type="submit" className="mt-4 w-full sm:w-auto"><Search aria-hidden className="size-4" /> Search legal aid</Button>
    </form>
  );
}

const STEPS = [
  ['Find an office or helpline', 'Search by state, district or the kind of problem you have.', '/find-legal-aid', 'Search the directory'],
  ['Understand your rights', 'Read short guides that explain the law and what you can do next.', '/know-your-rights', 'Read the guides'],
  ['Apply for legal aid', 'Contact a Legal Services Authority with your papers. Applying is free.', '/resources/how-to-apply-for-free-legal-aid', 'See how to apply'],
] as const;

export function Home() {
  usePageTitle();
  const lookups = useApi<Lookups>('/lookups');
  const helplines = useApi<Helpline[]>('/helplines');
  const rights = useApi<RightSummary[]>('/rights?featured=true');
  const services = useApi<ServicePage>('/services?featured=true&pageSize=4');
  const faqs = useApi<Faq[]>('/faqs?featured=true');

  return (
    <>
      <section className="on-navy bg-navy-900 text-white">
        <div className="shell grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.45fr_1fr] lg:gap-14">
          <div>
            <h1 className="max-w-xl text-4xl leading-[1.1] font-extrabold tracking-tight text-white sm:text-5xl">
              Find free legal aid and know your rights
            </h1>
            <p className="mt-5 max-w-xl text-lg text-navy-100">
              Many people in India are entitled to a free lawyer. NyayaSetu helps you find the office that can provide one, and explains the law in plain language.
            </p>
            <HeroSearch lookups={lookups.data} />
          </div>
          <div className="self-start rounded-md bg-white p-5 text-ink sm:p-6">
            <h2 className="mb-3 text-xl font-bold">Need help now?</h2>
            <Load state={helplines}>{(data) => <HelplineList helplines={data} compact />}</Load>
            <Link to="/contact" className="link mt-4 inline-block">What each helpline does</Link>
          </div>
        </div>
      </section>

      <Section title="Browse by problem" intro="Choose the closest match to see who can help.">
        <Load state={lookups}>{(data) => <CategoryGrid categories={data.categories} />}</Load>
      </Section>

      <Section title="How it works" tinted>
        <ol className="grid gap-8 md:grid-cols-3">
          {STEPS.map(([title, text, to, label], i) => (
            <li key={title} className="border-t-2 border-navy-900 pt-4">
              <p className="text-lg font-bold text-navy-900">{i + 1}. {title}</p>
              <p className="mt-2 text-muted">{text}</p>
              <Link to={to} className="link mt-3 inline-block">{label}</Link>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Know your rights" intro="Each guide covers the law, everyday examples and where to get help." more={['/know-your-rights', 'See all rights guides']}>
        <Load state={rights}>{(data) => <RightsList articles={data} />}</Load>
      </Section>

      <Section title="Legal aid services" intro="Contact details checked against official websites." more={['/find-legal-aid', 'See the full directory']} tinted>
        <Load state={services}>
          {(data) => (
            <div className="grid gap-x-12 border-t border-line lg:grid-cols-2">
              {data.items.map((service) => (
                <div key={service.id} className="border-b border-line">
                  <ServiceItem service={service} categoryCount={lookups.data?.categories.length} />
                </div>
              ))}
            </div>
          )}
        </Load>
      </Section>

      <Section title="Common questions" more={['/faqs', 'See all questions']}>
        <Load state={faqs}>{(data) => <FaqList faqs={data} />}</Load>
        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
          <ButtonLink to="/request-assistance" variant="positive">Request help</ButtonLink>
          <p className="text-muted">Tell us about your issue using the demonstration request form.</p>
        </div>
      </Section>
    </>
  );
}
