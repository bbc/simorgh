import type { HeadingTextBlock } from '.';

const blocksSingleFragment = (
  text: string,
  attributes: string[] = [],
  position = 1,
): HeadingTextBlock[] => [
  {
    type: 'text',
    model: {
      blocks: [
        {
          type: 'paragraph',
          model: {
            text,
            blocks: [
              {
                id: '1',
                type: 'fragment',
                model: {
                  text,
                  attributes,
                },
              },
            ],
          },
        },
      ],
    },
    position: [position],
  },
];
export default blocksSingleFragment;
