import { render, screen } from '../react-testing-library-with-providers';
import VisuallyHiddenHeadline from './index';

describe('VisuallyHiddenHeadline', () => {
  it('renders the headline text as a visually hidden, focusable h1', () => {
    render(
      <VisuallyHiddenHeadline
        blocks={[
          {
            model: {
              blocks: [
                {
                  model: {
                    text: 'Article headline',
                  },
                },
              ],
            },
          },
        ]}
      />,
    );

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Article headline',
    });

    expect(heading).toHaveAttribute('id', 'content');
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveClass('visuallyHiddenText');
    heading.focus();
    expect(document.activeElement).toBe(heading);
  });

  it.each([
    undefined,
    [],
    [null],
    [{ model: null }],
    [{ model: { blocks: null } }],
    [{ model: { blocks: [] } }],
    [{ model: { blocks: [null] } }],
    [{ model: { blocks: [{ model: null }] } }],
    [{ model: { blocks: [{ model: {} }] } }],
    [{ model: { blocks: [{ model: { text: '' } }] } }],
  ])('renders nothing when headline text is absent or malformed', blocks => {
    const { container } = render(<VisuallyHiddenHeadline blocks={blocks} />);

    expect(container).toBeEmptyDOMElement();
  });
});
