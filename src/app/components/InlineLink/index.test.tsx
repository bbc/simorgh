import { render, screen } from '../react-testing-library-with-providers';
import InlineLink from '.';
import styles from './index.module.scss';

const setCurrentLocation = (location: string) => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  /* @ts-expect-error  */
  delete window.location;
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  /* @ts-expect-error  */
  window.location = new URL(location);
};

describe('InlineLink', () => {
  it('should render the inline link in an anchor element with correct href attribute', () => {
    render(
      <InlineLink to="/mundo/articles/ce42wzqr2mko" text="Hello World!" />,
    );

    const anchorEl = screen.getByText('Hello World!');

    expect(anchorEl.nodeName).toBe('A');
    expect(anchorEl).toHaveAttribute('href', '/mundo/articles/ce42wzqr2mko');
    expect(anchorEl).toHaveClass(styles.self);
    expect(anchorEl).toHaveClass('focusIndicatorReducedWidth');
  });

  it('should preserve its default focus class when a custom class is provided', () => {
    render(
      <InlineLink
        to="/mundo/articles/ce42wzqr2mko"
        text="Hello World!"
        className="custom-link"
      />,
    );

    const anchorEl = screen.getByText('Hello World!');

    expect(anchorEl).toHaveClass('custom-link');
    expect(anchorEl).toHaveClass('focusIndicatorReducedWidth');
  });

  it('should render only the text, without a link, when the URL is malformed', () => {
    render(<InlineLink to="https://" text="Broken link" />);

    expect(screen.getByText('Broken link')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('should render rich inline children in place of the text prop', () => {
    render(
      <InlineLink to="/mundo/articles/ce42wzqr2mko">
        <b>Hello</b> World!
      </InlineLink>,
    );

    const anchorEl = screen.getByRole('link');

    expect(anchorEl).toHaveTextContent('Hello World!');
    expect(anchorEl).toHaveClass(styles.self);
  });

  it('should let a consumer supply its own aria-label when rendering children', () => {
    render(
      <InlineLink to="https://google.com" aria-label="Google, externo">
        <b>Google</b>
      </InlineLink>,
    );

    expect(screen.getByRole('link')).toHaveAttribute(
      'aria-label',
      'Google, externo',
    );
  });

  it.each`
    to                                | currentLocation
    ${'/'}                            | ${'https://localhost'}
    ${'/'}                            | ${'https://bbc.com'}
    ${'/mundo/articles/ce42wzqr2mko'} | ${'https://bbc.com'}
    ${'mundo/articles/ce42wzqr2mko'}  | ${'https://bbc.com'}
    ${'/russian'}                     | ${'https://bbc.com'}
    ${'/ukrainian/features-62913090'} | ${'https://www.bbc.com'}
    ${'/korean/features-62910648'}    | ${'https://bbc.com'}
    ${'/news'}                        | ${'https://www.bbc.co.uk'}
    ${'/news/live/uk-62902778'}       | ${'https://bbc.co.uk'}
    ${'/russian'}                     | ${'https://www.bbcrussian.com'}
    ${'/russan'}                      | ${'https://bbcrussian.com'}
  `(
    'should render the internal inline link without an aria-label when navigating to "$to" from "$currentLocation"',
    ({ to, currentLocation }) => {
      setCurrentLocation(currentLocation);

      render(<InlineLink to={to} text="Hello World!" />);

      expect(screen.getByText('Hello World!')).not.toHaveAttribute(
        'aria-label',
      );
    },
  );

  it.each`
    service           | variant      | expected
    ${'afaanoromoo'}  | ${'default'} | ${'Google alaan'}
    ${'afrique'}      | ${'default'} | ${'Google, externe'}
    ${'amharic'}      | ${'default'} | ${'Google, ውጫዊ'}
    ${'arabic'}       | ${'default'} | ${'Google، خارجي '}
    ${'archive'}      | ${'default'} | ${'Google, external'}
    ${'azeri'}        | ${'default'} | ${'Google, BBC-dən kənar'}
    ${'bengali'}      | ${'default'} | ${'Google, বাইরের'}
    ${'burmese'}      | ${'default'} | ${'Google, ပြင်ပစာမျက်နှာ'}
    ${'cymrufyw'}     | ${'default'} | ${'Google, dolen allanol'}
    ${'gahuza'}       | ${'default'} | ${'Google, bivuye ahandi'}
    ${'gujarati'}     | ${'default'} | ${'Google, બહારની'}
    ${'hausa'}        | ${'default'} | ${'Google, waje'}
    ${'hindi'}        | ${'default'} | ${'Google, बाहरी'}
    ${'igbo'}         | ${'default'} | ${'Google, na mpụta'}
    ${'indonesia'}    | ${'default'} | ${'Google, eksternal'}
    ${'japanese'}     | ${'default'} | ${'Google は外部ページです'}
    ${'korean'}       | ${'default'} | ${'Google, 외부 사이트'}
    ${'kyrgyz'}       | ${'default'} | ${'Google, баракчалар'}
    ${'marathi'}      | ${'default'} | ${'Google, बाहेर'}
    ${'mundo'}        | ${'default'} | ${'Google, externo'}
    ${'naidheachdan'} | ${'default'} | ${'Google, taobh a-muigh'}
    ${'nepali'}       | ${'default'} | ${'Google, बाह्य'}
    ${'news'}         | ${'default'} | ${'Google, external'}
    ${'pashto'}       | ${'default'} | ${'Google، بهرنی'}
    ${'persian'}      | ${'default'} | ${'Google، خارجی'}
    ${'pidgin'}       | ${'default'} | ${'Google, outside'}
    ${'portuguese'}   | ${'default'} | ${'Google, externo'}
    ${'punjabi'}      | ${'default'} | ${'Google, ਬਾਹਰੀ'}
    ${'russian'}      | ${'default'} | ${'Google, внешняя'}
    ${'scotland'}     | ${'default'} | ${'Google, external'}
    ${'sport'}        | ${'default'} | ${'Google, external'}
    ${'sinhala'}      | ${'default'} | ${'Google, බාහිර'}
    ${'somali'}       | ${'default'} | ${'Google, kale'}
    ${'swahili'}      | ${'default'} | ${'Google, ya nje'}
    ${'tamil'}        | ${'default'} | ${'Google, வெளி'}
    ${'telugu'}       | ${'default'} | ${'Google, ఇతర'}
    ${'thai'}         | ${'default'} | ${'Google, จากภายนอก'}
    ${'tigrinya'}     | ${'default'} | ${'Google, ደጋዊ'}
    ${'serbian'}      | ${'cyr'}     | ${'Google, спољна'}
    ${'serbian'}      | ${'lat'}     | ${'Google, spoljna'}
    ${'turkce'}       | ${'default'} | ${'Google, dış'}
    ${'ukchina'}      | ${'simp'}    | ${'Google, 外部'}
    ${'ukchina'}      | ${'trad'}    | ${'Google, 外部'}
    ${'ukrainian'}    | ${'default'} | ${'Google, зовнішнє'}
    ${'urdu'}         | ${'default'} | ${'Google، بیرو'}
    ${'uzbek'}        | ${'cyr'}     | ${'Google, ташқи'}
    ${'uzbek'}        | ${'lat'}     | ${'Google, taşqi'}
    ${'vietnamese'}   | ${'default'} | ${'Google, bên ngoài'}
    ${'yoruba'}       | ${'default'} | ${'Google, ìta'}
    ${'zhongwen'}     | ${'simp'}    | ${'Google, 外部'}
    ${'zhongwen'}     | ${'trad'}    | ${'Google, 外部'}
  `(
    'should render the external inline link with a localised "external" message in the aria-label for the $service service',
    ({ service, variant, expected }) => {
      render(<InlineLink to="https://google.com" text="Google" />, {
        service,
        variant,
      });

      expect(screen.getByText('Google')).toHaveAttribute(
        'aria-label',
        expected,
      );
    },
  );

  it.each`
    size             | scale
    ${'atlas'}       | ${'atlas'}
    ${'canon'}       | ${'canon'}
    ${'doublePica'}  | ${'double-pica'}
    ${'greatPrimer'} | ${'great-primer'}
    ${'bodyCopy'}    | ${'body-copy'}
    ${'longPrimer'}  | ${'long-primer'}
  `(
    'should apply responsive $size font size and line height aliases',
    ({ size, scale }) => {
      render(
        <InlineLink
          to="/mundo/articles/ce42wzqr2mko"
          text="Hello World!"
          size={size}
        />,
      );

      const { style } = screen.getByText('Hello World!');

      expect(style.getPropertyValue('--gel-font-size')).toBe(
        `var(--font-size-${scale}, inherit)`,
      );
      expect(style.getPropertyValue('--gel-line-height')).toBe(
        `var(--line-height-${scale}, inherit)`,
      );
      expect(style.getPropertyValue('--gel-font-size-group-a')).toBe('');
    },
  );

  it('should not set size custom properties when no size is provided so the parent size is inherited', () => {
    render(
      <InlineLink to="/mundo/articles/ce42wzqr2mko" text="Hello World!" />,
    );

    const { style } = screen.getByText('Hello World!');

    expect(style.getPropertyValue('--gel-font-size')).toBe('');
    expect(style.getPropertyValue('--gel-line-height')).toBe('');
  });

  it('should preserve caller inline styles alongside typography custom properties', () => {
    render(
      <InlineLink
        to="/mundo/articles/ce42wzqr2mko"
        text="Hello World!"
        size="pica"
        style={{ color: 'red' }}
      />,
    );

    const { style } = screen.getByText('Hello World!');

    expect(style.color).toBe('red');
    expect(style.getPropertyValue('--gel-font-size')).toBe(
      'var(--font-size-pica, inherit)',
    );
  });

  it('should pass font variant custom properties to the rendered link', () => {
    render(
      <InlineLink
        to="/mundo/articles/ce42wzqr2mko"
        text="Hello World!"
        fontVariant="sansBold"
      />,
    );

    const inlineLink = screen.getByText('Hello World!');

    expect(inlineLink.style.getPropertyValue('--gel-font-family')).toBeTruthy();
    expect(inlineLink.style.getPropertyValue('--gel-font-style')).toBeTruthy();
    expect(inlineLink.style.getPropertyValue('--gel-font-weight')).toBeTruthy();
  });
});
