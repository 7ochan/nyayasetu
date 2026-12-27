import { Link, useParams } from 'react-router';
import { Article, BulletList, StepList } from '../components/Article';
import { External, Load, PageHeader, Sources } from '../components/ui';
import { useApi } from '../lib/api';
import { usePageTitle } from '../lib/format';
import type { Resource, ResourceKind, ResourceSummary } from '../lib/types';
import { NotFound } from './NotFound';

const GROUPS: [ResourceKind, string, string][] = [
  ['guide', 'Citizen guides', 'Step-by-step help with common legal tasks.'],
  ['article', 'Legal awareness articles', 'Short explanations of how legal aid and dispute settlement work.'],
  ['official_link', 'Official legal services', 'Government websites where you can apply, complain or look up a case.'],
  ['educational', 'Educational materials', 'Publications and legal texts for deeper reading.'],
];

export function Resources() {
  usePageTitle('Legal resources');
  const state = useApi<ResourceSummary[]>('/resources');
  return (
    <>
      <PageHeader title="Legal resources">Guides, articles and official links to help you take the next step.</PageHeader>
      <div className="shell py-10">
        <Load state={state}>
          {(resources) => (
            <div className="space-y-12">
              {GROUPS.map(([kind, title, intro]) => (
                <section key={kind} className="grid gap-x-12 gap-y-4 lg:grid-cols-[16rem_1fr]">
                  <div>
                    <h2 className="text-xl font-bold">{title}</h2>
                    <p className="mt-1 text-muted">{intro}</p>
                  </div>
                  <ul className="rules">
                    {resources.filter((r) => r.kind === kind).map((r) => (
                      <li key={r.id} className="py-4">
                        <p className="text-lg font-semibold">
                          {r.url ? <External href={r.url}>{r.title}</External> : <Link className="link" to={`/resources/${r.slug}`}>{r.title}</Link>}
                        </p>
                        <p className="mt-1">{r.summary}</p>
                        <p className="mt-1 text-sm text-muted">{r.sourceName}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </Load>
      </div>
    </>
  );
}

function BodySection({ section }: { section: Resource['body'][number] }) {
  return (
    <>
      {section.text && <p>{section.text}</p>}
      {section.steps && <StepList items={section.steps} />}
      {section.list && <BulletList items={section.list} />}
      {section.table && (
        <table className="w-full border-y border-line text-left text-base">
          <thead>
            <tr>{section.table.columns.map((c) => <th key={c} scope="col" className="border-b border-line-strong py-2 pr-4">{c}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {section.table.rows.map(([first, ...rest]) => (
              <tr key={first}>
                <th scope="row" className="py-2 pr-4 align-top font-normal">{first}</th>
                {rest.map((cell) => <td key={cell} className="py-2 pr-4 align-top tabular-nums">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export function ResourceDetail() {
  const { slug = '' } = useParams();
  const state = useApi<Resource>(`/resources/${encodeURIComponent(slug)}`);
  usePageTitle(state.data?.title ?? 'Legal resources');
  if (state.error?.status === 404) return <NotFound />;
  if (!state.data) return <div className="shell py-10"><Load state={state}>{() => null}</Load></div>;
  const { title, summary, sourceName, body, sources } = state.data;
  return (
    <Article
      back={['/resources', 'All legal resources']}
      title={title}
      summary={summary}
      meta={sourceName}
      sections={[
        ...body.map((section) => ({ heading: section.heading, content: <BodySection section={section} /> })),
        { heading: 'Official references', content: <Sources items={sources} /> },
      ]}
    />
  );
}
