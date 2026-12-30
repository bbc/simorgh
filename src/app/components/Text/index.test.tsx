import { createRef } from 'react';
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

  it('inherits the font size when size is null', () => {
    render(<Text size={null}>Hello World!</Text>);

    const { style } = screen.getByText('Hello World!');
    expect(style.getPropertyValue('--gel-font-size')).toBe('');
    expect(style.getPropertyValue('--gel-line-height')).toBe('');
  });

  it('should not write font variant properties inline for the default sansRegular variant', () => {
    render(<Text fontVariant="sansRegular">Hello World!</Text>);

    const { style } = screen.getByText('Hello World!');

    expect(style.getPropertyValue('--gel-font-family')).toBe('');
    expect(style.getPropertyValue('--gel-font-style')).toBe('');
    expect(style.getPropertyValue('--gel-font-weight')).toBe('');
  });

  it.each([
    {
      size: 'pica',
      fontVariant: undefined,
      expectedFontSize: 'var(--font-size-pica, inherit)',
      expectedLineHeight: 'var(--line-height-pica, inherit)',
      expectedFontFamily: '',
      expectedFontWeight: '',
    },
    {
      size: 'atlas',
      fontVariant: undefined,
      expectedFontSize: 'var(--font-size-atlas, inherit)',
      expectedLineHeight: 'var(--line-height-atlas, inherit)',
      expectedFontFamily: '',
      expectedFontWeight: '',
    },
    {
      size: 'doublePica',
      fontVariant: 'serifBold',
      expectedFontSize: 'var(--font-size-double-pica, inherit)',
      expectedLineHeight: 'var(--line-height-double-pica, inherit)',
      expectedFontFamily:
        'var(--gel-font-variant-serif-bold-font-family, inherit)',
      expectedFontWeight:
        'var(--gel-font-variant-serif-bold-font-weight, inherit)',
    },
  ] as const)(
    'should set the typography custom properties for size $size and font variant $fontVariant',
    ({
      size,
      fontVariant,
      expectedFontSize,
      expectedLineHeight,
      expectedFontFamily,
      expectedFontWeight,
    }) => {
      render(
        <Text size={size} fontVariant={fontVariant}>
          Hello World!
        </Text>,
      );

      const { style } = screen.getByText('Hello World!');

      expect(style.getPropertyValue('--gel-font-size')).toBe(expectedFontSize);
      expect(style.getPropertyValue('--gel-line-height')).toBe(
        expectedLineHeight,
      );
      expect(style.getPropertyValue('--gel-font-family')).toBe(
        expectedFontFamily,
      );
      expect(style.getPropertyValue('--gel-font-weight')).toBe(
        expectedFontWeight,
      );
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
});
