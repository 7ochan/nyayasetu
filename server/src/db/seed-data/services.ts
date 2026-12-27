import { allCategories } from './lookups.ts';

export interface SeedService {
  name: string;
  type: 'nalsa' | 'slsa' | 'dlsa' | 'clinic' | 'other';
  state?: string;
  district?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  description: string;
  categories: string[];
  /** The official page these details were read from. Present only on verified records. */
  source?: string;
  verifiedOn?: string;
  featured?: boolean;
}

/** The day every verified record below was read from its official page. */
const VERIFIED_ON = '2026-12-27';
const verified = (source: string) => ({ source, verifiedOn: VERIFIED_ON });

const national: SeedService[] = [
  {
    name: 'National Legal Services Authority (NALSA)',
    type: 'nalsa',
    address: 'NALSA Centre for Citizen Services, Jaisalmer House, 26 Man Singh Road, New Delhi 110011',
    phone: '15100 (toll-free helpline), 011-23382778, 011-23071450, 011-23382121',
    email: 'nalsa-dla@nic.in',
    website: 'https://nalsa.gov.in/',
    description:
      'The national body for free legal aid. Call the 15100 helpline from anywhere in India, or apply online, and your application can be directed to the right State, District or Taluka office.',
    categories: allCategories,
    ...verified('https://nalsa.gov.in/contact-us/'),
    featured: true,
  },
  {
    name: 'Supreme Court Legal Services Committee',
    type: 'other',
    website: 'https://sclsc.gov.in/',
    description:
      'Provides free legal services to eligible people for cases before the Supreme Court of India. Contact details and the application process are on its website.',
    categories: allCategories,
    ...verified('https://sclsc.gov.in/legal-services/Entitlement'),
  },
  {
    name: 'Tele-Law',
    type: 'other',
    website: 'https://www.tele-law.in/',
    description:
      'A Government of India service for getting legal advice from a lawyer remotely. Citizens can register on the website or through the Tele-Law mobile app.',
    categories: allCategories,
    ...verified('https://www.tele-law.in/'),
    featured: true,
  },
  {
    name: 'National Consumer Helpline',
    type: 'other',
    phone: '1915, 1800-11-4000',
    website: 'https://consumerhelpline.gov.in/',
    description:
      'Government helpline for complaints about goods and services, open 8 am to 8 pm. Complaints can also be registered online, on WhatsApp or SMS at 88000 01915, or through the UMANG app.',
    categories: ['consumer'],
    ...verified('https://consumerhelpline.gov.in/'),
    featured: true,
  },
  {
    name: 'Women Helpline 181',
    type: 'other',
    phone: '181',
    website: 'https://www.myscheme.gov.in/schemes/whl-181',
    description:
      'Round-the-clock government helpline for women, for emergencies and other help. It can refer callers to the police, One Stop Centres, hospitals and legal services.',
    categories: ['women', 'family'],
    ...verified('https://www.myscheme.gov.in/schemes/whl-181'),
  },
];

const allPurpose =
  'Office responsible for free legal services across the state. It assesses eligibility, assigns legal aid lawyers and coordinates the District Legal Services Authorities.';

type StateOffice = Pick<SeedService, 'address' | 'phone' | 'email' | 'featured'> & { state: string; site: string };

