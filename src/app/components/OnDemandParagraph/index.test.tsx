import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import OnDemandParagraph from '.';

describe('OnDemandParagraph', () => {
  it.each(['news', 'arabic'] as const)(
    'renders the supplied text and attributes for %s',
    service => {
      render(
        <OnDemandParagraph
          idAttr="synopsis"
          testid="summary"
          text="Example text"
        />,
        { service },
      );

      const paragraph = screen.getByTestId('summary');
      expect(paragraph.tagName).toBe('P');
      expect(paragraph).toHaveAttribute('id', 'synopsis');
      expect(paragraph).toHaveTextContent('Example text');
    },
  );

  it('omits optional attributes when not supplied', () => {
    render(<OnDemandParagraph text="Example text" />);

    const paragraph = screen.getByText('Example text');
    expect(paragraph).not.toHaveAttribute('id');
    expect(paragraph).not.toHaveAttribute('data-testid');
  });

  it.each([undefined, null, ''])('renders nothing for missing text', text => {
    const { container } = render(<OnDemandParagraph text={text} />);

    expect(container).toBeEmptyDOMElement();
  });
});
