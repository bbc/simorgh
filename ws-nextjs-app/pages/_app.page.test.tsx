import { lazy, Suspense, use, type PropsWithChildren } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AppProps } from 'next/app';
import { renderToString } from 'react-dom/server.node';
import {
  act,
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import { AccountContext } from '#app/contexts/AccountContext';
import { ReverbParamsContext } from '#app/contexts/ReverbParamsContext';
import loadQueryConsumer from '#app/contexts/QueryContext/loadQueryConsumer';
import mockIdctaConfig from '#app/contexts/AccountContext/mocks';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import EmbedHtml from '#app/components/Embeds/EmbedHtml';
import { AV_EMBEDS } from '#app/routes/utils/pageTypes';
import CustomApp from './_app.page';

jest.mock('#app/components/ThemeProvider', () =>
  jest.requireActual('#app/components/ThemeProvider/__mocks__'),
);

jest.mock('#app/components/PageLayoutWrapper', () => ({
  __esModule: true,
  default: ({ children }: PropsWithChildren) => children,
}));

jest.mock('#app/components/ThemeProviderSCSSModules', () => ({
  __esModule: true,
  default: ({
    children,
    service,
    variant,
  }: PropsWithChildren<{ service: string; variant?: string }>) => (
    <div data-testid="scss-theme" data-service={service} data-variant={variant}>
      {children}
    </div>
  ),
}));

const QueryStatus = () => {
  useQueryClient();
  return <p>Query ready</p>;
};

const ArticleTracking = () => {
  const { reverbParams } = use(ReverbParamsContext);
  const freshness =
    reverbParams.params.page.additionalProperties?.experience_presentation;

  return (
    <div data-testid="article-tracking" data-freshness={freshness}>
      {freshness ?? 'unavailable'}
    </div>
  );
};

describe('CustomApp', () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  it('does not define or inherit getInitialProps', () => {
    expect(CustomApp).not.toHaveProperty('getInitialProps');
  });

  it('uses the service SCSS theme for AV embeds and their errors', async () => {
    const Page = () => <p>AV embed content</p>;
    const pageProps: Parameters<typeof CustomApp>[0]['pageProps'] = {
      service: 'serbian',
      variant: 'cyr',
      isAmp: false,
      isAvEmbeds: true,
      serverSideExperiments: null,
      pageData: { metadata: { type: AV_EMBEDS } },
      pageType: AV_EMBEDS,
      pathname: '/serbian/av-embeds/example',
      status: 404,
      showAdsBasedOnLocation: false,
      navItems: null,
      idctaConfig: null,
      toggles: {},
    };
    const appProps = {
      Component: Page,
      pageProps,
      router: {} as AppProps['router'],
    };

    const { rerender } = render(<CustomApp {...appProps} />);

    expect(await screen.findByTestId('scss-theme')).toHaveAttribute(
      'data-service',
      'serbian',
    );
    expect(screen.getByTestId('scss-theme')).toHaveAttribute(
      'data-variant',
      'cyr',
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.queryByText('AV embed content')).not.toBeInTheDocument();

    rerender(
      <CustomApp {...appProps} pageProps={{ ...pageProps, status: 200 }} />,
    );

    expect(screen.getByText('AV embed content')).toBeInTheDocument();
    expect(screen.getByTestId('scss-theme')).toHaveAttribute(
      'data-service',
      'serbian',
    );
    expect(screen.getByTestId('scss-theme')).toHaveAttribute(
      'data-variant',
      'cyr',
    );
    expect(screen.queryByRole('main')).not.toBeInTheDocument();
  });

  it.each([
    { hours: 0, expected: undefined },
    { hours: 24, expected: 'superFresh' },
    { hours: 72, expected: 'Fresh' },
  ])(
    'retains the server freshness when hydration crosses the $hours-hour boundary',
    async ({ hours, expected }) => {
      const timeUpdated = '2026-12-01T00:00:00Z';
      const referenceTime =
        Date.parse(timeUpdated) + hours * 60 * 60 * 1000 - 1;
      const now = jest.spyOn(Date, 'now').mockReturnValue(referenceTime);
      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      try {
        const pageProps: Parameters<typeof CustomApp>[0]['pageProps'] = {
          service: 'portuguese',
          isAmp: false,
          serverSideExperiments: null,
          articleFreshnessReferenceTime: referenceTime,
          pageData: {
            metadata: {
              type: 'article',
              atiAnalytics: { contentType: 'article', timeUpdated },
            },
          },
          pageType: 'article',
          pathname: '/portuguese/articles/ckq5ne65q14go',
          status: 200,
          showAdsBasedOnLocation: false,
          navItems: null,
          idctaConfig: null,
          toggles: {},
        };
        const appProps = {
          Component: ArticleTracking,
          pageProps,
          router: {} as AppProps['router'],
        };
        const initialRender = render(<CustomApp {...appProps} />);
        await screen.findByTestId('article-tracking');
        initialRender.unmount();

        const container = document.body.appendChild(
          document.createElement('div'),
        );
        container.innerHTML = renderToString(<CustomApp {...appProps} />);

        expect(consoleError).not.toHaveBeenCalled();
        expect(container.innerHTML).toContain('data-testid="article-tracking"');
        expect(
          container
            .querySelector('[data-testid="article-tracking"]')
            ?.getAttribute('data-freshness'),
        ).toBe(expected ?? null);

        now.mockReturnValue(referenceTime + 1);
        const onRecoverableError = jest.fn();
        render(<CustomApp {...appProps} />, {
          container,
          hydrate: true,
          onRecoverableError,
        });

        expect(
          screen.getByTestId('article-tracking').getAttribute('data-freshness'),
        ).toBe(expected ?? null);
        expect(screen.getByTestId('article-tracking')).toHaveTextContent(
          expected ?? 'unavailable',
        );
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(consoleError).not.toHaveBeenCalled();
      } finally {
        now.mockRestore();
        consoleError.mockRestore();
      }
    },
  );

  it('preserves VJ DOM while signing in, loading query code and signing out', async () => {
    const pending = Promise.withResolvers<{
      default: typeof QueryStatus;
    }>();
    const Authenticated = lazy(() =>
      loadQueryConsumer(pending.promise).then(Component => ({
        default: Component,
      })),
    );

    const Page = () => {
      const { isArticlePersonalizationEnabled } = use(AccountContext);
      return (
        <>
          <EmbedHtml embeddableContent='<div id="vj-content">VJ content</div>' />
          {isArticlePersonalizationEnabled && (
            <Suspense fallback={<p>Loading query code</p>}>
              <Authenticated />
            </Suspense>
          )}
        </>
      );
    };

    const pageProps: Parameters<typeof CustomApp>[0]['pageProps'] = {
      service: 'portuguese',
      isAmp: false,
      serverSideExperiments: null,
      pageData: { metadata: { type: 'article' } },
      pageType: 'article',
      pathname: '/portuguese/articles/ckq5ne65q14go',
      status: 200,
      showAdsBasedOnLocation: false,
      navItems: null,
      idctaConfig: mockIdctaConfig,
      toggles: {
        uasPersonalization: { enabled: true, value: 'portuguese' },
      },
    };
    const appProps = {
      Component: Page,
      pageProps,
      router: {} as AppProps['router'],
    };

    const { rerender } = render(<CustomApp {...appProps} />);
    const embed = await screen.findByTestId('embed');
    const vjContent = screen.getByText('VJ content');
    const generatedContent = document.createElement('p');
    generatedContent.textContent = 'Generated by VJ script';
    vjContent.appendChild(generatedContent);

    const expectEmbedPreserved = () => {
      expect(screen.getByTestId('embed')).toBe(embed);
      expect(screen.getByText('Generated by VJ script')).toBe(generatedContent);
    };

    rerender(
      <CustomApp
        {...appProps}
        pageProps={{
          ...appProps.pageProps,
          idctaConfig: { ...mockIdctaConfig, initialIsSignedIn: true },
        }}
      />,
    );

    expect(screen.getByText('Loading query code')).toBeInTheDocument();
    expectEmbedPreserved();

    await act(async () => {
      pending.resolve({ default: QueryStatus });
    });

    expect(screen.getByText('Query ready')).toBeInTheDocument();
    expectEmbedPreserved();

    rerender(<CustomApp {...appProps} />);

    expect(screen.queryByText('Query ready')).not.toBeInTheDocument();
    expectEmbedPreserved();
  });
});
