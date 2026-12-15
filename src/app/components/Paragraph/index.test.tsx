import { createRef } from 'react';

import { render, screen } from '../react-testing-library-with-providers';
import Paragraph from '.';

describe('Paragraph', () => {
  it('should render the paragraph text in a p element', async () => {
    render(<Paragraph>Hello World!</Paragraph>);

    expect(screen.getByText('Hello World!').nodeName).toBe('P');
  });

  it('should render the default paragraph typography', async () => {
    render(<Paragraph>Hello World!</Paragraph>);

    const paragraph = screen.getByText('Hello World!');

    expect(paragraph.style.getPropertyValue('--gel-font-size')).toBe(
      'var(--font-size-body-copy, inherit)',
    );
  });

  it('preserves consumer classes and renders list items when requested', () => {
    const ref = createRef<HTMLLIElement>();
    render(
      <ul>
        <Paragraph as="li" legacy className="consumer" ref={ref}>
          Item
        </Paragraph>
      </ul>,
    );

    expect(screen.getByRole('listitem')).toHaveClass('consumer');
    expect(screen.getByRole('listitem')).toHaveTextContent('Item');
    expect(ref.current).toBe(screen.getByRole('listitem'));
  });

  it('avoids inline size properties for the default legacy typography', () => {
    render(<Paragraph legacy>Hello World!</Paragraph>);

    const { style } = screen.getByText('Hello World!');
    expect(style.getPropertyValue('--gel-font-size')).toBe('');
    expect(style.getPropertyValue('--gel-line-height')).toBe('');
  });

  it('allows an explicit size to override the default legacy typography', () => {
    render(
      <Paragraph legacy size="brevier">
        Hello World!
      </Paragraph>,
    );

    expect(
      screen
        .getByText('Hello World!')
        .style.getPropertyValue('--gel-font-size'),
    ).toBe('var(--font-size-brevier, inherit)');
  });

  it('should use the size and fontVariant props for the paragraph typography', async () => {
    render(
      <Paragraph size="brevier" fontVariant="sansBold">
        Hello World!
      </Paragraph>,
    );

    const paragraph = screen.getByText('Hello World!');

    expect(paragraph.style.getPropertyValue('--gel-font-size')).toBe(
      'var(--font-size-brevier, inherit)',
    );
    expect(paragraph.style.getPropertyValue('--gel-font-weight')).toBe(
      'var(--gel-font-variant-sans-bold-font-weight, inherit)',
    );
  });
});
