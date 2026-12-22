import { createRef } from 'react';

import { render, screen } from '../react-testing-library-with-providers';
import Heading from '.';

describe('Heading', () => {
  it('should render the heading text in an h1 element', async () => {
    render(<Heading level={1}>Hello World!</Heading>);

    expect(screen.getByText('Hello World!').nodeName).toBe('H1');
  });

  it('should render the heading text in an h2 element', async () => {
    render(<Heading level={2}>Hello World!</Heading>);

    expect(screen.getByText('Hello World!').nodeName).toBe('H2');
  });

  it('should render heading typography and apply the reset class', async () => {
    render(<Heading level={1}>Hello World!</Heading>);

    const heading = screen.getByText('Hello World!');

    expect(heading).toHaveClass('heading');
    expect(heading.style.getPropertyValue('--gel-font-size')).toBe(
      'var(--font-size-canon, inherit)',
    );
    expect(heading.style.getPropertyValue('--gel-font-weight')).toBe(
      'var(--gel-font-variant-sans-bold-font-weight, inherit)',
    );
  });

  it('should use the size prop for the heading typography', async () => {
    render(
      <Heading level={2} size="doublePica">
        Hello World!
      </Heading>,
    );

    expect(
      screen
        .getByText('Hello World!')
        .style.getPropertyValue('--gel-font-size'),
    ).toBe('var(--font-size-double-pica, inherit)');
  });

  it('should preserve the caller class name alongside the margin reset', () => {
    render(
      <Heading level={1} className="consumer-heading">
        Hello World!
      </Heading>,
    );

    expect(screen.getByText('Hello World!')).toHaveClass(
      'heading',
      'consumer-heading',
    );
  });

  it('should support a strong element without heading semantics and forward its ref', () => {
    const ref = createRef<HTMLElement>();

    render(
      <Heading as="strong" level={1} ref={ref}>
        Faux headline
      </Heading>,
    );

    expect(screen.getByText('Faux headline').tagName).toBe('STRONG');
    expect(screen.queryByRole('heading', { name: 'Faux headline' })).toBeNull();
    expect(ref.current?.tagName).toBe('STRONG');
  });
});
