import Heading from '.';
import { render, screen } from '../react-testing-library-with-providers';

describe('Heading', () => {
  it('should render the heading text in an h1 element', async () => {
    render(<Heading level={1}>Hello World!</Heading>);

    expect(screen.getByText('Hello World!').nodeName).toBe('H1');
  });

  it('should render the heading text in an h2 element', async () => {
    render(<Heading level={2}>Hello World!</Heading>);

    expect(screen.getByText('Hello World!').nodeName).toBe('H2');
  });

  it('should render the heading typography and reset the margin', async () => {
    render(<Heading level={1}>Hello World!</Heading>);

    const heading = screen.getByText('Hello World!');

    expect(heading).toHaveStyle({ margin: 0 });
    expect(heading.style.getPropertyValue('--gel-font-size-group-a')).toBe(
      'var(--font-size-canon-group-a, inherit)',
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
        .style.getPropertyValue('--gel-font-size-group-a'),
    ).toBe('var(--font-size-double-pica-group-a, inherit)');
  });
});
