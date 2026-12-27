import { HelplineList } from '../components/content';
import { ServiceItem } from '../components/ServiceItem';
import { ButtonLink, Load, PageHeader } from '../components/ui';
import { useApi } from '../lib/api';
import { usePageTitle } from '../lib/format';
import type { Helpline, ServicePage } from '../lib/types';

export function Contact() {
  usePageTitle('Contact');
  const helplines = useApi<Helpline[]>('/helplines');
  const nalsa = useApi<ServicePage>('/services?type=nalsa');
  return (
    <>
      <PageHeader title="Helplines and contact">Use these official contacts to reach people who can help you.</PageHeader>
      <div className="shell grid gap-12 py-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 text-2xl font-bold tracking-tight">National helplines</h2>
          <Load state={helplines}>{(data) => <HelplineList helplines={data} />}</Load>
        </section>
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold tracking-tight">National office</h2>
            <Load state={nalsa}>{(data) => <div className="mt-4 rules">{data.items.map((s) => <ServiceItem key={s.id} service={s} />)}</div>}</Load>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-tight">State and district offices</h2>
            <p className="mt-2 text-muted">Search the directory by state and district for phone numbers and addresses.</p>
            <ButtonLink to="/find-legal-aid" className="mt-4">Search the directory</ButtonLink>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-tight">Contact NyayaSetu</h2>
            <p className="mt-2 text-muted">NyayaSetu is a student project with no office or phone line. You can try the request form to see how a legal aid request would be recorded and tracked.</p>
            <ButtonLink to="/request-assistance" variant="positive" className="mt-4">Open the request form</ButtonLink>
          </section>
        </div>
      </div>
    </>
  );
}
