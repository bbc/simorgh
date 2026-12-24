import type { OptimoBlock } from '#models/types/optimo';

export const fragmentBlock = (
  text: string,
  attributes: string[] = [],
): OptimoBlock => ({
  id: text,
  type: 'fragment',
  model: { text, attributes },
});

export const urlLinkBlock = (
  text: string,
  locator: string,
  isExternal = false,
): OptimoBlock => ({
  id: `${text}-link`,
  type: 'urlLink',
  model: { text, locator, isExternal, blocks: [fragmentBlock(text)] },
});

export const paragraphBlock = (
  id: string,
  blocks: OptimoBlock[],
): OptimoBlock => ({
  id,
  type: 'paragraph',
  model: { blocks },
});

export const listItemBlock = (
  id: string,
  blocks: OptimoBlock[],
): OptimoBlock => ({
  id,
  type: 'listItem',
  model: { blocks: [paragraphBlock(`${id}-paragraph`, blocks)] },
});

export const listBlock = (
  id: string,
  items: OptimoBlock[],
  type = 'unorderedList',
): OptimoBlock => ({
  id,
  type,
  model: { blocks: items },
});

export const textBlocks = [
  paragraphBlock('paragraph-1', [
    fragmentBlock('This is a paragraph with a '),
    urlLinkBlock('link', 'https://www.bbc.com/news'),
    fragmentBlock('.'),
  ]),
  listBlock('list-1', [
    listItemBlock('item-1', [fragmentBlock('An unordered list item')]),
    listItemBlock('item-2', [
      urlLinkBlock('A list item link', 'https://www.bbc.com/news'),
    ]),
  ]),
  listBlock(
    'list-2',
    [listItemBlock('item-3', [fragmentBlock('An ordered list item')])],
    'orderedList',
  ),
  paragraphBlock('paragraph-2', [fragmentBlock('This is another paragraph.')]),
];