/** Contact details as published on each State Authority's own contact page. */
const stateOffices: StateOffice[] = [
  { state: 'Andhra Pradesh', site: 'https://andhrapradesh.nalsa.gov.in/', address: 'House No. 2-273/54-A, B.S.R. Commercial Complex, near Andhra Pradesh Secretariat, opposite Traffic Police Station, Malkapuram Village, Thulluru Mandal, Amaravati, Guntur District 522238', phone: '0863-2341400', email: 'apslsauthority@yahoo.com' },
  { state: 'Assam', site: 'https://assam.nalsa.gov.in/', address: 'Gauhati High Court Old Block, First Floor, Guwahati 781001', phone: '0361-2601843, 0361-2516367, +91 6901281650', email: 'assamslsa1@gmail.com' },
  { state: 'Chandigarh', site: 'https://chandigarh.nalsa.gov.in/', address: 'Additional Deluxe Building, Ground Floor, Sector 9-D, Chandigarh', phone: '0172-2742999, +91 7087112348 (24-hour free legal advice)', email: 'slsa-chd@nic.in' },
  { state: 'Delhi', site: 'https://delhi.nalsa.gov.in/', address: '3rd Floor, Rouse Avenue District Court Complex, Pandit Deen Dayal Upadhyaya Marg, New Delhi 110002' },
  { state: 'Goa', site: 'https://goa.nalsa.gov.in/', address: 'High Court of Bombay at Goa, Penha-de-Franca, Porvorim, Goa 403525', phone: '0832-2492664 (office hours)', email: 'ms-gslsa.goa@nic.in' },
  { state: 'Gujarat', site: 'https://gujarat.nalsa.gov.in/', address: '3rd Floor, GSLSA Building, near Gujarat High Court Post Office, Gujarat High Court Campus, Sola, Ahmedabad 380060', phone: '079-27664964, 079-27665296', email: 'msguj.lsa@nic.in' },
  { state: 'Haryana', site: 'https://haryana.nalsa.gov.in/', address: 'Institutional Plot No. 09, Sector 14, Panchkula (near Kisan Bhawan)', phone: '15100', email: 'hslsa.haryana@gmail.com' },
  { state: 'Himachal Pradesh', site: 'https://himachalpradesh.nalsa.gov.in/', address: 'Block No. 22, SDA Complex, Kasumpti, Shimla, Himachal Pradesh 171009', phone: '0177-2623862', email: 'mslegal-hp@nic.in' },
  { state: 'Karnataka', site: 'https://karnataka.nalsa.gov.in/', address: '1st Floor, Nyaya Degula Building, H. Siddaiah Road, Bengaluru 560027', phone: '080-22111730', email: 'mskar-slsa@hck.gov.in', featured: true },
  { state: 'Kerala', site: 'https://kerala.nalsa.gov.in/', address: 'Niyama Sahaya Bhavan, Old XVIII Court, opposite Advocate General’s Office, Ernakulam 682031', phone: '0484-2396717, 0484-2395717', email: 'kelsakerala@nic.in' },
  { state: 'Madhya Pradesh', site: 'https://madhyapradesh.nalsa.gov.in/', address: '574, South Civil Lines, Pachpedi, Jabalpur, Madhya Pradesh 482002', phone: '0761-2678352, 0761-2624537', email: 'mplsajab@nic.in' },
  { state: 'Maharashtra', site: 'https://maharashtra.nalsa.gov.in/', address: '3rd Floor, MTNL Fountain Telecom Building No. 1, Mumbai 400001', phone: '022-22691395, 022-22631358, 1800-222-324 (toll-free)', email: 'mslsa-bhc@nic.in', featured: true },
  { state: 'Punjab', site: 'https://punjab.nalsa.gov.in/', phone: '0172-2216690, 0172-2216750', email: 'ms@punjab.gov.in' },
  { state: 'Rajasthan', site: 'https://rajasthan.nalsa.gov.in/', address: 'Vidhik Sewa Sadan, Vidhik Sewa Marg, Jaipur', phone: '0141-2227481, 9928900900 (helpline)', email: 'rj-slsa@nic.in' },
  { state: 'Tamil Nadu', site: 'https://tamilnadu.nalsa.gov.in/', address: 'Gate No. 6, North Fort Road, High Court Campus, Chennai 600104', phone: '044-25342834, 044-25343353, 1800-4252-441 (toll-free)', email: 'tnslsa@gmail.com', featured: true },
  { state: 'Telangana', site: 'https://telangana.nalsa.gov.in/', address: '1st and 2nd Floor, Nyaya Seva Sadan, Telangana High Court Premises, Hyderabad 500066', phone: '040-23446723', email: 'telanganaslsa@gmail.com' },
  { state: 'Uttar Pradesh', site: 'https://uttarpradesh.nalsa.gov.in/', address: '4/7, Gomti Nagar Extension, Lucknow 226010', phone: '0522-2286395, 0522-2286265, 1800-419-0234 (toll-free)', email: 'upslsa@nic.in' },
  { state: 'West Bengal', site: 'https://westbengal.nalsa.gov.in/', address: '1st Floor, City Civil Court Building, 2 & 3 Kiran Shankar Ray Road, B.B.D. Bagh, Kolkata, West Bengal 700001', phone: '033-22481828 (helpline)', email: 'wbstatelegal@gmail.com' },
];

/** NALSA lists these State Authorities with a website only; no contact details were confirmed. */
const websiteOnly: [state: string, website: string | undefined, area?: string][] = [
  ['Arunachal Pradesh', 'https://arunachalpradesh.nalsa.gov.in/'],
  ['Bihar', 'https://patnahighcourt.gov.in/bslsa/'],
  ['Chhattisgarh', 'https://chhattisgarh.nalsa.gov.in/'],
  ['Dadra and Nagar Haveli and Daman and Diu', 'https://dadraandnagarhaveli.nalsa.gov.in/', 'Dadra and Nagar Haveli'],
  ['Dadra and Nagar Haveli and Daman and Diu', 'https://damananddiu.nalsa.gov.in/', 'Daman and Diu'],
  ['Jammu and Kashmir', 'https://jammukashmir.nalsa.gov.in/'],
  ['Jharkhand', 'https://jhalsa.org/'],
  ['Ladakh', 'https://ladakh.nalsa.gov.in/'],
  ['Manipur', 'https://manipur.nalsa.gov.in/'],
  ['Meghalaya', 'https://meghalaya.nalsa.gov.in/'],
  ['Mizoram', 'https://mizoram.nalsa.gov.in/'],
  ['Nagaland', 'https://nagaland.nalsa.gov.in/'],
  ['Odisha', undefined], // NALSA lists oslsa.nic.in, which was not responding when checked.
  ['Puducherry', 'https://puducherry.nalsa.gov.in/'],
  ['Sikkim', 'https://sikkim.nalsa.gov.in/'],
  ['Tripura', 'https://tripura.nalsa.gov.in/'],
  ['Uttarakhand', 'https://uttarakhand.nalsa.gov.in/'],
];

