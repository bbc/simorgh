import InlineSpan from '.';
import readme from './README.md';
import metadata from './metadata.json';

export default {
  title: 'Components/InlineSpan',
  component: InlineSpan,
  parameters: { docs: { readme }, metadata },
  args: { lang: 'en', children: 'Inline text in another language.' },
};

export const Default = {};
