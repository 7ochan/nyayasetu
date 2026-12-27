const NALSA_FAQ = { label: 'NALSA: Frequently asked questions', url: 'https://nalsa.gov.in/faqs/' };
const NALSA_CONTACT = { label: 'NALSA: Contact details', url: 'https://nalsa.gov.in/contact-us/' };
const LSA_ACT = { label: 'NALSA: Legal Services Authorities Act, 1987', url: 'https://nalsa.gov.in/the-legal-services-authorities-act-1987/' };

export const faqs = [
  {
    question: 'What is free legal aid?',
    answer:
      'Free legal aid means getting legal help without paying for it when you qualify under the law. It can include a lawyer to represent you, help with drafting legal documents, and payment of court fees and other case expenses in appropriate cases. It is provided by Legal Services Authorities set up under the Legal Services Authorities Act, 1987.',
    sources: [NALSA_FAQ, LSA_ACT],
    featured: true,
  },
  {
    question: 'Who is eligible for free legal aid in India?',
    answer:
      'Section 12 of the Legal Services Authorities Act covers women and children; members of a Scheduled Caste or Scheduled Tribe; persons with disabilities; industrial workmen; people in custody; victims of trafficking or begar (forced labour); victims of mass disaster, ethnic violence, caste atrocity, flood, drought, earthquake or industrial disaster; and people whose annual income is below the limit set by their State.\n\nYou need to fit only one of these groups. The office must also be satisfied that you have a genuine case to bring or defend.',
    sources: [LSA_ACT, NALSA_FAQ],
    featured: true,
  },
  {
    question: 'Can women receive free legal assistance?',
    answer:
      'Yes. Section 12(c) of the Legal Services Authorities Act lists “a woman or a child” as entitled to legal services. The income limit is a separate ground, so a woman does not have to show that her income is low.',
    sources: [LSA_ACT, NALSA_FAQ],
    featured: true,
  },
  {
    question: 'What should I do if I cannot afford a lawyer?',
    answer:
      'Call the NALSA helpline on 15100, or go to the front office of your nearest Legal Services Authority. If you are being tried for an offence and cannot afford a lawyer, tell the judge. Section 341 of the Bharatiya Nagarik Suraksha Sanhita, 2023 provides for the court to assign an advocate at the State’s expense.',
    sources: [NALSA_FAQ, { label: 'India Code: Bharatiya Nagarik Suraksha Sanhita, 2023', url: 'https://www.indiacode.nic.in/' }],
    featured: true,
  },
  {
    question: 'How can I contact a Legal Services Authority?',
    answer:
      'Call 15100, the toll-free NALSA helpline, from anywhere in India. You can also visit in person, write by post, email nalsa-dla@nic.in, or apply through NALSA’s online portal. State and district offices with phone numbers are listed on the Find Legal Aid page.',
    sources: [NALSA_CONTACT, NALSA_FAQ],
    featured: false,
  },
  {
    question: 'How do I find a legal aid office?',
    answer:
      'District Legal Services Authorities work from the district court, and Taluka Legal Services Committees from the taluka court premises. Choose your state and district on the Find Legal Aid page. If your district is not listed yet, contact your State Legal Services Authority or call 15100.',
    sources: [NALSA_FAQ],
    featured: false,
  },
  {
    question: 'How do I request legal assistance?',
    answer:
      'For official legal aid, apply to a Legal Services Authority in writing, on its form or online. If you cannot write, you can apply orally and an officer or paralegal volunteer will help. There is no charge for the form.\n\nThe request form on NyayaSetu is part of an academic prototype. It records your request in this demonstration system only. It does not send an application to any authority or connect you to a lawyer.',
    sources: [{ label: 'NALSA: Legal aid', url: 'https://nalsa.gov.in/legal-aid/' }, NALSA_FAQ],
    featured: true,
  },
  {
    question: 'Is there an income limit?',
    answer:
      'Only for people applying on the ground of income. Each State sets its own limit for cases outside the Supreme Court, and for Supreme Court cases it is ₹5 lakh a year. Women, children, SC and ST members, persons with disabilities and the other groups in Section 12 qualify whatever they earn. See the income limits guide under Legal Resources.',
    sources: [NALSA_FAQ, { label: 'Supreme Court Legal Services Committee: Entitlement', url: 'https://sclsc.gov.in/legal-services/Entitlement' }],
    featured: false,
  },
  {
    question: 'Can legal aid be refused or withdrawn?',
    answer:
      'Yes. It can be refused if you do not fall within Section 12. It can be withdrawn if, for example, you applied on the ground of income and are found to have enough means, or if you obtained it by misrepresentation.',
    sources: [NALSA_FAQ],
    featured: false,
  },
  {
    question: 'Does NyayaSetu give legal advice?',
    answer:
      'No. NyayaSetu is an educational legal awareness and legal aid discovery platform. It does not provide legal advice or replace consultation with a qualified legal professional.',
    sources: [],
    featured: false,
  },
];

const PIB_HELPLINES = 'https://pib.gov.in/PressReleasePage.aspx?PRID=2116557';

export const helplines = [
  { number: '15100', name: 'NALSA legal aid helpline', description: 'Free legal aid, anywhere in India. Toll-free.', source: 'https://nalsa.gov.in/' },
  { number: '112', name: 'Emergency response', description: 'One number for all emergencies, including police.', source: PIB_HELPLINES },
  { number: '181', name: 'Women helpline', description: 'Round-the-clock help and referrals for women.', source: PIB_HELPLINES },
  { number: '1098', name: 'Child helpline', description: 'Round-the-clock help for children in need or danger.', source: 'https://www.ncw.gov.in/other-useful-helplines/' },
  { number: '1930', name: 'Cyber fraud helpline', description: 'Report online financial fraud as soon as it happens.', source: 'https://cybercrime.gov.in/' },
  { number: '1915', name: 'National Consumer Helpline', description: 'Complaints about goods and services, 8 am to 8 pm.', source: 'https://consumerhelpline.gov.in/' },
];
