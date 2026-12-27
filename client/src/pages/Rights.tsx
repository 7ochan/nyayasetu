import { useState } from 'react';
import { useParams } from 'react-router';
import { Article, BulletList, type ArticleSection } from '../components/Article';
import { RightsList } from '../components/content';
import { ButtonLink, EmptyState, Load, PageHeader, Paragraphs, Sources } from '../components/ui';
import { useApi } from '../lib/api';
import { formatDate, usePageTitle } from '../lib/format';
import type { Right, RightSummary } from '../lib/types';
import { NotFound } from './NotFound';

export function Rights() {
  usePageTitle('Know your rights');
  const [q, setQ] = useState('');
  const state = useApi<RightSummary[]>(`/rights?q=${encodeURIComponent(q.trim())}`);
  return (
    <>
      <PageHeader title="Know your rights">Plain-language guides to common legal rights in India, with the laws behind them and what you can do.</PageHeader>
      <div className="shell space-y-8 py-10">
        <div className="max-w-md">
          <label htmlFor="rights-q" className="mb-1.5 block font-semibold">Search the guides</label>
          <input id="rights-q" type="search" className="control" placeholder="Arrest, refund, wages" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Load state={state}>
          {(articles) => articles.length > 0
            ? <RightsList articles={articles} />
            : <EmptyState title="No guides match your search">Try a different word, such as “arrest” or “refund”.</EmptyState>}
        </Load>
      </div>
    </>
  );
}

export function RightDetail() {
  const { slug = '' } = useParams();
  const state = useApi<Right>(`/rights/${encodeURIComponent(slug)}`);
  usePageTitle(state.data?.title ?? 'Know your rights');
  if (state.error?.status === 404) return <NotFound />;
  if (!state.data) return <div className="shell py-10"><Load state={state}>{() => null}</Load></div>;

  const right = state.data;
  const sections: ArticleSection[] = [
    { heading: 'In simple words', content: <Paragraphs text={right.explanation} /> },
    { heading: 'Why this matters', content: <Paragraphs text={right.whyItMatters} /> },
  ];
  if (right.provisions.length > 0) {
    sections.push({
      heading: 'What the law says',
      content: (
        <dl className="rules">
          {right.provisions.map((p) => (
            <div key={p.law + p.detail} className="py-3">
              <dt className="font-semibold">{p.law}</dt>
              <dd className="text-muted">{p.detail}</dd>
            </div>
          ))}
        </dl>
      ),
    });
  }
  sections.push(
    { heading: 'Practical examples', content: <BulletList items={right.examples} /> },
    { heading: 'What you can do', content: <BulletList items={right.actions} /> },
    {
      heading: 'Where to get help',
      content: <><BulletList items={right.assistance} /><ButtonLink to="/find-legal-aid">Find a legal aid office</ButtonLink></>,
    },
    { heading: 'Official references', content: <Sources items={right.sources} /> },
  );
  return (
    <Article
      back={['/know-your-rights', 'All rights guides']}
      title={right.title}
      summary={right.summary}
      meta={`Last reviewed ${formatDate(right.reviewedOn)}`}
      sections={sections}
    />
  );
}
