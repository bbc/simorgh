import type { ComponentProps } from 'react';
import { singleTextBlock } from '#models/blocks';
import { render, screen } from '../react-testing-library-with-providers';
import FauxHeadline from '.';

describe('FauxHeadline', () => {
  it.each<[string, ComponentProps<typeof FauxHeadline>['blocks']]>([
    ['blocks are missing', undefined],
    [
      'the paragraph has no fragments',
      [{ type: 'text', model: { blocks: [{ type: 'paragraph', model: {} }] } }],
    ],
  ])('renders nothing when %s', (_, blocks) => {
    const { container } = render(<FauxHeadline blocks={blocks} />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['canonical', { service: 'news' }, 'A media headline'],
    ['AMP', { service: 'pidgin', isAmp: true }, 'A media headline'],
    ['Lite', { service: 'arabic', isLite: true }, 'عنوان الفيديو'],
  ] as const)('renders the %s headline as strong text', (_, options, text) => {
    render(<FauxHeadline blocks={[singleTextBlock(text)]} />, options);

    const headline = screen.getByText(text);
    expect(headline.tagName).toBe('STRONG');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});
