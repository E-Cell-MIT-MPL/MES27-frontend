/* All site copy in one place. */

export const EVENT = {
  name: 'MES 2027',
  edition: 'X',
  long: 'Manipal Entrepreneurship Summit',
  by: 'E-Cell MIT Manipal',
  theme: 'NIRMAN',
  tagline: 'Every great city began with a single stone. Come lay yours.',
  passPrice: 'Details soon',
  passUrl: '#/tickets',
  venue: 'MIT Manipal campus',
  address: 'MIT Manipal, Karnataka',
  mail: 'mes.support@manipal.edu',
  dates: 'Feb 2027 · dates TBA',
};

export const NAV = [
  { to: '/speakers', label: 'Speakers' },
  { to: '/agenda', label: 'Agenda' },
  { to: '/events', label: 'Events' },
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/tickets', label: 'Passes' },
  { to: '/arcade', label: 'Games' },
  { to: '/faq', label: 'FAQ' },
  { to: '/about', label: 'About' },
  { to: '/team', label: 'Team' },
];

/* A decade of MES (figures as published on the MES 2027 site) */
export const DECADE = [
  { v: 'X', k: 'Editions' },
  { v: '30K+', k: 'Community' },
  { v: '150+', k: 'Startups mentored' },
  { v: '₹50L+', k: 'Prizes & grants' },
];

/* What happens at the summit. tags: flagship, summit, competition */
export const EVENTS = [
  { n: 'I', title: 'Inauguration', tags: ['summit'], text: 'The opening gathering that sets the direction for the days of building ahead.' },
  { n: 'II', title: 'Conceptiō Ideathon', tags: ['flagship', 'competition'], text: 'A focused sprint to explore a problem, test an idea and pitch a way forward.' },
  { n: 'III', title: 'Pitch Tank', tags: ['flagship', 'competition'], text: 'Founders take the stage to present their venture to a panel of investors and builders.' },
  { n: 'IV', title: 'Innovation Mela', tags: ['summit'], text: 'A lively showcase of student ventures, prototypes and promising new work.' },
  { n: 'V', title: 'Money Quest & Blind Spot', tags: ['competition'], text: 'Interactive challenges that put financial judgement, risk and investment decisions to the test.' },
  { n: 'VI', title: 'Innovation Policy Consortium', tags: ['summit'], text: 'A shared conversation on policy, governance and the systems that shape innovation.' },
  { n: 'VII', title: 'Postmortem & Case Maze', tags: ['competition'], text: 'Business case challenges built around analysis, clear thinking and persuasive strategy.' },
];
export const EVENT_FILTERS = [
  { key: 'all', label: 'All events' },
  { key: 'flagship', label: 'Flagship' },
  { key: 'summit', label: 'Summit' },
  { key: 'competition', label: 'Competition' },
];

/* What the delegate pass is planned to include */
export const PERKS = [
  'Keynote and speaker sessions',
  'Pitch Tank and Innovation Mela entry',
  'Networking lounges and community events',
  'A 10th-edition keepsake',
];

export const DAYS = [
  { day: 'I', tag: 'Opening', title: 'Inauguration', text: 'The gates open. Meet the minds behind the movement.' },
  { day: 'II', tag: 'Pitch & Ideas', title: 'Pitch Tank', extra: '+ Conceptiō', text: 'Big ideas enter the arena. The next chapter starts here.' },
  { day: 'III', tag: 'Exhibition', title: 'Innovation Mela', text: 'A living showcase of prototypes, ventures and possibility.' },
];

export const PILLARS = [
  { n: 'I', title: 'Capital', text: 'Connect student-led ventures with the conviction and backing to scale.' },
  { n: 'II', title: 'Community', text: 'Find your people in a network of 30,000+ students and alumni.' },
  { n: 'III', title: 'Career', text: 'Bridge the distance between engineering and entrepreneurship.' },
];

/* Speakers from the last edition (carried over from the main site). */
export const SPEAKERS = [
  { img: 'https://mes26.ecellmit.in/images/shantanu.jpeg', name: 'Shantanu Deshpande', role: 'Founder & CEO · Bombay Shaving Company' },
  { img: 'https://mes26.ecellmit.in/images/sahiba.jpeg', name: 'Sahiba Bali', role: 'Actor & Content Creator' },
  { img: 'https://mes26.ecellmit.in/images/gaurav.jpeg', name: 'Gaurav Taneja', role: 'YouTuber & Entrepreneur' },
  { img: 'https://mes26.ecellmit.in/images/parul.jpeg', name: 'Parul Gulati', role: 'Founder · Nish Hair' },
  { img: 'https://mes26.ecellmit.in/images/ankur.jpeg', name: 'Ankur Warikoo', role: 'Entrepreneur & Author · WebVeda' },
];

