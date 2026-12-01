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

  it.each([
    {
      size: 'pica',
      fontVariant: undefined,
      fontSizeGroupA: 'var(--font-size-pica-group-a, inherit)',
      lineHeightGroupD: 'var(--line-height-pica-group-d, inherit)',
      fontFamily: '',
      fontWeight: '',
    },
    {
      size: 'atlas',
      fontVariant: undefined,
      fontSizeGroupA: 'var(--font-size-atlas-group-a, inherit)',
      lineHeightGroupD: 'var(--line-height-atlas-group-d, inherit)',
      fontFamily: '',
      fontWeight: '',
    },
    {
      size: 'doublePica',
      fontVariant: 'serifBold',
      fontSizeGroupA: 'var(--font-size-double-pica-group-a, inherit)',
      lineHeightGroupD: 'var(--line-height-double-pica-group-d, inherit)',
      fontFamily: 'var(--gel-font-variant-serif-bold-font-family, inherit)',
      fontWeight: 'var(--gel-font-variant-serif-bold-font-weight, inherit)',
    },
  ] as const)(
    'should set the typography custom properties for size $size and font variant $fontVariant',
    ({
      size,
      fontVariant,
      fontSizeGroupA,
      lineHeightGroupD,
      fontFamily,
      fontWeight,
    }) => {
      render(
        <Text size={size} fontVariant={fontVariant}>
          Hello World!
        </Text>,
      );

      const { style } = screen.getByText('Hello World!');

      expect(style.getPropertyValue('--gel-font-size-group-a')).toBe(
        fontSizeGroupA,
      );
      expect(style.getPropertyValue('--gel-line-height-group-d')).toBe(
        lineHeightGroupD,
      );
      expect(style.getPropertyValue('--gel-font-family')).toBe(fontFamily);
      expect(style.getPropertyValue('--gel-font-weight')).toBe(fontWeight);
    },
  );

  it('should keep the generated typography properties when the style prop adds other styles', () => {
    render(<Text style={{ textDecoration: 'underline' }}>Hello World!</Text>);

    const { style } = screen.getByText('Hello World!');

    expect(style.textDecoration).toBe('underline');
    expect(style.getPropertyValue('--gel-font-size-group-a')).toBe(
      'var(--font-size-pica-group-a, inherit)',
    );
  });

  it('should let the style prop override the generated typography properties', () => {
    render(
      <Text style={{ '--gel-font-size-group-a': '2rem' } as CSSProperties}>
        Hello World!
      </Text>,
    );

    expect(
      screen
        .getByText('Hello World!')
        .style.getPropertyValue('--gel-font-size-group-a'),
    ).toBe('2rem');
  });
});
