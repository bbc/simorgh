import { createRef } from 'react';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import InlineSpan from '.';

describe('InlineSpan', () => {
  it.each([
    ['persian', 'en', 'English text'],
    ['news', 'fa', 'متن فارسی'],
  ] as const)(
    'renders inline text with its language in the %s service',
    (service, language, text) => {
      render(<InlineSpan lang={language}>{text}</InlineSpan>, { service });

      const span = screen.getByText(text);
      expect(span.tagName).toBe('SPAN');
      expect(span).toHaveAttribute('lang', language);
    },
  );

  it('forwards a class, attributes and ref', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <InlineSpan ref={ref} className="custom" data-testid="inline">
        Text
      </InlineSpan>,
    );

    expect(screen.getByTestId('inline')).toHaveClass('inlineSpan', 'custom');
    expect(ref.current).toBe(screen.getByTestId('inline'));
  });

  it('supports changing the rendered element', () => {
    render(<InlineSpan as="em">Emphasised text</InlineSpan>);

    expect(screen.getByText('Emphasised text').tagName).toBe('EM');
  });
});