export const FAQS = [
  { q: 'How much is a delegate pass?', a: 'Pass pricing for MES 2027 has not been announced yet.' },
  { q: 'Where is the summit held?', a: 'At the MIT Manipal campus in Karnataka. The exact venue will be confirmed with the 2027 schedule.' },
  { q: 'How will registration work?', a: 'The 2027 registration process has not been announced yet. Check official E-Cell MIT Manipal channels for updates.' },
  { q: 'Where can I ask a question?', a: 'Contact the organising team through official E-Cell MIT Manipal channels.' },
  { q: 'Who can attend?', a: 'Students, founders, alumni and anyone interested in entrepreneurship. Eligibility for individual competitions is shared with their registrations.' },
  { q: 'When are the dates announced?', a: 'The 2027 dates and detailed schedule have not been announced yet. Follow E-Cell MIT Manipal for confirmed updates.' },
  { q: 'Will accommodation be available?', a: 'Accommodation details for 2027 have not been published yet. Check back as arrangements are confirmed.' },
  { q: 'How can my organisation partner with MES?', a: 'Reach E-Cell MIT Manipal through its official channels for partnership and sponsorship enquiries.' },
];

/* ---------- About (from ecellmit.in/about) ---------- */
export const ABOUT = {
  kicker: 'About E-Cell MIT · Since 2021',
  title: 'From an idea to an ecosystem.',
  intro: 'E-Cell MIT Manipal is a student-led entrepreneurship ecosystem connecting aspiring founders with people, knowledge and opportunities that can help turn ideas into ventures.',
  whyTitle: 'Good ideas don’t grow in isolation.',
  why: [
    'An idea needs guidance, relevant expertise, access to people and opportunities to test itself. Sometimes, it simply needs the right conversation at the right time.',
    'E-Cell MIT exists to create those connections — bringing students closer to founders, mentors, alumni, industry professionals and the wider innovation ecosystem.',
  ],
  three: [
    { n: '01', title: 'People', text: 'Experience worth learning from.' },
    { n: '02', title: 'Knowledge', text: 'Perspectives that move ideas forward.' },
    { n: '03', title: 'Opportunity', text: 'Connections that open new possibilities.' },
  ],
  bridgeTitle: 'Ideas need people. People need connections.',
  bridge: 'E-Cell was envisioned as a bridge between students with ideas and people with expertise — bringing the right perspectives, experience and opportunities closer together.',
  bridgeNodes: [
    { title: 'Mentors & Alumni', text: 'Experience, guidance and perspective.' },
    { title: 'Industry', text: 'Expertise, networks and real-world exposure.' },
    { title: 'Incubation', text: 'Pathways for developing viable ideas.' },
    { title: 'Founders', text: 'Insights from people building ventures.' },
  ],
  timeline: [
    { year: '2021', text: 'First cohort' },
    { year: '2022', text: 'Year one' },
    { year: '2024', text: 'Growing every year' },
  ],
  mes: [
    'The Manipal Entrepreneurship Summit (MES) is the flagship event of MAHE, organised by E-Cell, MIT Manipal. It aims to foster an entrepreneurial mindset on campus, empowering students to look beyond conventional career paths and become job creators.',
    'Bringing together students, accomplished alumni, and industry leaders, MES creates opportunities for meaningful dialogue, networking, and the exchange of ideas.',
    'At its core, MES reflects a larger vision: building a culture where innovation is encouraged, initiative is valued, and students are equipped to shape what comes next.',
  ],
};

