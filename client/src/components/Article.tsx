import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { DISCLAIMER } from './Layout';
import { Notice } from './ui';

export interface ArticleSection {
  heading: string;
  content: ReactNode;
}
const anchor = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Shared reading layout for rights guides and resources. */
export function Article({ back, title, summary, meta, sections }: { back: [to: string, label: string]; title: string; summary: string; meta?: string; sections: ArticleSection[] }) {
  return (
    <article>
      <div className="border-b border-line bg-paper">
        <div className="shell py-9 sm:py-12">
          <Link to={back[0]} className="link inline-flex items-center gap-1.5"><ArrowLeft aria-hidden className="size-4" /> {back[1]}</Link>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{summary}</p>
          {meta && <p className="mt-3 text-sm text-muted">{meta}</p>}
        </div>
      </div>
      <div className="shell grid gap-10 py-10 lg:grid-cols-[1fr_16rem] lg:gap-16">
        <div className="max-w-[68ch] min-w-0 space-y-10 text-[1.0625rem] leading-relaxed">
          {sections.map(({ heading, content }) => (
            <section key={heading} id={anchor(heading)}>
              <h2 className="mb-3 text-2xl font-bold tracking-tight">{heading}</h2>
              <div className="space-y-4">{content}</div>
            </section>
          ))}
          <Notice title="This is general information">{DISCLAIMER}</Notice>
        </div>
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-6 border-l border-line pl-5">
            <p className="font-semibold">On this page</p>
            <ul className="mt-3 space-y-2.5">
              {sections.map(({ heading }) => (
                <li key={heading}><a href={`#${anchor(heading)}`} className="text-muted underline-offset-4 hover:text-navy-900 hover:underline">{heading}</a></li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </article>
  );
}

export const BulletList = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-2 pl-5 marker:text-navy-700">{items.map((item) => <li key={item}>{item}</li>)}</ul>
);
export const StepList = ({ items }: { items: string[] }) => (
  <ol className="list-decimal space-y-2.5 pl-6 marker:font-bold marker:text-navy-700">{items.map((item) => <li key={item} className="pl-1">{item}</li>)}</ol>
);
