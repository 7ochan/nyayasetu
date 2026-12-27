export interface SeedRight {
  slug: string;
  title: string;
  summary: string;
  explanation: string;
  whyItMatters: string;
  provisions: { law: string; detail: string }[];
  examples: string[];
  actions: string[];
  assistance: string[];
  sources: { label: string; url: string }[];
  featured?: boolean;
  reviewedOn: string;
}

const reviewedOn = '2026-12-27';

const CONSTITUTION = {
  label: 'Legislative Department: Constitution of India (as on 1 May 2024)',
  url: 'https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf',
};
const indiaCode = (act: string) => ({ label: `India Code (search for “${act}”)`, url: 'https://www.indiacode.nic.in/' });
const NALSA_FAQ = { label: 'NALSA: Frequently asked questions', url: 'https://nalsa.gov.in/faqs/' };
const LSA_ACT = { label: 'NALSA: Legal Services Authorities Act, 1987', url: 'https://nalsa.gov.in/the-legal-services-authorities-act-1987/' };
const NALSA_HELP = 'Call the NALSA legal aid helpline on 15100, or contact your District Legal Services Authority, to ask about a free lawyer.';

export const rightsArticles: SeedRight[] = [
  {
    slug: 'fundamental-rights',
    title: 'Fundamental Rights',
    summary: 'The basic rights the Constitution guarantees, and what you can do when the State violates them.',
    explanation:
      'Part III of the Constitution sets out rights that the government must respect. They cover equality, freedom, protection from exploitation, freedom of religion, cultural and educational rights, and the right to go to court to enforce all of these.\n\nMost of these rights protect everyone in India. Some, such as the freedoms of speech and movement in Article 19, belong to citizens only. Many also have limits: the State may restrict them by law for reasons the Constitution allows.',
    whyItMatters:
      'Fundamental Rights are stronger than ordinary laws. A law that conflicts with them can be struck down, and a person whose right is violated can go directly to a High Court or the Supreme Court.',
    provisions: [
      { law: 'Constitution, Articles 14 to 18', detail: 'Right to equality.' },
      { law: 'Constitution, Articles 19 to 22', detail: 'Right to freedom, including life, personal liberty and protection on arrest.' },
      { law: 'Constitution, Articles 23 and 24', detail: 'Protection from trafficking, forced labour and hazardous child labour.' },
      { law: 'Constitution, Articles 25 to 28', detail: 'Freedom of religion.' },
      { law: 'Constitution, Articles 29 and 30', detail: 'Cultural and educational rights of minorities.' },
      { law: 'Constitution, Articles 32 and 226', detail: 'The right to approach the Supreme Court, and the power of High Courts to issue writs.' },
    ],
    examples: [
      'A person is held by the police without being told why. A habeas corpus petition can ask a court to examine the detention.',
      'A public authority refuses a service to someone because of their caste or religion.',
      'A worker is forced to work to repay a debt, which Article 23 prohibits as forced labour.',
    ],
    actions: [
      'Write down what happened, when, and which official or office was involved.',
      'Ask for the decision or refusal in writing, and keep copies of every document.',
      'Get legal advice quickly if someone’s liberty is at stake.',
      'Consider a complaint to the National or State Human Rights Commission where a public servant is responsible.',
    ],
    assistance: [
      NALSA_HELP,
      'The High Court Legal Services Committee helps eligible people with cases before a High Court.',
      'The National Human Rights Commission receives complaints of human rights violations.',
    ],
    sources: [CONSTITUTION, { label: 'National Human Rights Commission', url: 'https://nhrc.nic.in/' }],
    featured: true,
    reviewedOn,
  },
  {
    slug: 'right-to-equality',
    title: 'Right to Equality',
    summary: 'The law must treat you equally, and the State cannot discriminate because of who you are.',
    explanation:
      'Everyone is equal before the law and entitled to its equal protection. The State may not discriminate against a citizen only because of religion, race, caste, sex or place of birth.\n\nEquality does not mean every law must treat everyone identically. The Constitution allows special provisions for women and children, for socially and educationally backward classes, and for Scheduled Castes and Scheduled Tribes, so that people who start from an unequal position get a fair chance.',
    whyItMatters:
      'It protects people from being denied jobs, services or public places because of their identity, and gives them a basis to challenge unfair treatment by public authorities.',
    provisions: [
      { law: 'Constitution, Article 14', detail: 'Equality before the law and equal protection of the laws.' },
      { law: 'Constitution, Article 15', detail: 'No discrimination on grounds only of religion, race, caste, sex or place of birth; also covers access to shops, restaurants, wells and other public places.' },
      { law: 'Constitution, Article 16', detail: 'Equality of opportunity in public employment.' },
      { law: 'Constitution, Article 17', detail: 'Untouchability is abolished and its practice in any form is forbidden.' },
      { law: 'Scheduled Castes and the Scheduled Tribes (Prevention of Atrocities) Act, 1989', detail: 'Makes specified acts against members of Scheduled Castes and Scheduled Tribes punishable offences.' },
    ],
    examples: [
      'A person is stopped from using a public well or entering a restaurant because of their caste.',
      'A government job notice excludes women without any lawful reason.',
      'A public office gives a benefit to one applicant and refuses it to another in the same position.',
    ],
    actions: [
      'Note the names of witnesses and keep any notice, message or recording.',
      'For caste-based offences, report to the police and ask for a free copy of the FIR.',
      'For unfair treatment by a public office, make a written complaint and ask for reasons.',
      'Ask for legal advice on whether a writ petition or another remedy fits your case.',
    ],
    assistance: [
      NALSA_HELP,
      'Members of Scheduled Castes and Scheduled Tribes qualify for free legal aid whatever their income.',
      'In an emergency, call 112.',
    ],
    sources: [CONSTITUTION, indiaCode('Scheduled Castes and the Scheduled Tribes (Prevention of Atrocities) Act'), NALSA_FAQ],
    reviewedOn,
  },
  {
    slug: 'right-to-freedom',
    title: 'Right to Freedom',
    summary: 'Your freedoms of speech, movement, association and work, and the limits the law can place on them.',
    explanation:
      'Article 19 gives citizens six freedoms: speech and expression; peaceful assembly without arms; forming associations, unions or co-operative societies; moving freely throughout India; living anywhere in India; and practising any profession, trade or business.\n\nThese freedoms are not unlimited. The State can impose reasonable restrictions by law on the specific grounds listed in Article 19, such as public order or the security of the State. Separately, Article 21 says no one can be deprived of life or personal liberty except according to procedure established by law.',
    whyItMatters:
      'These freedoms let people express views, organise, travel for work and choose how to earn a living, and require the State to justify any restriction in law.',
    provisions: [
      { law: 'Constitution, Article 19', detail: 'Six freedoms of citizens, and the grounds on which each can be reasonably restricted.' },
      { law: 'Constitution, Article 20', detail: 'No punishment under a law made after the act, no double punishment for the same offence, and no one accused can be compelled to be a witness against themselves.' },
      { law: 'Constitution, Article 21', detail: 'Protection of life and personal liberty.' },
      { law: 'Constitution, Article 21A', detail: 'Free and compulsory education for children aged six to fourteen.' },
      { law: 'Constitution, Article 22', detail: 'Protections on arrest and detention.' },
    ],
    examples: [
      'A group of residents wants to hold a peaceful public meeting about water supply.',
      'Workers wish to form a union.',
      'Someone moves to another state to work or open a shop.',
    ],
    actions: [
      'Before a public gathering, check whether local permission is needed or prohibitory orders are in force.',
      'If permission is refused, ask for the written order and its reasons.',
      'Remember that speech can still break other laws, such as those on defamation or incitement.',
      'Seek legal advice early if you receive a notice about something you said or posted.',
    ],
    assistance: [NALSA_HELP, 'The High Court Legal Services Committee helps eligible people with writ petitions.'],
    sources: [CONSTITUTION],
    reviewedOn,
  },
  {
    slug: 'consumer-rights',
    title: 'Consumer Rights',
    summary: 'What you can do about defective goods, poor service, false claims and unfair charges.',
    explanation:
      'When you buy goods or pay for a service, the Consumer Protection Act, 2019 gives you rights against the seller or service provider. This includes purchases made online.\n\nIf the business does not resolve your complaint, you can call the National Consumer Helpline or file a case with a Consumer Commission. The District Commission hears cases where the amount you paid was up to ₹50 lakh. You can file where you live or work, not only where the seller is based.',
    whyItMatters:
      'A single buyer has little bargaining power against a company. The Act offers a simpler route than an ordinary civil case and lets you claim a refund, replacement or compensation.',
    provisions: [
      { law: 'Consumer Protection Act, 2019, section 2(9)', detail: 'Consumer rights: protection from hazardous goods, information, access to choice, being heard, seeking redress, and consumer awareness.' },
      { law: 'Consumer Protection Act, 2019, sections 34 and 35', detail: 'Who can file with a District Commission and where, including electronic filing.' },
      { law: 'Consumer Protection (Jurisdiction) Rules, 2021', detail: 'District Commission: up to ₹50 lakh paid. State Commission: above ₹50 lakh and up to ₹2 crore. National Commission: above ₹2 crore.' },
      { law: 'Consumer Protection Act, 2019, section 69', detail: 'File within two years of the cause of action. A Commission can accept a late complaint if there was sufficient cause.' },
    ],
    examples: [
      'A phone stops working within its warranty and the seller refuses to repair it.',
      'An online store cancels an order but does not return the money.',
      'A coaching centre refuses a refund for classes it never held.',
    ],
    actions: [
      'Keep the bill, warranty card, messages, photos and payment record.',
      'Complain to the business in writing and give it a clear date to respond.',
      'Call 1915 or register the complaint on the National Consumer Helpline website.',
      'If it is still not resolved, file a complaint online through e-Jagriti within two years.',
    ],
    assistance: [
      'National Consumer Helpline: 1915 or 1800-11-4000, 8 am to 8 pm.',
      'e-Jagriti, the online filing portal for Consumer Commissions.',
      NALSA_HELP,
    ],
    sources: [
      { label: 'National Consumer Helpline', url: 'https://consumerhelpline.gov.in/' },
      { label: 'e-Jagriti', url: 'https://e-jagriti.gov.in/' },
      indiaCode('Consumer Protection Act, 2019'),
    ],
    featured: true,
    reviewedOn,
  },
  {
    slug: 'womens-legal-rights',
    title: 'Women’s Legal Rights',
    summary: 'Protection from violence at home and harassment at work, and the right to free legal aid.',
    explanation:
      'Indian law gives women specific protections in addition to the rights everyone has. The domestic violence law covers physical, sexual, verbal, emotional and economic abuse by people in a shared household, not only by a husband. A Magistrate can order the abuse to stop, protect the woman’s right to stay in the home and order financial relief.\n\nAt work, the law on sexual harassment requires employers to set up an Internal Committee to deal with complaints. Where there is no such committee because the workplace has fewer than ten workers, or the complaint is against the employer, the district’s Local Committee takes the complaint.',
    whyItMatters:
      'Many women do not report abuse because they fear losing their home or income. These laws address exactly that, and free legal aid does not depend on a woman’s income.',
    provisions: [
      { law: 'Legal Services Authorities Act, 1987, section 12(c)', detail: 'Women are entitled to free legal services, without an income test.' },
      { law: 'Protection of Women from Domestic Violence Act, 2005, sections 12, 17 and 18', detail: 'Application to a Magistrate, the right to live in the shared household, and protection orders.' },
      { law: 'Sexual Harassment of Women at Workplace Act, 2013, sections 4, 6 and 9', detail: 'Internal and Local Committees. A written complaint is due within three months of the incident, which can be extended by up to three months for recorded reasons.' },
      { law: 'Bharatiya Nagarik Suraksha Sanhita, 2023, section 43(5)', detail: 'Except in exceptional circumstances and with a Magistrate’s prior permission, a woman cannot be arrested after sunset and before sunrise.' },
      { law: 'Dowry Prohibition Act, 1961', detail: 'Giving, taking or demanding dowry is an offence.' },
    ],
    examples: [
      'A woman is threatened with being thrown out of her marital home.',
      'A husband controls all the money and refuses to pay for household needs.',
      'A manager makes repeated unwelcome sexual remarks to an employee.',
    ],
    actions: [
      'In immediate danger, call 112. For support and referrals, call 181 at any time.',
      'Keep messages, photographs, medical records and names of witnesses somewhere safe.',
      'For domestic violence, contact a Protection Officer, the police or a Magistrate’s court.',
      'For workplace harassment, complain in writing to the Internal or Local Committee within three months.',
    ],
    assistance: [
      'Women helpline: 181. Emergency: 112.',
      'One Stop Centres offer legal, medical and counselling support in one place. Call 181 to find one.',
      'The National Commission for Women receives complaints online.',
      NALSA_HELP,
    ],
    sources: [
      LSA_ACT,
      { label: 'National Commission for Women: Domestic Violence Act, 2005 (PDF)', url: 'https://cdn.ncw.gov.in/wp-content/uploads/2022/12/TheProtectionofWomenfromDomesticViolenceAct2005_0.pdf' },
      { label: 'Delhi Police: Workplace harassment Act and Rules (PDF)', url: 'https://delhipolice.gov.in/doc/POSH/POSH_ActRulesSO.pdf' },
      { label: 'National Commission for Women', url: 'https://ncw.gov.in/' },
    ],
    featured: true,
    reviewedOn,
  },
  {
    slug: 'childrens-rights',
    title: 'Children’s Rights',
    summary: 'Every child’s right to schooling, safety and protection from work, abuse and early marriage.',
    explanation:
      'Children aged six to fourteen have a fundamental right to free and compulsory education. Children under fourteen generally cannot be employed. There are narrow exceptions for helping in a family enterprise that is not hazardous, outside school hours, and for certain work as a child artist. Those aged fourteen to eighteen cannot do hazardous work.\n\nThe POCSO Act protects everyone under eighteen from sexual offences. Anyone who knows that such an offence has been committed must report it. Reporting is a legal duty, not a choice.',
    whyItMatters:
      'Children usually cannot enforce their own rights. They depend on adults recognising a problem and reporting it early.',
    provisions: [
      { law: 'Constitution, Article 21A', detail: 'Free and compulsory education from six to fourteen years.' },
      { law: 'Constitution, Article 24', detail: 'No child below fourteen may work in a factory, mine or other hazardous employment.' },
      { law: 'Child and Adolescent Labour (Prohibition and Regulation) Act, 1986, sections 3 and 3A', detail: 'Ban on employing children, with narrow exceptions, and on hazardous work for adolescents.' },
      { law: 'Protection of Children from Sexual Offences (POCSO) Act, 2012, section 19', detail: 'Duty to report sexual offences against children to the police.' },
      { law: 'Prohibition of Child Marriage Act, 2006', detail: 'Prohibits marriage where the woman is under eighteen or the man is under twenty-one.' },
      { law: 'Legal Services Authorities Act, 1987, section 12(c)', detail: 'Children are entitled to free legal services.' },
    ],
    examples: [
      'A twelve-year-old is working full time in a roadside eatery.',
      'A family is arranging the marriage of a sixteen-year-old girl.',
      'A child tells a teacher about abuse by a relative.',
    ],
    actions: [
      'Call 1098 if a child is in need of help, or 112 if there is immediate danger.',
      'Listen to the child calmly, do not question them repeatedly, and do not promise to keep abuse secret.',
      'Report suspected sexual abuse to the police without delay.',
      'Never share a child victim’s name or photograph.',
    ],
    assistance: [
      'Child helpline: 1098, day and night.',
      'The Child Welfare Committee in your district.',
      'The National Commission for Protection of Child Rights.',
      NALSA_HELP,
    ],
    sources: [
      CONSTITUTION,
      { label: 'National Commission for Protection of Child Rights', url: 'https://ncpcr.gov.in/' },
      indiaCode('Protection of Children from Sexual Offences Act, 2012'),
      LSA_ACT,
    ],
    reviewedOn,
  },
  {
    slug: 'labour-and-employment-rights',
    title: 'Labour and Employment Rights',
    summary: 'Minimum wages, payment on time, equal pay and what to do when an employer does not pay.',
    explanation:
      'Four new Labour Codes took effect on 21 November 2025 and brought together 29 older central laws. The Code on Wages covers minimum wages, timely payment, bonus and equal pay, and applies to employees in every sector, organised or not.\n\nMonthly wages are due before the end of the seventh day of the next month. If you resign or are dismissed, your wages are due within two working days. Overtime, where it applies, is paid at no less than twice the normal rate. Some details depend on State rules, which are still being updated, so confirm the current position with your labour office.',
    whyItMatters:
      'Late or missing wages can push a family into debt. Knowing the deadline and keeping proof makes a claim much easier to win.',
    provisions: [
      { law: 'Code on Wages, 2019, section 3', detail: 'No discrimination on the ground of gender in wages or recruitment for the same or similar work.' },
      { law: 'Code on Wages, 2019, sections 5 and 9', detail: 'Minimum wages for employees, supported by a national floor wage.' },
      { law: 'Code on Wages, 2019, section 14', detail: 'Overtime at not less than twice the normal rate.' },
      { law: 'Code on Wages, 2019, section 17', detail: 'Time limits for paying wages, including two working days after an employee leaves.' },
      { law: 'Code on Wages, 2019, section 45', detail: 'Claims are decided by an appointed authority and can be filed within three years.' },
      { law: 'Occupational Safety, Health and Working Conditions Code, 2020, section 6', detail: 'Employers must issue a letter of appointment.' },
    ],
    examples: [
      'An employer holds back the last month’s salary after a worker resigns.',
      'A woman is paid less than a man doing the same job.',
      'A construction worker is paid less than the State’s minimum wage.',
    ],
    actions: [
      'Ask for a letter of appointment and wage slips, and keep them.',
      'If you are paid in cash, keep your own record of days worked and amounts received.',
      'Write to your employer stating the amount due and the period it covers.',
      'If you are not paid, file a claim with the labour office. Do not wait: there is a time limit.',
    ],
    assistance: [
      'The Labour Commissioner’s office or labour department in your state.',
      'The Samadhan portal of the Ministry of Labour for industrial disputes and claims in the central sphere.',
      NALSA_HELP,
    ],
    sources: [
      { label: 'Press Information Bureau: Labour Codes made effective', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2192463' },
      { label: 'Press Information Bureau: Code on Wages, 2019 explained (PDF)', url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251123703501.pdf' },
      { label: 'Ministry of Labour and Employment', url: 'https://labour.gov.in/' },
      { label: 'Samadhan portal', url: 'https://samadhan.labour.gov.in/' },
    ],
    featured: true,
    reviewedOn,
  },
  {
    slug: 'rights-during-police-interaction',
    title: 'Rights during Police Interaction',
    summary: 'What the police must tell you, who you can call and how long you can be held after an arrest.',
    explanation:
      'If the police arrest you, they must tell you why. They must inform a relative or friend of your choice that you have been arrested and where you are being held. You can meet a lawyer of your choice during questioning, though not throughout it. You must be brought before a Magistrate within twenty-four hours, not counting travel time.\n\nTo report a serious (cognizable) offence, you can go to any police station, even if the offence happened elsewhere. This is often called a Zero FIR. You are entitled to a free copy of the FIR.',
    whyItMatters:
      'The first hours after an arrest are when people are most isolated. These rules make sure that someone knows where you are and that a judge examines the detention quickly.',
    provisions: [
      { law: 'Constitution, Article 22', detail: 'Right to be told the grounds of arrest, to consult a lawyer, and to be produced before a Magistrate within twenty-four hours.' },
      { law: 'Constitution, Article 20(3)', detail: 'No person accused of an offence can be compelled to be a witness against themselves.' },
      { law: 'Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023, section 36', detail: 'Arresting officers must wear clear name identification and prepare a memorandum of arrest signed by a witness and by you.' },
      { law: 'BNSS, sections 38, 47 and 48', detail: 'Meeting an advocate during interrogation, being told the grounds and any right to bail, and informing a relative or friend.' },
      { law: 'BNSS, sections 53 and 58', detail: 'Medical examination after arrest, and the twenty-four-hour limit.' },
      { law: 'BNSS, section 173', detail: 'Information about a cognizable offence can be given at any police station, orally or electronically. The informant gets a free copy.' },
      { law: 'BNSS, section 179', detail: 'Women, men under fifteen or over sixty, and people with a disability or acute illness cannot be required to attend as witnesses anywhere other than where they live.' },
    ],
    examples: [
      'Police take someone from their home at night without explaining why.',
      'A station refuses to record a theft because it happened in another area.',
      'An elderly man is told to come to the station as a witness.',
    ],
    actions: [
      'Stay calm, do not resist, and ask for the officer’s name and the reason for the arrest.',
      'Ask for a relative and a lawyer to be informed.',
      'Read any document before you sign it. Tell the doctor and the Magistrate about any injury.',
      'If a station refuses to register an FIR, send your complaint in writing to the Superintendent of Police. After that, you can apply to a Magistrate.',
    ],
    assistance: [
      'People in custody are entitled to free legal services under section 12(g) of the Legal Services Authorities Act.',
      NALSA_HELP,
      'The National Human Rights Commission receives complaints about police misconduct.',
    ],
    sources: [
      CONSTITUTION,
      { label: 'Press Information Bureau: CrPC and BNSS compared (PDF)', url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/may/doc2024522337501.pdf' },
      indiaCode('Bharatiya Nagarik Suraksha Sanhita, 2023'),
      LSA_ACT,
    ],
    featured: true,
    reviewedOn,
  },
  {
    slug: 'right-to-legal-representation',
    title: 'Right to Legal Representation',
    summary: 'You can choose your lawyer. If you cannot afford one, the State has a duty to help.',
    explanation:
      'Anyone who is arrested has the right to consult and be defended by a lawyer of their choice. If an accused person cannot afford one, the court assigns a lawyer at the State’s expense.\n\nThe Supreme Court has held that free legal help for a poor accused person is part of the right to life and liberty under Article 21, and that it begins when the person is first produced before a Magistrate. Legal aid is not only for criminal cases. Eligible people can also get it for civil matters such as family, property and wage disputes.',
    whyItMatters:
      'Court procedure is difficult to follow without help. Without a lawyer, people can lose a home, a job or their freedom even when the law is on their side.',
    provisions: [
      { law: 'Constitution, Article 22(1)', detail: 'Right to consult and be defended by a legal practitioner of your choice.' },
      { law: 'Constitution, Article 39A', detail: 'The State shall provide free legal aid so that justice is not denied because of economic or other disabilities.' },
      { law: 'Legal Services Authorities Act, 1987, sections 12 and 13', detail: 'Who is entitled to free legal services, and that an affidavit is usually enough to prove income.' },
      { law: 'Bharatiya Nagarik Suraksha Sanhita, 2023, section 341', detail: 'Court to assign an advocate at the State’s expense where the accused cannot afford one.' },
      { law: 'Hussainara Khatoon v. Home Secretary, State of Bihar (1979)', detail: 'Supreme Court: free legal services for the poor are implicit in Article 21.' },
      { law: 'Khatri v. State of Bihar (decided 1980)', detail: 'Supreme Court: legal aid is due from first production before the Magistrate, who must tell the accused about it.' },
    ],
    examples: [
      'A daily-wage worker is accused of theft and has no money for a lawyer.',
      'A woman needs a lawyer to claim maintenance for herself and her child.',
      'A prisoner wants to appeal but has no one outside to help.',
    ],
    actions: [
      'Tell the Magistrate or judge that you do not have a lawyer.',
      'Apply to the Legal Services Authority at the court where your case is.',
      'Carry identity proof, case papers and, if you are applying on income, an affidavit of income.',
      'If you have a problem with your legal aid lawyer, tell the authority that appointed them.',
    ],
    assistance: [
      NALSA_HELP,
      'Prison legal aid clinics and paralegal volunteers help people in custody.',
      'Tele-Law offers remote legal advice.',
    ],
    sources: [
      LSA_ACT,
      NALSA_FAQ,
      CONSTITUTION,
      { label: 'Supreme Court of India', url: 'https://www.sci.gov.in/' },
    ],
    featured: true,
    reviewedOn,
  },
  {
    slug: 'cybercrime-awareness',
    title: 'Cybercrime Awareness',
    summary: 'What to do in the first minutes after online fraud, and how to report harassment or a hacked account.',
    explanation:
      'Cybercrime includes payment fraud, stolen passwords, fake profiles, sharing private images without consent and online stalking. You can report it on the national portal, cybercrime.gov.in, or at any police station.\n\nIf you have lost money, call 1930 straight away. Reports are passed to banks and payment companies so they can try to stop the money moving. Speed matters, but recovery is not guaranteed. A complaint on the helpline is also not the same as an FIR.',
    whyItMatters:
      'Stolen money is often moved within minutes. A fast report gives banks the best chance to block it, and evidence kept early makes an investigation possible.',
    provisions: [
      { law: 'Information Technology Act, 2000, section 66C', detail: 'Punishment for identity theft, such as misusing another person’s password or electronic signature.' },
      { law: 'Information Technology Act, 2000, section 66D', detail: 'Punishment for cheating by personation using a computer resource.' },
      { law: 'Information Technology Act, 2000, section 66E', detail: 'Punishment for violating privacy, such as capturing or sharing private images without consent.' },
      { law: 'Information Technology Act, 2000, sections 67, 67A and 67B', detail: 'Punishment for publishing obscene or sexually explicit material, including material depicting children.' },
      { law: 'Bharatiya Nyaya Sanhita, 2023, sections 78 and 318', detail: 'Stalking, which includes monitoring a woman’s use of the internet, and cheating.' },
    ],
    examples: [
      'A caller posing as a bank officer asks for an OTP, and money leaves the account.',
      'Someone creates a fake profile using your name and photographs.',
      'A person claiming to be from the police threatens a “digital arrest” on a video call and demands payment.',
    ],
    actions: [
      'Call 1930 and your bank immediately if money has been taken.',
      'Report the incident at cybercrime.gov.in and note the acknowledgement number.',
      'Save screenshots, transaction numbers, phone numbers and web addresses. Do not delete the chat.',
      'Change your passwords and turn on two-step verification. Never share an OTP, PIN or password with anyone.',
    ],
    assistance: [
      'Cyber fraud helpline: 1930.',
      'National Cyber Crime Reporting Portal: cybercrime.gov.in.',
      'Your nearest police station or cyber cell.',
      NALSA_HELP,
    ],
    sources: [
      { label: 'National Cyber Crime Reporting Portal', url: 'https://cybercrime.gov.in/' },
      { label: 'Cyber Swachhta Kendra (CERT-In)', url: 'https://www.csk.gov.in/' },
      indiaCode('Information Technology Act, 2000'),
    ],
    reviewedOn,
  },
];
