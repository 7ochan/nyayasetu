import { useEffect } from 'react';
import type { RequestStatus } from './types';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
export const formatDate = (value: string) => dateFormat.format(new Date(value));
export const formatDateTime = (value: string) => dateTimeFormat.format(new Date(value));

export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'New',
  in_review: 'In review',
  referred: 'Referred',
  closed: 'Closed',
};

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | NyayaSetu` : 'NyayaSetu: Legal aid and citizen rights';
  }, [title]);
}
