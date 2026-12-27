import { Baby, Briefcase, Fingerprint, Gavel, Handshake, House, Landmark, Scale, ShoppingBag, Users, Venus, type LucideIcon } from 'lucide-react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router';
import type { Category, Faq, Helpline, RightSummary } from '../lib/types';
import { Paragraphs, Sources } from './ui';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  family: Users, women: Venus, children: Baby, labour: Briefcase, consumer: ShoppingBag,
  property: House, criminal: Gavel, cyber: Fingerprint, welfare: Landmark, discrimination: Handshake,
};

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
      {categories.map((category) => {
        const Icon = CATEGORY_ICONS[category.slug] ?? Scale;
        return (
          <li key={category.id} className="bg-white">
            <Link to={`/find-legal-aid?category=${category.slug}`} className="flex h-full gap-3 p-4 hover:bg-navy-50 lg:flex-col lg:p-5">
              <Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-navy-700" strokeWidth={1.75} />
              <span>
                <span className="block font-bold text-navy-900">{category.name}</span>
                <span className="mt-1 block text-sm text-muted">{category.description}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function RightsList({ articles }: { articles: RightSummary[] }) {
  return (
    <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-10">
      {articles.map((article) => (
        <li key={article.id} className="border-b border-line">
          <Link to={`/know-your-rights/${article.slug}`} className="group flex h-full items-start justify-between gap-4 py-5">
            <span>
              <span className="block text-lg font-bold text-navy-900 underline-offset-4 group-hover:underline">{article.title}</span>
              <span className="mt-1 block text-muted">{article.summary}</span>
            </span>
            <ArrowRight aria-hidden className="mt-1.5 size-5 shrink-0 text-navy-700" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="rules">
      {faqs.map((faq) => (
        <details key={faq.id} className="group">
          <summary className="flex list-none items-start justify-between gap-4 py-4 text-lg font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
            {faq.question}
            <ChevronDown aria-hidden className="mt-1 size-5 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="max-w-prose space-y-3 pb-6">
            <Paragraphs text={faq.answer} />
            {faq.sources.length > 0 && (
              <div className="text-sm">
                <p className="mb-1 font-semibold">Official references</p>
                <Sources items={faq.sources} />
              </div>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

export function HelplineList({ helplines, compact = false }: { helplines: Helpline[]; compact?: boolean }) {
  return (
    <ul className="rules">
      {helplines.map((line) => (
        <li key={line.id}>
          <a href={`tel:${line.number}`} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-3 py-3 hover:bg-navy-50">
            <span className="text-2xl font-extrabold text-navy-900 tabular-nums">{line.number}</span>
            <span>
              <span className="block font-semibold">{line.name}</span>
              {!compact && <span className="block text-sm text-muted">{line.description}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
