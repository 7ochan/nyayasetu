import { FaqList } from '../components/content';
import { ButtonLink, Load, PageHeader } from '../components/ui';
import { useApi } from '../lib/api';
import { usePageTitle } from '../lib/format';
import type { Faq } from '../lib/types';

export function Faqs() {
  usePageTitle('FAQs');
  const state = useApi<Faq[]>('/faqs');
  return (
    <>
      <PageHeader title="Frequently asked questions">Answers about free legal aid in India, with links to the official sources.</PageHeader>
      <div className="shell max-w-4xl py-10">
        <Load state={state}>{(faqs) => <FaqList faqs={faqs} />}</Load>
        <h2 className="mt-12 text-xl font-bold">Still have a question?</h2>
        <p className="mt-2 text-muted">Call the NALSA helpline on <a className="link" href="tel:15100">15100</a>, or find an office near you.</p>
        <ButtonLink to="/find-legal-aid" className="mt-4">Find legal aid</ButtonLink>
      </div>
    </>
  );
}
