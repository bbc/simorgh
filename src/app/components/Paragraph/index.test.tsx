import { render, screen } from '../react-testing-library-with-providers';
import Paragraph from '.';

describe('Paragraph', () => {
  it('should render the paragraph text in a p element', async () => {
    render(<Paragraph>Hello World!</Paragraph>);

    expect(screen.getByText('Hello World!').nodeName).toBe('P');
  });

  it('should render the paragraph typography and remove the default paragraph margin', async () => {
    render(<Paragraph>Hello World!</Paragraph>);

    const paragraph = screen.getByText('Hello World!');

    expect(paragraph).toHaveStyle({ margin: 0 });
    expect(paragraph.style.getPropertyValue('--gel-font-size')).toBe(
      'var(--font-size-body-copy, inherit)',
    );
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
