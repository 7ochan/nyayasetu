import { ButtonLink, PageHeader } from '../components/ui';
import { usePageTitle } from '../lib/format';

export function NotFound() {
  usePageTitle('Page not found');
  return (
    <>
      <PageHeader title="Page not found">The address may be mistyped, or the page may have moved.</PageHeader>
      <div className="shell flex flex-wrap gap-3 py-10">
        <ButtonLink to="/">Go to the homepage</ButtonLink>
        <ButtonLink to="/find-legal-aid" variant="secondary">Find legal aid</ButtonLink>
      </div>
    </>
  );
}
