import type { Meta, StoryObj } from '@storybook/react-webpack5';
import OnDemandImage from '.';
import metadata from './metadata.json';
import readme from './README.md';

const meta = {
  title: 'Components/OnDemandImage',
  component: OnDemandImage,
  parameters: {
    docs: { readme },
    metadata,
  },
  args: {
    imageUrl: 'ichef.bbci.co.uk/images/ic/$recipe/p063j1dv.jpg',
  },
} satisfies Meta<typeof OnDemandImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PodcastEpisode: Story = {
  args: { isPodcastEpisodePage: true, alt: 'Podcast episode artwork' },
};

export const EmptyAlt: Story = {
  args: { alt: '' },
};
