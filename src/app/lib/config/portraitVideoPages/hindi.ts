import { PortraitVideoPageConfig } from './types';

const topicTitles = {
  cwr9j8g1kj9t: 'खेल',
  ckdxnkzpz37t: 'क्रिकेट',
  c5qvpx55rykt: 'ऑस्ट्रेलिया',
} as const;

const hindiPortraitVideoPageConfig: PortraitVideoPageConfig = {
  pageTitle: 'शॉर्ट-फॉर्म वीडियो',
  topicTitles,
  formatTitle: title =>
    title.replace(/^वीडियो,\s*/, '').replace(/,\s*अवधि \d+,\d+$/, ''),
};

export default hindiPortraitVideoPageConfig;
