import type { Meta, StoryObj } from '@storybook/react-webpack5';

import ErrorMain from '.';
import readme from './README.md';
import metadata from './metadata.json';

const meta = {
  title: 'Components/ErrorMain',
  component: ErrorMain,
  parameters: {
    docs: { readme },
    metadata,
    layout: 'fullscreen',
  },
  args: {
    statusCode: '404',
    title: 'Page cannot be found',
    message:
      'We could not find the page you asked for. Please try the following:',
    solutions: ['Check the web address', 'Refresh your browser'],
    callToActionFirst: 'Alternatively, visit the ',
    callToActionLinkText: 'BBC News homepage',
    callToActionLinkUrl: 'https://www.bbc.com/news',
    callToActionLast: '.',
  },
} satisfies Meta<typeof ErrorMain>;

export default meta;
type Story = StoryObj<typeof meta>;

export const News404: Story = {
  globals: { service: { service: 'news', variant: 'default' } },
};

export const Arabic404: Story = {
  globals: { service: { service: 'arabic', variant: 'default' } },
};

export const Offline: Story = {
  args: {
    statusCode: null,
    title: 'You are offline',
    message: 'Please reconnect to the internet and refresh the page.',
    callToActionLinkText: '',
    callToActionLinkUrl: '',
  },
  globals: { service: { service: 'mundo', variant: 'default' } },
};
