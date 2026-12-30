import OnDemandParagraph from '.';
import readme from './README.md';
import metadata from './metadata.json';

export default {
  title: 'Components/OnDemandParagraph',
  component: OnDemandParagraph,
  parameters: { docs: { readme }, metadata },
  args: { text: 'An on-demand programme synopsis.' },
};

export const Default = {};
