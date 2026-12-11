import readme from './README.md';
import metadata from './metadata.json';
import VisuallyHiddenHeadline from './index';

export default {
  title: 'Components/VisuallyHiddenHeadline',
  Component: VisuallyHiddenHeadline,
  parameters: {
    metadata,
    docs: { readme },
  },
};

export const Example = () => (
  <VisuallyHiddenHeadline
    blocks={[
      {
        model: {
          blocks: [
            {
              model: {
                text: 'This is a visually hidden headline.',
              },
            },
          ],
        },
      },
    ]}
  />
);
