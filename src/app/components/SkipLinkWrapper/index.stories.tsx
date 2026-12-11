import readme from './README.md';
import SkipLinkWrapper from './index';
import metadata from './metadata.json';

export default {
  title: 'Components/SkipLinkWrapper',
  component: SkipLinkWrapper,
  parameters: {
    metadata,
    docs: { readme },
  },
};

export const Default = () => (
  <SkipLinkWrapper
    endTextId="end-of-content"
    terms={{ '%title%': 'the section' }}
    text="Skip %title% and continue"
    endTextVisuallyHidden="End of %title%"
  >
    <p>Section content</p>
  </SkipLinkWrapper>
);
