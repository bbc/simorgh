import { createRef } from 'react';
import type { CSSProperties } from 'react';
import Text from '.';
import { render, screen } from '../react-testing-library-with-providers';

describe('Text', () => {
  it('should render the text in a span element by default', () => {
    render(<Text>Hello World!</Text>);

    expect(screen.getByText('Hello World!').nodeName).toBe('SPAN');
  });

  it('should render the text in a paragraph element using the as prop', () => {
    render(<Text as="p">Hello World!</Text>);

    expect(screen.getByText('Hello World!').nodeName).toBe('P');
  });

  it('should render the text in a strong element using the as prop', () => {
    render(<Text as="strong">Hello World!</Text>);

    expect(screen.getByText('Hello World!').nodeName).toBe('STRONG');
  });

  it('should render HTML attributes', () => {
    render(<Text tabIndex={-1}>Hello World!</Text>);

    expect(screen.getByText('Hello World!')).toHaveAttribute('tabindex', '-1');
  });

  it('should forward the ref to the rendered element', () => {
    const ref = createRef<HTMLElement>();
    render(<Text ref={ref}>Hello World!</Text>);

    expect(ref.current).toBe(screen.getByText('Hello World!'));
  });

  it('should combine its own class with the className prop', () => {
    render(<Text className="consumer-class">Hello World!</Text>);

    expect(screen.getByText('Hello World!').className).toBe(
      'text consumer-class',
    );
  });

  it('should use two inline properties for the default size', () => {
    render(<Text>Hello World!</Text>);

    const { style } = screen.getByText('Hello World!');
    expect(style.length).toBe(2);
    expect(style.getPropertyValue('--gel-font-size')).toBe(
      'var(--font-size-pica, inherit)',
    );
    expect(style.getPropertyValue('--gel-line-height')).toBe(
      'var(--line-height-pica, inherit)',
    );
  });

  it.each([
    {
      size: 'pica',
      fontVariant: undefined,
      fontSize: 'var(--font-size-pica, inherit)',
      lineHeight: 'var(--line-height-pica, inherit)',
      fontFamily: '',
      fontWeight: '',
    },
    {
      size: 'atlas',
      fontVariant: undefined,
      fontSize: 'var(--font-size-atlas, inherit)',
      lineHeight: 'var(--line-height-atlas, inherit)',
      fontFamily: '',
      fontWeight: '',
    },
    {
      size: 'doublePica',
      fontVariant: 'serifBold',
      fontSize: 'var(--font-size-double-pica, inherit)',
      lineHeight: 'var(--line-height-double-pica, inherit)',
      fontFamily: 'var(--gel-font-variant-serif-bold-font-family, inherit)',
      fontWeight: 'var(--gel-font-variant-serif-bold-font-weight, inherit)',
    },
  ] as const)(
    'should set the typography custom properties for size $size and font variant $fontVariant',
    ({ size, fontVariant, fontSize, lineHeight, fontFamily, fontWeight }) => {
      render(
        <Text size={size} fontVariant={fontVariant}>
          Hello World!
        </Text>,
      );

      const { style } = screen.getByText('Hello World!');

      expect(style.getPropertyValue('--gel-font-size')).toBe(fontSize);
      expect(style.getPropertyValue('--gel-line-height')).toBe(lineHeight);
      expect(style.getPropertyValue('--gel-font-family')).toBe(fontFamily);
      expect(style.getPropertyValue('--gel-font-weight')).toBe(fontWeight);
    },
  );

  it('should keep the generated typography properties when the style prop adds other styles', () => {
    render(<Text style={{ textDecoration: 'underline' }}>Hello World!</Text>);

    const { style } = screen.getByText('Hello World!');

    expect(style.textDecoration).toBe('underline');
    expect(style.getPropertyValue('--gel-font-size')).toBe(
      'var(--font-size-pica, inherit)',
    );
  });

  it('should let the style prop override the generated typography properties', () => {
    render(
      <Text style={{ '--gel-font-size': '2rem' } as CSSProperties}>
        Hello World!
      </Text>,
    );

    expect(
      screen
        .getByText('Hello World!')
        .style.getPropertyValue('--gel-font-size'),
    ).toBe('2rem');
  });
});
