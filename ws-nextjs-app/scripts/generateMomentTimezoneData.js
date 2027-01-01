import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const writeNewTimezoneData = require('../../src/app/legacy/psammead/moment-timezone-include/src/writeNewTimezoneData');

const START_YEAR = 2010;
const END_YEAR = new Date().getFullYear() + 1;

writeNewTimezoneData(START_YEAR, END_YEAR);
