import { PortraitVideoPageConfig } from './types';

const topicTitles = {
  cjgn73g98rqt: 'ประเทศไทย',
  cyx5kzxv6jgt: 'สหรัฐอเมริกา',
  cnq68nky4k2t: 'อิหร่าน',
  cxnykv3y1y6t: 'ประเทศจีน',
} as const;

const thaiPortraitVideoPageConfig: PortraitVideoPageConfig = {
  pageTitle: 'วิดีโอรูปแบบสั้น',
  topicTitles,
  formatTitle: title =>
    title.replace(/^วิดีโอ,\s*/, '').replace(/,\s*ความยาว \d+,\d+$/, ''),
};

export default thaiPortraitVideoPageConfig;
