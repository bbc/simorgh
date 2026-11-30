import SERVICES from '#app/lib/config/services';

const EXCLUDED_NAV_SERVICES = [
  'archive',
  'cymrufyw',
  'naidheachdan',
  'news',
  'newsround',
  'scotland',
  'sport',
  'ws',
];

export default SERVICES.filter(s => !EXCLUDED_NAV_SERVICES.includes(s));
