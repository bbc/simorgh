import UrlLinkBlock from '.';
import metadata from './metadata.json';
import readme from './README.md';

const fragmentBlock = (text: string, attributes: string[] = []) => ({
  id: text,
  type: 'fragment',
  model: { text, attributes },
});

const internalLocator = 'https://www.bbc.com/news';
const externalLocator = 'https://www.example.com/';

export default {
  title: 'Components/UrlLinkBlock',
  component: UrlLinkBlock,
  globals: {
    service: { service: 'news', variant: 'default' },
  },
  parameters: {
    chromatic: { disable: true },
    metadata,
    docs: { readme },
  },
};

export const InternalLink = () => (
  <UrlLinkBlock
    locator={internalLocator}
    blocks={[fragmentBlock('This is an internal link')]}
  />
);

export const InternalLinkBoldItalic = () => (
  <UrlLinkBlock
    locator={internalLocator}
    blocks={[
      fragmentBlock('This is an internal link which is bold & italic', [
        'bold',
        'italic',
      ]),
    ]}
  />
);

export const ExternalLink = () => (
  <UrlLinkBlock
    locator={externalLocator}
    blocks={[fragmentBlock('This is an external link')]}
    isExternal
  />
);

export const ExternalLinkPersian = {
  render: () => (
    <UrlLinkBlock
      locator={externalLocator}
      blocks={[fragmentBlock('این لینک هست')]}
      isExternal
    />
  ),
  globals: {
    service: { service: 'persian', variant: 'default' },
  },
};
