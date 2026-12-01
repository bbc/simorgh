import Paragraph from '.';
import { render, screen } from '../react-testing-library-with-providers';

describe('Paragraph', () => {
  it('should render the paragraph text in a p element', async () => {
    render(<Paragraph>Hello World!</Paragraph>);

    expect(screen.getByText('Hello World!').nodeName).toBe('P');
  });

  it('should render the paragraph typography and reset the margin', async () => {
    render(<Paragraph>Hello World!</Paragraph>);

    const paragraph = screen.getByText('Hello World!');

    expect(paragraph).toHaveStyle({ margin: 0 });
    expect(paragraph.style.getPropertyValue('--gel-font-size-group-a')).toBe(
      'var(--font-size-body-copy-group-a, inherit)',
    );
  });

  it('should use the size and fontVariant props for the paragraph typography', async () => {
    render(
      <Paragraph size="brevier" fontVariant="sansBold">
        Hello World!
      </Paragraph>,
    );

    const paragraph = screen.getByText('Hello World!');

    expect(paragraph.style.getPropertyValue('--gel-font-size-group-a')).toBe(
      'var(--font-size-brevier-group-a, inherit)',
    );
    expect(paragraph.style.getPropertyValue('--gel-font-weight')).toBe(
      'var(--gel-font-variant-sans-bold-font-weight, inherit)',
    );
  });
});