const districtDescription = (district: string) =>
  `Handles applications for free legal aid in ${district}, assigns lawyers to eligible people and organises Lok Adalats.`;

type DistrictOffice = Pick<SeedService, 'address' | 'phone' | 'email' | 'website'> & { district: string };

/** District offices from each State Authority's published directory. Officers' names and personal mobiles are left out. */
const districtOffices: { state: string; source: string; offices: DistrictOffice[] }[] = [
  {
    state: 'Kerala',
    source: 'https://kerala.nalsa.gov.in/dlsa/',
    offices: [
      { district: 'Thiruvananthapuram', address: 'ADR Centre, District Court Buildings, Vanchiyoor, Thiruvananthapuram 695035', phone: '0471-2467700', email: 'dlsathiruvananthapuram@yahoo.com' },
      { district: 'Ernakulam', address: 'ADR Centre, District Court Annex Buildings, Kaloor, Ernakulam 682017', phone: '0484-2344223', email: 'dlsaekm@gmail.com' },
      { district: 'Kozhikode', address: 'District Court Buildings, Kozhikode 673032', phone: '0495-2365048', email: 'dlsa2kozhikode@gmail.com' },
      { district: 'Thrissur', address: 'ADR Centre, District Court Buildings, Civil Lane, Ayyanthole, Thrissur 680003', phone: '0487-2363770', email: 'dlsathrissur@gmail.com' },
      { district: 'Kollam', address: 'District Court Buildings, Kollam 691013', phone: '0474-2791399', email: 'dlsakollam@gmail.com' },
    ],
  },
  {
    state: 'Andhra Pradesh',
    source: 'https://andhrapradesh.nalsa.gov.in/dlsas/',
    offices: [
      { district: 'Visakhapatnam', address: 'Nyaya Seva Sadan, District Court Buildings, Visakhapatnam', phone: '0891-2575046', email: 'vskpdlsa@yahoo.com' },
      { district: 'Guntur', address: 'Nyaya Seva Sadan, District Court Buildings, Guntur', phone: '0863-2323886', email: 'gntdlsa@yahoo.com' },
      { district: 'Nellore', address: 'Nyaya Seva Sadan, District Court Buildings, Nellore', phone: '0861-2330579', email: 'nlrdlsa@yahoo.com' },
      { district: 'Kurnool', address: 'Nyaya Seva Sadan, District Court Buildings, Kurnool', phone: '08518-248821', email: 'knldlsa@yahoo.com' },
    ],
  },
  {
    state: 'Karnataka',
    source: 'https://karnataka.nalsa.gov.in/district-legal-services-authority/',
    offices: [
      { district: 'Bengaluru Urban', phone: '080-22215143', email: 'dlsabangaloreurban2@gmail.com', website: 'https://bengaluru.dcourts.gov.in/dlsa/' },
      { district: 'Dakshina Kannada', phone: '0824-2448111', email: 'dlsa.mangaluru@gmail.com', website: 'https://dk.dcourts.gov.in/dlsa-tlsc/' },
      { district: 'Mysuru', phone: '0821-2330040, 0821-2330130', email: 'mysurudlsa@gmail.com', website: 'https://mysuru.dcourts.gov.in/Judges/dlsa-tlsc/' },
      { district: 'Kalaburagi', phone: '08472-253370', email: 'dlsakalaburagi@gmail.com', website: 'https://kalaburagi.dcourts.gov.in/publication/dlsa-tlsa/' },
      { district: 'Dharwad', phone: '0836-2740128', website: 'https://dharwad.dcourts.gov.in/dlsa-tlsc/' },
    ],
  },
  {
    state: 'Maharashtra',
    source: 'https://maharashtra.nalsa.gov.in/directory/',
    offices: [
      { district: 'Aurangabad', address: 'Vidhi Seva Sadan, District and Sessions Court, Aurangabad 431001', phone: '0240-2363778', email: 'mahaurdlsa@bhc.gov.in' },
      { district: 'Amravati', address: 'Nyay Seva Sadan, District and Sessions Court, Amravati 444602', phone: '0721-2667175', email: 'amravati-dlsa.mh@bhc.gov.in' },
      { district: 'Akola', address: 'Nyay Seva Sadan, District and Sessions Court, Akola 444001', phone: '0724-2410145', email: 'akola-dlsa.mh@bhc.gov.in' },
      { district: 'Chandrapur', address: 'ADR Center, District and Sessions Court, Chandrapur 442401', phone: '07172-271679', email: 'chand-dlsa.mh@bhc.gov.in' },
      { district: 'Dhule', address: 'Nyay Seva Sadan, District Court Campus, Station Road, Dhule 424001', phone: '02562-237436', email: 'dhule-dlsa.mh@bhc.gov.in' },
    ],
  },
  {
    state: 'Delhi',
    source: 'https://delhi.nalsa.gov.in/directory/',
    offices: [
      { district: 'Central Delhi', phone: '011-20832847', email: 'central-dlsa@nic.in' },
      { district: 'West Delhi', phone: '011-23968052', email: 'west-dlsa@nic.in' },
      { district: 'South Delhi', phone: '011-29562440', email: 'south-dlsa@nic.in' },
      { district: 'North Delhi', phone: '011-27557310', email: 'north-dlsa@nic.in' },
      { district: 'New Delhi', phone: '011-23072418', email: 'newdelhi-dlsa@nic.in' },
    ],
  },
  {
    state: 'Assam',
    source: 'https://assam.nalsa.gov.in/district-legal-services-authorities-dlsas/',
    offices: [
      { district: 'Kamrup', phone: '6901281635' },
      { district: 'Dibrugarh', phone: '6901281627' },
      { district: 'Cachar', phone: '6901281622' },
      { district: 'Jorhat', phone: '6901281634' },
      { district: 'Sivasagar', phone: '6901281644' },
    ],
  },
];

