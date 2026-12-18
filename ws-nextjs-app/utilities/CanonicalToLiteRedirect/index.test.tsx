import { renderToStaticMarkup } from 'react-dom/server';
import CanonicalToLiteRedirect, {
  OptOutOfLiteRedirect,
  optOutScript,
  redirectScript,
} from '.';

describe('LiteRedirect', () => {
  it('does not redirect a user who opted out on a 2G connection', () => {
    const replace = jest.fn();
    const setItem = jest.fn();
    const mockWindow = {
      navigator: { connection: { effectiveType: '2g' } },
      location: { pathname: '/pidgin/articles/example', replace },
      localStorage: { isOptedIntoLiteRedirect: 'false', setItem },
    } as unknown as Window;

    redirectScript(mockWindow);
    expect(replace).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
  });

  it('renders the redirect script with its nonce', () => {
    const markup = renderToStaticMarkup(
      <CanonicalToLiteRedirect nonce="request-nonce" />,
    );
    expect(markup).toContain('nonce="request-nonce"');
    expect(markup).toContain('isOptedIntoLiteRedirect');
  });

  it('renders an opt-out script that listens for clicks on opt-out links', () => {
    const markup = renderToStaticMarkup(<OptOutOfLiteRedirect />);
    expect(markup).toContain('[data-opt-out-lite]');
    expect(markup).toContain('addEventListener');
    expect(markup).toContain("'false'");
  });
  it.each([
    {
      effectiveType: 'randomValue',
      expectedRedirect: false,
    },
    {
      effectiveType: 'slow-2g',
      expectedRedirect: true,
    },
    {
      effectiveType: '2g',
      expectedRedirect: true,
    },
    {
      effectiveType: '3g',
      expectedRedirect: false,
    },
    {
      effectiveType: '4g',
      expectedRedirect: false,
    },
  ])(
    `When the client is on $effectiveType then expect redirect should be $expectRedirect`,
    ({ effectiveType, expectedRedirect }) => {
      const mockWindow = {
        navigator: {
          connection: {
            effectiveType,
          },
        },
        location: {
          replace: jest.fn(),
          href: 'https://www.somepath.com/',
          pathname: '/pidgin/articles/czrzwn80zjmo',
        },
        localStorage: {
          setItem: jest.fn(),
        },
      } as unknown as Window;

      redirectScript(mockWindow);
      const replaceCallStack = (mockWindow.location.replace as jest.Mock).mock
        .calls[0]?.[0];

      const hasRedirected = Boolean(replaceCallStack);

      expect(hasRedirected).toBe(expectedRedirect);
    },
  );

  it('should set the isOptedIntoLiteRedirect cache value to true on inital redirect', () => {
    const mockWindow = {
      navigator: {
        connection: {
          effectiveType: '2g',
        },
      },
      location: {
        replace: jest.fn(),
        href: 'https://www.somepath.com/',
        pathname: '/pidgin/articles/czrzwn80zjmo',
      },
      localStorage: {
        setItem: jest.fn(),
      },
    } as unknown as Window;

    redirectScript(mockWindow);
    const setItemCallStack = (mockWindow.localStorage.setItem as jest.Mock).mock
      .calls[0];

    expect(setItemCallStack).toStrictEqual(['isOptedIntoLiteRedirect', 'true']);
  });

  it('should set the isOptedIntoLiteRedirect cache value to false on when the user clicks on the data-opt-out-lite link', () => {
    const mockWindow = {
      localStorage: {
        setItem: jest.fn(),
      },
    } as unknown as Window;

    optOutScript(mockWindow);
    const setItemCallStack = (mockWindow.localStorage.setItem as jest.Mock).mock
      .calls[0];

    expect(setItemCallStack).toStrictEqual([
      'isOptedIntoLiteRedirect',
      'false',
    ]);
  });
});
