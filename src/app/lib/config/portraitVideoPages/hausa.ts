import { PortraitVideoPageConfig } from './types';

const topicTitles = {
  cxnyk32yqn4t: 'Siyasa',
  cqywjk67g1kt: 'Siyasar Najeriya',
  cnq68kdjkxdt: 'Mata',
  c2dwqj031y7t: 'Kano',
} as const;

const hausaPortraitVideoPageConfig: PortraitVideoPageConfig = {
  pageTitle: 'Bidiyoyin tsaye',
  topicTitles,
  formatTitle: title =>
    title.replace(/^Bidiyo,\s*/, '').replace(/,\s*Tsawon lokaci \d+,\d+$/, ''),
};

export default hausaPortraitVideoPageConfig;
