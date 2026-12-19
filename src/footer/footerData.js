import badge from './assets/badge-2027.webp';
import ecell from './assets/ecell-dark.png';
import mit from './assets/mit.png';
import mahe from './assets/mahe.png';

export const EVENT = {
  name: 'MES 2027',
  long: 'Manipal Entrepreneurship Summit',
  by: 'E-Cell MIT Manipal',
  passUrl: '#/pass',
  address: 'MIT Manipal, Karnataka',
  mail: 'mes.support@manipal.edu',
  dates: 'Dates to be announced',
  badge,
};

/* The home page's sections, in the order they appear */
export const NAV = [
  { to: '/agenda', label: 'Agenda' },
  { to: '/events', label: 'Events' },
  { to: '/speakers', label: 'Speakers' },
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/tickets', label: 'Passes' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/arcade', label: 'Games' },
  { to: '/faq', label: 'FAQ' },
];

/* Separate pages */
export const PAGES = [
  { to: '/about', label: 'About E-Cell' },
  { to: '/team', label: 'Team' },
  { to: '/pass', label: 'Pass info' },
  { to: '/play', label: 'Play the tower' },
];

/* Organised by (logos from the MES X brand kit) */
export const ORGANISERS = [
  { name: 'E-Cell, MIT Manipal', logo: ecell, w: 524, h: 562 },
  { name: 'Manipal Institute of Technology', logo: mit, w: 862, h: 88 },
  { name: 'Manipal Academy of Higher Education', logo: mahe, w: 456, h: 117 },
];
