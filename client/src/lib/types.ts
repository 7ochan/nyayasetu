export interface Lookups {
  states: { id: number; name: string; kind: 'state' | 'union_territory' }[];
  serviceTypes: { id: number; slug: string; name: string }[];
  categories: Category[];
  districts: { stateId: number; name: string }[];
}
export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
}

export interface Service {
  id: number;
  name: string;
  typeId: number;
  typeSlug: string;
  typeName: string;
  stateId: number | null;
  stateName: string | null;
  district: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  description: string;
  isVerified: boolean;
  sourceUrl: string | null;
  verifiedOn: string | null;
  isFeatured: boolean;
  updatedAt: string;
  categories: { id: number; slug: string; name: string }[];
}
export interface ServicePage {
  items: Service[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SourceLink {
  label: string;
  url: string;
}
export interface RightSummary {
  id: number;
  slug: string;
  title: string;
  summary: string;
  isFeatured: boolean;
  isPublished: boolean;
  reviewedOn: string;
  updatedAt: string;
}
export interface Right extends RightSummary {
  explanation: string;
  whyItMatters: string;
  provisions: { law: string; detail: string }[];
  examples: string[];
  actions: string[];
  assistance: string[];
  sources: SourceLink[];
}

export type ResourceKind = 'article' | 'guide' | 'official_link' | 'educational';
export interface ResourceSummary {
  id: number;
  slug: string;
  kind: ResourceKind;
  title: string;
  summary: string;
  url: string | null;
  sourceName: string;
}
export interface Resource extends ResourceSummary {
  body: {
    heading: string;
    text?: string;
    list?: string[];
    steps?: string[];
    table?: { columns: string[]; rows: string[][] };
  }[];
  sources: SourceLink[];
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  sources: SourceLink[];
}
export interface Helpline {
  id: number;
  number: string;
  name: string;
  description: string;
  sourceUrl: string;
}

export type RequestStatus = 'new' | 'in_review' | 'referred' | 'closed';
export interface AssistanceRequest {
  id: number;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  stateName: string;
  district: string;
  categoryName: string;
  description: string;
  preferredContact: 'phone' | 'email' | 'sms';
  status: RequestStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}
export interface Overview {
  services: number;
  verifiedServices: number;
  requests: number;
  requestsByStatus: Record<RequestStatus, number>;
  publishedRights: number;
  draftRights: number;
  recentRequests: AssistanceRequest[];
}