/**
 * Invented records so clinics and more districts can be demonstrated. They carry no phone number,
 * use the reserved example.org domain and are labelled as demo records throughout the site.
 */
const demo = (district: string, state: string, focus: string, categories: string[], type: 'clinic' | 'other' = 'clinic'): SeedService => ({
  name: `Sample ${type === 'clinic' ? 'Legal Aid Clinic' : 'Legal Support Organisation'}, ${district}`,
  type,
  state,
  district,
  address: `Sample address, ${district}, ${state}`,
  email: `demo-${district.toLowerCase().replace(/\s+/g, '-')}@example.org`,
  description: `Demonstration record, not a real organisation. Shows how a local service offering ${focus} would appear.`,
  categories,
});

const demoServices: SeedService[] = [
  demo('Pune', 'Maharashtra', 'weekly advice on family and tenancy matters', ['family', 'property', 'women']),
  demo('Jaipur', 'Rajasthan', 'help with pensions and welfare scheme applications', ['welfare', 'discrimination']),
  demo('Lucknow', 'Uttar Pradesh', 'student-run legal advice on consumer and wage complaints', ['consumer', 'labour']),
  demo('Kolkata', 'West Bengal', 'advice for informal and domestic workers', ['labour', 'women'], 'other'),
  demo('Patna', 'Bihar', 'help with land records and property disputes', ['property', 'family']),
  demo('Bhopal', 'Madhya Pradesh', 'support for children and their families', ['children', 'family']),
  demo('Chennai', 'Tamil Nadu', 'guidance on reporting online fraud', ['cyber', 'consumer']),
  demo('Hyderabad', 'Telangana', 'support for people facing caste discrimination', ['discrimination', 'criminal'], 'other'),
];

export const services: SeedService[] = [
  ...national,
  ...stateOffices.map(({ state, site, ...contact }): SeedService => ({
    name: `${state} State Legal Services Authority`,
    type: 'slsa',
    state,
    website: site,
    description: allPurpose,
    categories: allCategories,
    ...contact,
    ...verified(`${site}contact-us/`),
  })),
  ...websiteOnly.map(([state, website, area]): SeedService => ({
    name: `${area ?? state} State Legal Services Authority`,
    type: 'slsa',
    state,
    website,
    description: website
      ? `${allPurpose} Use the official website for its contact details, or call 15100.`
      : `${allPurpose} Its website was not responding when this record was checked, so call 15100 to be connected.`,
    categories: allCategories,
    ...verified('https://nalsa.gov.in/'),
  })),
  ...districtOffices.flatMap(({ state, source, offices }) =>
    offices.map((office): SeedService => ({
      name: `District Legal Services Authority, ${office.district}`,
      type: 'dlsa',
      state,
      description: districtDescription(office.district),
      categories: allCategories,
      ...office,
      ...verified(source),
    })),
  ),
  ...demoServices,
];
