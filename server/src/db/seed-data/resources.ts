export interface ResourceSection {
  heading: string;
  text?: string;
  list?: string[];
  /** Numbered when the order matters. */
  steps?: string[];
  table?: { columns: string[]; rows: string[][] };
}

export interface SeedResource {
  slug: string;
  kind: 'article' | 'guide' | 'official_link' | 'educational';
  title: string;
  summary: string;
  sourceName: string;
  url?: string;
  body?: ResourceSection[];
  sources?: { label: string; url: string }[];
}

const NALSA_FAQ = { label: 'NALSA: Frequently asked questions', url: 'https://nalsa.gov.in/faqs/' };
const NALSA_AID = { label: 'NALSA: Legal aid', url: 'https://nalsa.gov.in/legal-aid/' };
const PIB_BNSS = { label: 'Press Information Bureau: CrPC and BNSS compared (PDF)', url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/may/doc2024522337501.pdf' };

export const resources: SeedResource[] = [
  {
    slug: 'how-to-apply-for-free-legal-aid',
    kind: 'guide',
    title: 'How to apply for free legal aid',
    summary: 'Where to go, what to carry and what happens after you apply.',
    sourceName: 'NyayaSetu, based on NALSA guidance',
    body: [
      { heading: 'Before you apply', text: 'You need to belong to one of the groups in Section 12 of the Legal Services Authorities Act, 1987. Women, children, members of a Scheduled Caste or Scheduled Tribe, persons with disabilities, industrial workmen and people in custody qualify whatever they earn. Others can qualify if their income is below their State’s limit.' },
      {
        heading: 'How to apply',
        steps: [
          'Choose the right office. For a case in a taluka court, go to the Taluka Legal Services Committee. For a district court, go to the District Legal Services Authority.',
          'Apply in writing, on the office’s form, or online through NALSA. If you cannot write, apply orally and an officer or paralegal volunteer will help.',
          'Briefly explain your problem and why you need legal aid.',
          'Attach the documents that support your application.',
          'Keep a copy of the application and note its number or date.',
        ],
      },
      { heading: 'What to carry', list: ['Identity proof', 'Any court notice, FIR, agreement or other case papers', 'An affidavit of income, if you are applying on the ground of income', 'A caste or disability certificate, if you are applying on that ground'] },
      { heading: 'What it costs', text: 'Nothing. There is no charge for the application form or for submitting it.' },
      { heading: 'If you are refused', text: 'Ask for the reason. You may be able to correct a missing document, or qualify under a different group in Section 12. You can also call 15100 for guidance.' },
    ],
    sources: [NALSA_AID, NALSA_FAQ],
  },
  {
    slug: 'income-limits-by-state',
    kind: 'guide',
    title: 'Income limits for free legal aid, by state',
    summary: 'The annual income ceiling in each state and union territory, as listed by NALSA.',
    sourceName: 'NyayaSetu, based on NALSA guidance',
    body: [
      { heading: 'When the limit applies', text: 'These limits matter only if you are applying on the ground of income. Women, children, SC and ST members, persons with disabilities and the other groups in Section 12 are eligible whatever they earn. For cases before the Supreme Court, the limit is ₹5,00,000 a year.' },
      {
        heading: 'Annual income ceiling',
        table: {
          columns: ['State or union territory', 'Income limit per year'],
          rows: [
            ['Andaman and Nicobar Islands', '₹3,00,000'], ['Andhra Pradesh', '₹3,00,000'], ['Arunachal Pradesh', '₹1,00,000'],
            ['Assam', '₹3,00,000'], ['Bihar', '₹1,50,000'], ['Chandigarh', '₹3,00,000'], ['Chhattisgarh', '₹1,50,000'],
            ['Dadra and Nagar Haveli', '₹15,000'], ['Daman and Diu', '₹1,00,000'],
            ['Delhi', '₹3,00,000 (₹4,00,000 for senior citizens and transgender persons)'], ['Goa', '₹3,00,000'],
            ['Gujarat', '₹1,00,000'], ['Haryana', '₹3,00,000'], ['Himachal Pradesh', '₹3,00,000'],
            ['Jammu and Kashmir', '₹1,00,000'], ['Jharkhand', '₹3,00,000'], ['Karnataka', '₹3,00,000'], ['Kerala', '₹3,00,000'],
            ['Lakshadweep', '₹9,000'], ['Madhya Pradesh', '₹1,00,000'], ['Maharashtra', '₹3,00,000'], ['Manipur', '₹3,00,000'],
            ['Meghalaya', '₹1,00,000'], ['Mizoram', '₹25,000'], ['Nagaland', '₹1,00,000'], ['Odisha', '₹3,00,000'],
            ['Puducherry', '₹1,00,000'], ['Punjab', '₹3,00,000'], ['Rajasthan', '₹3,00,000'], ['Sikkim', '₹3,00,000'],
            ['Tamil Nadu', '₹3,00,000'], ['Telangana', '₹1,00,000'], ['Tripura', '₹1,50,000'], ['Uttar Pradesh', '₹1,00,000'],
            ['Uttarakhand', '₹3,00,000'], ['West Bengal', '₹1,00,000'],
          ],
        },
      },
      { heading: 'Check before you rely on it', text: 'States revise these limits. The figures were read from NALSA’s website on 27 December 2026, which does not list Ladakh separately. Confirm the current limit with your Legal Services Authority.' },
    ],
    sources: [NALSA_FAQ, { label: 'Supreme Court Legal Services Committee: Entitlement', url: 'https://sclsc.gov.in/legal-services/Entitlement' }],
  },
  {
    slug: 'how-to-file-an-fir',
    kind: 'guide',
    title: 'How to file an FIR, and what to do if it is refused',
    summary: 'Reporting a serious offence at any police station, and the next steps if the station will not register it.',
    sourceName: 'NyayaSetu, based on the BNSS, 2023',
    body: [
      { heading: 'What an FIR is', text: 'A First Information Report is the police record of information about a cognizable offence, which is a serious offence the police can investigate without a court’s permission. It usually marks the start of an investigation.' },
      {
        heading: 'Filing the report',
        steps: [
          'Go to any police station. Under section 173 of the BNSS, the offence does not have to have happened in that station’s area.',
          'Say what happened: when, where, who was involved and who saw it. You can also report electronically, but you must sign the record within three days.',
          'If you report orally, the officer must write it down and read it back to you. Check it before you sign.',
          'Ask for your copy. It is free.',
        ],
      },
      {
        heading: 'If the station refuses',
        steps: [
          'Send the substance of your information in writing to the Superintendent of Police.',
          'If that does not help, you can apply to a Magistrate.',
          'Keep proof of posting and copies of everything you send.',
        ],
      },
      { heading: 'Preliminary enquiry', text: 'For offences punishable with three years or more but less than seven years, the police may hold a preliminary enquiry before proceeding, with a senior officer’s permission. It must be completed within fourteen days.' },
    ],
    sources: [PIB_BNSS, { label: 'India Code (search for “Bharatiya Nagarik Suraksha Sanhita, 2023”)', url: 'https://www.indiacode.nic.in/' }],
  },
  {
    slug: 'understanding-lok-adalats',
    kind: 'article',
    title: 'Lok Adalats: settling a dispute without a trial',
    summary: 'How Lok Adalats work, what they cost and why their decisions are final.',
    sourceName: 'NyayaSetu, based on NALSA guidance',
    body: [
      { heading: 'What a Lok Adalat is', text: 'A Lok Adalat, or people’s court, is a forum where the two sides settle a dispute by agreement. It can take cases already pending in court and disputes that have not reached court yet. Lok Adalats have statutory status under the Legal Services Authorities Act, 1987.' },
      { heading: 'What it costs', text: 'There is no court fee for a matter filed in a Lok Adalat. If a pending court case is referred to a Lok Adalat and settled there, the court fee already paid is refunded.' },
      { heading: 'The decision is final', text: 'An award has the same force as a decree of a civil court. It binds both sides and cannot be appealed. Agree to a settlement only if you understand it and are willing to accept it. If no settlement is reached, you can still take the matter to court.' },
      { heading: 'How to take part', text: 'Ask the court where your case is pending to refer it, or apply to your District Legal Services Authority if the dispute has not gone to court.' },
    ],
    sources: [{ label: 'NALSA: Lok Adalats', url: 'https://nalsa.gov.in/lok-adalats/' }],
  },
  {
    slug: 'what-legal-aid-covers',
    kind: 'article',
    title: 'What free legal aid covers',
    summary: 'More than a lawyer in court: the help a Legal Services Authority can provide.',
    sourceName: 'NyayaSetu, based on NALSA guidance',
    body: [
      { heading: 'Help with a case', list: ['An advocate to represent you in legal proceedings', 'Process fees, witness expenses and other charges, in appropriate cases', 'Preparing pleadings, appeals and paper books, including printing and translation', 'Drafting legal documents'] },
      { heading: 'Help outside court', text: 'Legal Services Authorities also run legal awareness camps, help people use government welfare schemes, and offer Lok Adalats and mediation to settle disputes.' },
      { heading: 'When it can stop', text: 'Legal aid can be withdrawn if a person who applied on the ground of income is found to have enough means, or obtained the help by misrepresentation.' },
    ],
    sources: [NALSA_FAQ],
  },
  { slug: 'nalsa', kind: 'official_link', title: 'National Legal Services Authority', summary: 'Apply for legal aid, find State Authorities and read about legal aid schemes.', sourceName: 'NALSA', url: 'https://nalsa.gov.in/' },
  { slug: 'india-code', kind: 'official_link', title: 'India Code', summary: 'The official collection of central and state Acts, free to search and read.', sourceName: 'Government of India', url: 'https://www.indiacode.nic.in/' },
  { slug: 'department-of-justice', kind: 'official_link', title: 'Department of Justice', summary: 'Government programmes on access to justice, including Tele-Law and Nyaya Bandhu.', sourceName: 'Ministry of Law and Justice', url: 'https://doj.gov.in/' },
  { slug: 'ecourts', kind: 'official_link', title: 'eCourts Services', summary: 'Check the status of a case, court orders and cause lists online.', sourceName: 'eCourts Project', url: 'https://services.ecourts.gov.in/' },
  { slug: 'cybercrime-portal', kind: 'official_link', title: 'National Cyber Crime Reporting Portal', summary: 'Report online fraud, harassment and other cybercrime.', sourceName: 'Ministry of Home Affairs', url: 'https://cybercrime.gov.in/' },
  { slug: 'e-jagriti', kind: 'official_link', title: 'e-Jagriti', summary: 'File a complaint with a Consumer Commission online.', sourceName: 'Department of Consumer Affairs', url: 'https://e-jagriti.gov.in/' },
  { slug: 'nalsa-brochures', kind: 'educational', title: 'NALSA brochures', summary: 'Short publications on legal aid and rights, from the national authority.', sourceName: 'NALSA', url: 'https://nalsa.gov.in/brochures/' },
  { slug: 'nalsa-training-modules', kind: 'educational', title: 'NALSA training modules', summary: 'Training material for legal aid lawyers and paralegal volunteers, also useful for students.', sourceName: 'NALSA', url: 'https://nalsa.gov.in/training-modules/' },
  { slug: 'constitution-of-india', kind: 'educational', title: 'The Constitution of India', summary: 'The full text as on 1 May 2024, as a PDF.', sourceName: 'Legislative Department', url: 'https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf' },
  { slug: 'nalsa-bare-acts', kind: 'educational', title: 'Important bare Acts', summary: 'The text of laws most often needed in legal aid work.', sourceName: 'NALSA', url: 'https://nalsa.gov.in/important-bare-acts/' },
];
