import type { ReactNode } from 'react';
import { DISCLAIMER } from '../components/Layout';
import { External, PageHeader } from '../components/ui';
import { usePageTitle } from '../lib/format';

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id}>
      <h2 className="mb-3 text-2xl font-bold tracking-tight">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function About() {
  usePageTitle('About, privacy and disclaimer');
  return (
    <>
      <PageHeader title="About NyayaSetu">An academic project to make legal information and free legal aid easier to find.</PageHeader>
      <div className="shell py-10">
        <div className="max-w-[68ch] space-y-10 text-[1.0625rem] leading-relaxed">
          <Block id="about" title="What this is">
            <p>The name joins two words: nyaya, meaning justice, and setu, meaning bridge. The site brings together contact details for Legal Services Authorities and plain-language guides to common rights.</p>
            <p>It is a prototype. It is not run by, or connected to, NALSA or any government body.</p>
          </Block>
          <Block id="sources" title="Where the information comes from">
            <p>Records marked “Verified contact” were read from an official website, which each record links to along with the date it was checked. Records marked “Demo record, not real” are invented to show how the directory works.</p>
            <p>Rights guides refer to the Constitution, central Acts and official publications. Laws change, so check <External href="https://www.indiacode.nic.in/">India Code</External> or ask a lawyer before you rely on a provision.</p>
          </Block>
          <Block id="disclaimer" title="Disclaimer">
            <p>{DISCLAIMER}</p>
            <p>Using this site, or sending a request through it, does not create a lawyer and client relationship.</p>
          </Block>
          <Block id="privacy" title="Privacy notice">
            <p>If you submit a request, we store your name, email, phone number, state, district, preferred contact method and what you wrote about your issue. It is saved in a database on the computer running this prototype, where the administrator can read, update and delete it.</p>
            <p>Nothing is sent to any legal authority, lawyer or outside service. The site does not use advertising or tracking. A cookie is set only when an administrator logs in.</p>
            <p>Do not submit passwords, OTPs, bank or card details, Aadhaar numbers, or anything else that is not needed to describe your issue.</p>
          </Block>
        </div>
      </div>
    </>
  );
}
