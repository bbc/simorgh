import HeadingBlock from '.';
import blocksSingleFragment from './fixtures';
import metadata from './metadata.json';
import readme from './README.md';

export default {
  title: 'Components/HeadingBlock',
  component: HeadingBlock,
  globals: {
    service: { service: 'news', variant: 'default' },
  },
  parameters: {
    chromatic: { disable: true },
    metadata,
    docs: { readme },
  },
};

export const Headline = () => (
  <HeadingBlock
    type="headline"
    blocks={blocksSingleFragment('This is a headline.')}
  />
);

export const Subheadline = () => (
  <HeadingBlock
    type="subheadline"
    blocks={blocksSingleFragment('This is a subheadline.')}
  />
);

export const HeadlineArabic = {
  render: () => (
    <HeadingBlock
      type="headline"
      blocks={blocksSingleFragment('هذا عنوان رئيسي')}
    />
  ),
  globals: {
    service: { service: 'arabic', variant: 'default' },
  },
};
