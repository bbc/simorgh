/* eslint-disable no-underscore-dangle */
import { Helmet } from 'react-helmet';
import { render } from '#app/components/react-testing-library-with-providers';
import { RequestContextProvider } from '#contexts/RequestContext';
import { UserContext } from '#contexts/UserContext';
import ComscoreAnalytics from '.';

jest.mock('#app/lib/utilities/getEnvConfig', () => ({
  getEnvConfig: jest.fn(() => ({
    SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN: 'https://static.files.bbci.co.uk',
    SIMORGH_PUBLIC_STATIC_ASSETS_PATH: '/ws/simorgh-assets/public/',
  })),
}));

const toggles = (enabled: boolean) => ({
  comscoreAnalytics: { enabled },
});

describe('ComscoreAnalytics', () => {
  beforeEach(() => {
    window._comscore = [];
  });

  it.each([false, true])(
    'does not render or enqueue analytics when disabled (isAmp: %s)',
    isAmp => {
      const { container } = render(<ComscoreAnalytics />, {
        isAmp,
        toggles: toggles(false),
      });

      expect(container).toBeEmptyDOMElement();
      expect(window._comscore).toEqual([]);
    },
  );

  it('renders AMP analytics when the country-based cookie banner is not shown', () => {
    const { container } = render(<ComscoreAnalytics />, {
      isAmp: true,
      showCookieBannerBasedOnCountry: false,
      toggles: toggles(true),
    });

    const analytics = container.querySelector('amp-analytics[type="comscore"]');
    const script = analytics?.querySelector('script[type="application/json"]');
    expect(script).toBeInTheDocument();
    expect(JSON.parse(script?.textContent || '')).toEqual({
      vars: { c2: '17986528' },
      extraUrlParams: { comscorekw: 'amp' },
    });
    expect(window._comscore).toEqual([]);
  });

  it('omits AMP analytics when the country-based cookie banner is shown', () => {
    const { container } = render(<ComscoreAnalytics />, {
      isAmp: true,
      showCookieBannerBasedOnCountry: true,
      toggles: toggles(true),
    });

    expect(container).toBeEmptyDOMElement();
    expect(window._comscore).toEqual([]);
  });

  it.each([
    [false, ''],
    [true, '1'],
  ])(
    'renders the canonical script and queues personalisation=%s',
    (personalisationEnabled, csUcfr) => {
      render(
        <RequestContextProvider
          pageType="article"
          pathname="/news/articles/example"
          service="news"
          nonce="test-nonce"
          showCookieBannerBasedOnCountry
        >
          <UserContext.Provider
            value={{
              cookiePolicy: '',
              updateCookiePolicy: jest.fn(),
              personalisationEnabled,
            }}
          >
            <ComscoreAnalytics />
          </UserContext.Provider>
        </RequestContextProvider>,
        { toggles: toggles(true) },
      );

      const { scriptTags, noscriptTags } = Helmet.peek();
      expect(scriptTags[0]).toMatchObject({
        async: true,
        type: 'text/javascript',
        nonce: 'test-nonce',
        src: 'https://static.files.bbci.co.uk/ws/simorgh-assets/public/static/js/comscore/main-1.0.js',
      });
      expect(noscriptTags[0].innerHTML).toContain(
        '<img src="https://sb.scorecardresearch.com/p?c1=2&c2=17986528&cv=2.0&cj=1" />',
      );
      expect(window._comscore).toEqual([
        { c1: '2', c2: '17986528', cs_ucfr: csUcfr },
      ]);
    },
  );

  it('preserves queued entries and records changes to personalisation', () => {
    window._comscore = [{ c1: 'existing', c2: 'existing', cs_ucfr: '' }];
    const user = {
      cookiePolicy: '',
      updateCookiePolicy: jest.fn(),
      personalisationEnabled: false,
    };
    const { rerender } = render(
      <UserContext.Provider value={user}>
        <ComscoreAnalytics />
      </UserContext.Provider>,
      { toggles: toggles(true) },
    );

    rerender(
      <UserContext.Provider value={{ ...user, personalisationEnabled: true }}>
        <ComscoreAnalytics />
      </UserContext.Provider>,
    );

    expect(window._comscore).toEqual([
      { c1: 'existing', c2: 'existing', cs_ucfr: '' },
      { c1: '2', c2: '17986528', cs_ucfr: '' },
      { c1: '2', c2: '17986528', cs_ucfr: '1' },
    ]);
  });
});
