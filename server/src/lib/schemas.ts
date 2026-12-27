import { z } from 'zod';

const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

const blankToNull = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? null : value);
const optional = <S extends z.ZodType>(schema: S) => z.preprocess(blankToNull, schema.nullish().transform((v) => v ?? null));

const httpUrl = (label: string) =>
  z.url({ protocol: /^https?$/, error: `${label} must be a full web address starting with http:// or https://` }).max(500);
const email = z.email('Enter a valid email address, for example name@example.com.').max(200);
const id = (label: string) => z.coerce.number({ error: `${label} is required.` }).int().positive(`${label} is required.`);

export const loginSchema = z.object({
  email: text('Email', 1, 200),
  password: z.string({ error: 'Password is required.' }).min(1, 'Password is required.').max(200),
});

export const REQUEST_STATUSES = ['new', 'in_review', 'referred', 'closed'] as const;

export const requestSchema = z.object({
  fullName: text('Full name', 2, 100),
  email: z.string({ error: 'Email is required.' }).trim().min(1, 'Email is required.').pipe(email),
  phone: z
    .string({ error: 'Phone number is required.' })
    .trim()
    .min(1, 'Phone number is required.')
    .transform((value) => value.replace(/[\s-]/g, '').replace(/^(\+91|0)/, ''))
    .pipe(z.string().regex(/^[1-9]\d{9}$/, 'Enter a 10-digit Indian phone number, including the STD code for landlines.')),
  stateId: id('State'),
  district: text('District', 2, 100),
  categoryId: id('Legal category'),
  description: text('Description', 20, 3000),
  preferredContact: z.enum(['phone', 'email', 'sms'], { error: 'Choose how you would like to be contacted.' }),
  consent: z.literal(true, { error: 'Please confirm you have read the privacy notice.' }),
});

export const requestUpdateSchema = z.object({
  status: z.enum(REQUEST_STATUSES, { error: 'Choose a valid status.' }),
  adminNotes: z.string().trim().max(2000, 'Notes must be 2000 characters or fewer.').default(''),
});

export const requestListSchema = z.object({
  status: z.enum(REQUEST_STATUSES).optional().catch(undefined),
});

export const serviceListSchema = z.object({
  q: z.string().trim().max(100).catch('').default(''),
  /** A state id, or "national" for services covering the whole country. */
  state: z.union([z.literal('national'), z.coerce.number().int().positive()]).optional().catch(undefined),
  district: z.string().trim().max(100).optional().catch(undefined),
  category: z.string().trim().max(60).optional().catch(undefined),
  type: z.string().trim().max(60).optional().catch(undefined),
  featured: z.literal('true').optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).catch(10).default(10),
});

export const serviceSchema = z
  .object({
    name: text('Name', 3, 200),
    typeId: id('Service type'),
    stateId: optional(z.coerce.number().int().positive()),
    district: optional(z.string().trim().max(100)),
    address: optional(z.string().trim().max(500)),
    phone: optional(z.string().trim().max(200).regex(/^[+\d][\d\s\-/,()+]*$/, 'Use digits, spaces, hyphens and slashes only.')),
    email: optional(z.string().trim().pipe(email)),
    website: optional(httpUrl('Website')),
    description: text('Description', 10, 1000),
    categoryIds: z.array(z.coerce.number().int().positive()).min(1, 'Choose at least one legal category.').max(30),
    isVerified: z.boolean().default(false),
    sourceUrl: optional(httpUrl('Official source')),
    isFeatured: z.boolean().default(false),
  })
  .refine((s) => !s.isVerified || s.sourceUrl, {
    path: ['sourceUrl'],
    error: 'A verified record needs the official page its details were checked against.',
  })
  .refine((s) => !s.district || s.stateId, { path: ['stateId'], error: 'Choose the state this district is in.' });

const lines = (label: string) =>
  z.array(z.string().trim().min(1).max(1000)).min(1, `Add at least one entry under ${label}.`).max(20);
const link = z.object({ label: text('Reference name', 2, 200), url: httpUrl('Reference link') });

export const rightsSchema = z.object({
  title: text('Title', 3, 150),
  slug: z
    .string({ error: 'Web address name is required.' })
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens, for example right-to-equality.')
    .max(100),
  summary: text('Summary', 10, 300),
  explanation: text('Explanation', 20, 5000),
  whyItMatters: text('Why it matters', 20, 3000),
  provisions: z.array(z.object({ law: text('Law', 2, 200), detail: text('Detail', 5, 1000) })).max(20),
  examples: lines('practical examples'),
  actions: lines('what you can do'),
  assistance: lines('where to seek assistance'),
  sources: z.array(link).min(1, 'Add at least one official reference.').max(20),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
});
