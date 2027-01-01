import Gist from '.';
import blocks from './fixtures';
import metadata from './metadata.json';
import readme from './README.md';

export default {
  title: 'Components/Gist',
  component: Gist,
  globals: {
    service: { service: 'news', variant: 'default' },
  },
  parameters: {
    chromatic: { disable: true },
    metadata,
    docs: { readme },
  },
};

export const AtAGlance = () => <Gist blocks={blocks} />;

export const AtAGlanceArabic = {
  render: () => <Gist blocks={blocks} />,
  globals: {
    service: { service: 'arabic', variant: 'default' },
  },
};
