import type { Meta, StoryObj } from '@storybook/react-webpack5';
import PodcastExternalLinks from '.';
import metadata from './metadata.json';
import readme from './README.md';

const meta = {
  title: 'Components/PodcastExternalLinks',
  component: PodcastExternalLinks,
  parameters: {
    chromatic: { disable: true },
    docs: { readme },
    metadata,
  },
  args: {
    brandTitle: 'A brand podcast',
    links: [
      { linkUrl: 'https://bbc.com', linkText: 'Apple', linkType: 'apple' },
      { linkUrl: 'https://bbc.com', linkText: 'Spotify', linkType: 'spotify' },
      { linkUrl: 'https://bbc.com', linkText: 'RSS', linkType: 'rss' },
      {
        linkUrl: 'https://bbc.com',
        linkText: 'Download',
        linkType: 'download',
      },
    ],
  },
} satisfies Meta<typeof PodcastExternalLinks>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MultipleLinks: Story = {};
export const SingleLink: Story = {
  args: {
    links: [{ linkUrl: 'https://bbc.com', linkText: 'RSS', linkType: 'rss' }],
  },
};

export const MultipleLinksRtl: Story = {
  globals: { service: { service: 'arabic', variant: 'default' } },
};

export const SingleLinkRtl: Story = {
  ...SingleLink,
  globals: { service: { service: 'arabic', variant: 'default' } },
};
