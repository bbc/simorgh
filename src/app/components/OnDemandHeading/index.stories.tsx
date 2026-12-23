import type { Meta } from '@storybook/react-webpack5';
import OnDemandHeading from '.';
import readme from './README.md';
import metadata from './metadata.json';

const meta: Meta<typeof OnDemandHeading> = {
  title: 'Components/OnDemandHeading',
  component: OnDemandHeading,
  parameters: { docs: { readme }, metadata },
  args: {
    brandTitle: 'World Service programme',
    releaseDateTimeStamp: 1587945600000,
    headingVariant: 'radio',
    idAttr: 'content',
  },
};

export default meta;

export const Audio = {};

export const Television = {
  args: { headingVariant: 'tv', ariaHidden: true },
};
