import { AlertCircle, CheckCircle2, ExternalLink, Info } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import type { ApiState } from '../lib/api';
import type { SourceLink } from '../lib/types';

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-sm border px-4 py-2.5 text-base font-semibold whitespace-nowrap transition-colors disabled:opacity-60';
const buttonStyles = {
  primary: 'border-navy-900 bg-navy-900 text-white hover:bg-navy-700 hover:border-navy-700',
  positive: 'border-green-700 bg-green-700 text-white hover:bg-green-800 hover:border-green-800',
  secondary: 'border-line-strong bg-white text-navy-900 hover:bg-navy-50',
  danger: 'border-red-700 bg-white text-red-700 hover:bg-red-50',
};
type Variant = keyof typeof buttonStyles;

export const buttonClass = (variant: Variant = 'primary', extra = '') => `${buttonBase} ${buttonStyles[variant]} ${extra}`;

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({ to, variant = 'primary', className = '', children }: { to: string; variant?: Variant; className?: string; children: ReactNode }) {
  return <Link to={to} className={buttonClass(variant, className)}>{children}</Link>;
}

export function External({ href, children, className = 'link' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <ExternalLink aria-hidden className="ml-1 inline size-3.5 align-[-1px]" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

const noticeStyles = {
  info: ['border-navy-700 bg-navy-50', Info, 'text-navy-700'],
  success: ['border-green-700 bg-green-50', CheckCircle2, 'text-green-700'],
  error: ['border-red-700 bg-red-50', AlertCircle, 'text-red-700'],
} as const;

export function Notice({ tone = 'info', title, children }: { tone?: keyof typeof noticeStyles; title?: string; children?: ReactNode }) {
  const [box, Icon, iconColor] = noticeStyles[tone];
  return (
    <div role={tone === 'error' ? 'alert' : tone === 'success' ? 'status' : undefined} className={`flex gap-3 rounded-sm border p-4 ${box}`}>
      <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${iconColor}`} />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-ink">{children}</div>}
      </div>
    </div>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className="space-y-4 py-6">
      <span className="sr-only">{label}…</span>
      {[90, 70, 80].map((width) => (
        <div key={width} aria-hidden className="space-y-2 motion-safe:animate-pulse">
          <div className="h-5 rounded-sm bg-navy-100" style={{ width: `${width / 2}%` }} />
          <div className="h-4 rounded-sm bg-paper" style={{ width: `${width}%` }} />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-sm border border-line bg-paper px-6 py-10">
      <p className="text-lg font-semibold text-navy-900">{title}</p>
      {children && <div className="mt-2 max-w-prose text-muted">{children}</div>}
    </div>
  );
}

/** Shows loading, error with retry, or the loaded content. Every API-backed view goes through this. */
export function Load<T>({ state, children }: { state: ApiState<T>; children: (data: T) => ReactNode }) {
  if (state.error) {
    return (
      <Notice tone="error" title="This could not be loaded">
        <p>{state.error.message}</p>
        <Button variant="secondary" className="mt-3" onClick={state.reload}>Try again</Button>
      </Notice>
    );
  }
  if (state.data === undefined) return <Loading />;
  return <div aria-busy={state.loading} className={state.loading ? 'opacity-60' : undefined}>{children(state.data)}</div>;
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-paper">
      <div className="shell py-9 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {children && <div className="mt-3 max-w-2xl text-lg text-muted">{children}</div>}
      </div>
    </div>
  );
}

export function Paragraphs({ text }: { text: string }) {
  return text.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>);
}

export function Sources({ items }: { items: SourceLink[] }) {
  return (
    <ul className="space-y-2">
      {items.map((source) => <li key={source.label}><External href={source.url}>{source.label}</External></li>)}
    </ul>
  );
}
