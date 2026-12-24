import type { Meta, StoryObj } from '@storybook/react-webpack5';
import Link from '../Link';
import List from '.';
import readme from './README.md';
import metadata from './metadata.json';

const meta = {
  title: 'Components/Footer/List',
  component: List,
  parameters: {
    docs: { readme },
    metadata,
  },
  globals: { backgrounds: { value: 'dark' } },
  args: {
    elements: [
      <Link
        key="about"
        text="About the BBC"
        href="https://www.bbc.com/aboutthebbc"
      />,
      <Link
        key="contact"
        text="Contact the BBC"
        href="https://www.bbc.com/contact"
      />,
      <Link
        key="privacy"
        text="Privacy Policy"
        href="https://www.bbc.com/privacy"
      />,
    ],
  },
} satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const WithTrustProjectLink: Story = {
  args: {
    trustProjectLink: {
      text: 'The Trust Project',
      href: 'https://thetrustproject.org/',
    },
  },
};

export const ExtraLinks: Story = {
  args: { extraLinks: true },
};