/* ---------- Team (from ecellmit.in/team, academic year 2026-27) ---------- */
const img = (f) => `https://www.ecellmit.in/team/${f}`;
export const TEAM_YEAR = '2026–27';
export const TEAM = [
  { dept: 'Executive Board', people: [
    { name: 'Khushi Nagelia', role: 'Chairperson', img: img('khushi-nagelia.jpg') },
    { name: 'Pratham Gupta', role: 'Deputy Chairperson', img: img('pratham-gupta.jpg') },
    { name: 'Sarah Gupta', role: 'Deputy Chairperson', img: img('sarah-gupta.jpg') },
  ] },
  { dept: 'Startup Development & Guidance', people: [
    { name: 'Nikunj Nagpal', role: 'Department Head', img: img('nikunj-nagpal.png') },
    { name: 'Raiyaan Mansoor', role: 'Department Head', img: img('raiyaan-mansoor.jpg') },
  ] },
  { dept: 'Corporate & Alumni Relations', people: [
    { name: 'Dida Divya Sai Reddy', role: 'Department Head', img: img('dida-divya-sai-redd.jpg') },
    { name: 'Drishti Choudhary', role: 'Department Head', img: img('drishti-choudhary.jpg') },
  ] },
  { dept: 'Technical', people: [
    { name: 'Sarthak Chaddha', role: 'Department Head', img: img('sarthak-chaddha.png') },
  ] },
  { dept: 'Events & Operations', people: [
    { name: 'Vedika Singh', role: 'Department Head', img: img('vedika-singh.jpg') },
    { name: 'Ishan Sonkule', role: 'Department Head', img: img('ishan-ekbote.jpg') },
  ] },
  { dept: 'Marketing', people: [
    { name: 'Yusuf Khan', role: 'Department Head', img: img('yusuf-khan.jpg') },
    { name: 'Aditya Vyas', role: 'Department Head', img: img('adityavyas.jpeg') },
  ] },
  { dept: 'Internal Relations & Resource Management', people: [
    { name: 'Vedant Mendhekar', role: 'Department Head', img: img('vedant-mendhekar.jpg') },
  ] },
  { dept: 'Public Relations & Outreach', people: [
    { name: 'Siddharth Pareek', role: 'Department Head', img: img('siddharth-pareek.jpg') },
    { name: 'Dhruv Agrawal', role: 'Department Head', img: img('dhruv-agrawal.jpg') },
  ] },
];

/* ---------- Tower game ---------- */
/* Tower game: an MES fact unlocks at each of these floors */
export const MILESTONES = [
  { at: 3, title: 'Edition X', text: 'MES 2027 is the tenth Manipal Entrepreneurship Summit.' },
  { at: 6, title: 'Pitch Tank', text: 'Founders pitch live to a panel of investors and builders.' },
  { at: 9, title: 'Conceptiō Ideathon', text: 'A sprint from a problem to a pitch, in one sitting.' },
  { at: 12, title: '30,000+', text: 'Students and alumni in the E-Cell MIT community.' },
  { at: 15, title: 'Innovation Mela', text: 'Student prototypes and ventures, out on show.' },
  { at: 19, title: '150+ startups', text: 'Mentored and showcased across ten editions.' },
  { at: 23, title: '₹50L+', text: 'In prize pools and grants over the years.' },
  { at: 27, title: 'Money Quest & Case Maze', text: 'Challenges that test your judgement, risk and strategy.' },
  { at: 31, title: 'Policy Consortium', text: 'Where policy, governance and builders meet.' },
  { at: 36, title: 'Three days · one community', text: 'One delegate pass. Every gate at MIT Manipal.' },
  { at: 42, title: 'Imperator', text: 'You build like a founder. See you at MES 2027.' },
];

export const FLOOR_M = 1.5; // metres per floor, for landmark comparisons
export const LANDMARKS = [
  { m: 15, name: 'Arch of Titus' },
  { m: 21, name: 'Arch of Constantine' },
  { m: 35, name: 'Trajan’s Column' },
  { m: 43, name: 'the Pantheon' },
  { m: 48, name: 'the Colosseum' },
  { m: 100, name: 'the Lighthouse of Alexandria' },
];
export const RANKS = [
  { at: 0, title: 'Tiro', en: 'Apprentice' },
  { at: 5, title: 'Faber', en: 'Maker' },
  { at: 10, title: 'Mercator', en: 'Trader' },
  { at: 18, title: 'Aedilis', en: 'City builder' },
  { at: 28, title: 'Consul', en: 'Leader' },
  { at: 40, title: 'Imperator', en: 'Empire builder' },
];
export const rankFor = (n) => [...RANKS].reverse().find((r) => n >= r.at) || RANKS[0];
