import {
  AllTheProviders,
  act,
  fireEvent,
  render,
  within,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import useViewTracker from '#app/hooks/useViewTracker';
import useHydrationDetection from '#app/hooks/useHydrationDetection';
import { sendEventBeacon } from '#app/components/ATIAnalytics/beacon';
import sendBeacon from '#app/lib/analyticsUtils/sendBeacon';
import { UGC_PAGE } from '#app/routes/utils/pageTypes';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import mockIdctaConfig from '#app/contexts/AccountContext/mocks';
import mundoFixture from '#data/mundo/send/test2qq3x8vt.json';
import hindiSignInRequiredFixture from '#data/hindi/send/u50853345.json';
import { service as hindiServiceConfig } from '#app/lib/config/services/hindi';
import { service as mundoServiceConfig } from '#app/lib/config/services/mundo';
import { service as wsServiceConfig } from '#app/lib/config/services/ws';
import { GROUP_3_MIN_WIDTH } from '#app/components/ThemeProvider/mediaQueries';
import { matchers } from '@emotion/jest';
import { UGC_COMPONENT_NAMES } from './analytics.const';
import UGCPageLayout from './UGCPageLayout';
import { PageProps } from './types';
import fallbackTranslations from './fallbackTranslations';

jest.mock('#app/hooks/useViewTracker');
jest.mock('#app/hooks/useHydrationDetection');
jest.mock('#app/components/ATIAnalytics/beacon');
jest.mock('#app/lib/analyticsUtils/sendBeacon');

jest.mock('next/router', () => ({
  useRouter: () => ({
    query: { id: '123' },
  }),
}));

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

expect.extend(matchers);

const renderOptions = {
  service: 'hindi' as const,
  idctaConfig: mockIdctaConfig,
};

const hindiTranslations = hindiServiceConfig.default.translations;
const mundoTranslations = mundoServiceConfig.default.translations;
const wsTranslations = wsServiceConfig.default.translations;
const trackingRenderOptions = {
  ...renderOptions,
  pageType: UGC_PAGE,
  pageMetadata: {
    type: UGC_PAGE,
    atiAnalytics: { pageIdentifier: 'hindi.send.page' },
  },
  toggles: { eventTracking: { enabled: true } },
};

describe('UGC Page Layout', () => {
  let container: HTMLElement;
  const signInRequiredHeading = hindiTranslations.ugc?.signInRequiredHeading;

  beforeAll(() => {
    const translations = [
      signInRequiredHeading,
      hindiTranslations.ugc?.signInRequiredDescription,
      hindiTranslations.account?.signIn,
      hindiTranslations.account?.register,
      hindiTranslations.accountPromoBanner?.buttonSeparatorText,
      mundoTranslations.ugc?.signInRequiredHeading,
      mundoTranslations.ugc?.signInRequiredDescription,
      mundoTranslations.account?.signIn,
      mundoTranslations.account?.register,
      wsTranslations.account?.signIn,
      wsTranslations.account?.register,
    ];
    expect(translations).not.toContain(undefined);
    expect(translations).not.toContain('');
  });

  beforeEach(async () => {
    jest.restoreAllMocks();
    jest.clearAllMocks();

    jest.mocked(useViewTracker).mockReturnValue({ ref: jest.fn() });
    jest.mocked(useHydrationDetection).mockReturnValue(true);
    mockMatchMedia();
  });

  describe('Sign-in gate', () => {
    const pageData = hindiSignInRequiredFixture.data as PageProps['pageData'];

    it('Shows the translated sign-in gate when the visitor is signed out', async () => {
      const viewRef = jest.fn();
      jest.mocked(useViewTracker).mockReturnValueOnce({ ref: viewRef });
      const { container: signInPageContainer } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, renderOptions),
      );

      expect(signInPageContainer.querySelector('form')).not.toBeInTheDocument();

      expect(
        within(signInPageContainer).getByRole('heading', {
          level: 1,
          name: signInRequiredHeading,
        }),
      ).toBeInTheDocument();

      expect(
        within(signInPageContainer).getByText(
          text => text === hindiTranslations.ugc?.signInRequiredDescription,
        ),
      ).toBeInTheDocument();
      expect(useViewTracker).toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_ACCESS,
      });
      expect(useViewTracker).not.toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_SCREEN,
      });
      expect(viewRef).toHaveBeenCalledWith(
        signInPageContainer.querySelector('h1'),
      );

      const signInLink = within(signInPageContainer).getByRole('link', {
        name: hindiTranslations.account?.signIn,
      });
      const registerLink = within(signInPageContainer).getByRole('link', {
        name: hindiTranslations.account?.register,
      });

      expect(signInLink).toHaveAttribute(
        'href',
        expect.stringContaining(mockIdctaConfig.signin_url),
      );
      expect(registerLink).toHaveAttribute(
        'href',
        expect.stringContaining(mockIdctaConfig.register_url),
      );
      expect(
        within(signInPageContainer).getByText(
          text =>
            text === hindiTranslations.accountPromoBanner?.buttonSeparatorText,
          { selector: 'p' },
        ),
      ).toBeInTheDocument();
    });

    it('Uses the translations for another service', async () => {
      const { getByRole, getByText } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, {
          service: 'mundo',
          idctaConfig: mockIdctaConfig,
        }),
      );

      expect(
        getByRole('heading', {
          level: 1,
          name: mundoTranslations.ugc?.signInRequiredHeading,
        }),
      ).toBeInTheDocument();
      expect(
        getByText(
          text => text === mundoTranslations.ugc?.signInRequiredDescription,
        ),
      ).toBeInTheDocument();

      expect(
        getByRole('link', {
          name: mundoTranslations.account?.signIn,
        }),
      ).toBeInTheDocument();
      expect(
        getByRole('link', {
          name: mundoTranslations.account?.register,
        }),
      ).toBeInTheDocument();
    });

    it('Provides a focusable skip-to-content target', async () => {
      const { getByRole, container: signInPageContainer } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, renderOptions),
      );
      const target = getByRole('heading', {
        level: 1,
        name: signInRequiredHeading,
      });

      expect(target).toHaveAttribute('id', 'content');
      expect(target).toHaveAttribute('tabindex', '-1');
      expect(signInPageContainer.querySelectorAll('#content')).toHaveLength(1);
      target.focus();
      expect(target).toHaveFocus();
    });

    it('Uses fallback gate copy when the service has no UGC translations', async () => {
      const { getByRole, getByText } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, {
          service: 'ws',
          idctaConfig: mockIdctaConfig,
        }),
      );

      expect(
        getByRole('heading', {
          level: 1,
          name: fallbackTranslations.signInRequiredHeading,
        }),
      ).toBeInTheDocument();
      expect(
        getByText(fallbackTranslations.signInRequiredDescription),
      ).toBeInTheDocument();
      expect(
        getByRole('link', {
          name: wsTranslations.account?.signIn,
        }),
      ).toBeInTheDocument();
      expect(
        getByRole('link', {
          name: wsTranslations.account?.register,
        }),
      ).toBeInTheDocument();
    });

    it('Renders the form when the visitor is signed in', async () => {
      const { container: formContainer } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, {
          ...renderOptions,
          idctaConfig: { ...mockIdctaConfig, initialIsSignedIn: true },
        }),
      );

      expect(formContainer.querySelector('form')).toBeInTheDocument();
      expect(
        within(formContainer).queryByRole('heading', {
          name: signInRequiredHeading,
        }),
      ).not.toBeInTheDocument();
    });

    it('Does not show the registration link when no registration URL is available', async () => {
      const { container: signInPageContainer } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, {
          ...renderOptions,
          idctaConfig: {
            ...mockIdctaConfig,
            register_url: undefined as unknown as string,
          },
        }),
      );

      expect(
        signInPageContainer.querySelector(
          `a[href^="${mockIdctaConfig.register_url}"]`,
        ),
      ).not.toBeInTheDocument();
    });

    it.each([
      ['signIn', UGC_COMPONENT_NAMES.SIGN_IN],
      ['register', UGC_COMPONENT_NAMES.REGISTER],
    ] as const)('tracks the %s authentication CTA', async (action, name) => {
      const { getByRole } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, trackingRenderOptions),
      );

      jest.mocked(sendEventBeacon).mockClear();
      fireEvent.click(
        getByRole('link', { name: hindiTranslations.account?.[action] }),
      );

      await waitFor(() =>
        expect(sendEventBeacon).toHaveBeenCalledWith(
          expect.objectContaining({
            campaignID: 'ugc-page',
            componentName: name,
          }),
        ),
      );
      expect(sendEventBeacon).toHaveBeenCalledTimes(1);
    });

    it('does not track authentication CTAs when event tracking is disabled', async () => {
      const { getByRole } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, {
          ...trackingRenderOptions,
          toggles: { eventTracking: { enabled: false } },
        }),
      );
      const signInLink = getByRole('link', {
        name: hindiTranslations.account?.signIn,
      });
      signInLink.addEventListener('click', event => event.preventDefault());

      fireEvent.click(signInLink);

      expect(sendEventBeacon).not.toHaveBeenCalled();
    });

    it('initialises page tracking for a signed-in visitor', async () => {
      await act(() =>
        render(<UGCPageLayout pageData={pageData} />, {
          ...trackingRenderOptions,
          idctaConfig: { ...mockIdctaConfig, initialIsSignedIn: true },
        }),
      );

      expect(useViewTracker).toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_SCREEN,
      });
      expect(useViewTracker).not.toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_ACCESS,
      });
      await waitFor(() =>
        expect(sendBeacon).toHaveBeenCalledWith(
          expect.objectContaining({
            eventDetails: { eventName: 'pageView' },
            params: expect.objectContaining({
              page: expect.objectContaining({ name: 'hindi.send.page' }),
            }),
          }),
          expect.any(Object),
        ),
      );
    });

    it.each([
      ['missing Account configuration', null],
      [
        'unavailable Account despite an initial signed-in state',
        {
          ...mockIdctaConfig,
          'id-availability': 'RED',
          initialIsSignedIn: true,
        },
      ],
    ] as const)('Keeps required forms hidden with %s', async (_, config) => {
      const { container: signInPageContainer } = await act(() =>
        render(<UGCPageLayout pageData={pageData} />, {
          service: 'hindi',
          idctaConfig: config,
        }),
      );

      expect(signInPageContainer.querySelector('form')).not.toBeInTheDocument();
      expect(
        within(signInPageContainer).getByRole('heading', { level: 1 })
          .textContent,
      ).toEqual(signInRequiredHeading);
      expect(
        signInPageContainer.querySelector('a[href=""]'),
      ).not.toBeInTheDocument();
      if (config) {
        expect(within(signInPageContainer).getAllByRole('link')).toEqual([
          expect.objectContaining({ href: config.unavailable_url }),
          expect.objectContaining({ href: config.unavailable_url }),
        ]);
      } else {
        expect(
          within(signInPageContainer).queryByRole('link'),
        ).not.toBeInTheDocument();
      }
    });

    it('Updates the required form when authentication changes after render', async () => {
      const renderPage = (initialIsSignedIn: boolean) => (
        <AllTheProviders
          {...renderOptions}
          idctaConfig={{ ...mockIdctaConfig, initialIsSignedIn }}
        >
          <UGCPageLayout pageData={pageData} />
        </AllTheProviders>
      );
      const { container: formContainer, rerender } = await act(() =>
        render(renderPage(false)),
      );

      expect(formContainer.querySelector('form')).not.toBeInTheDocument();

      jest.mocked(useViewTracker).mockClear();
      act(() => rerender(renderPage(true)));
      expect(formContainer.querySelector('form')).toBeInTheDocument();
      expect(useViewTracker).toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_SCREEN,
      });
      expect(useViewTracker).not.toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_ACCESS,
      });

      jest.mocked(useViewTracker).mockClear();
      act(() => rerender(renderPage(false)));
      expect(formContainer.querySelector('form')).not.toBeInTheDocument();
      expect(useViewTracker).toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_ACCESS,
      });
      expect(useViewTracker).not.toHaveBeenCalledWith({
        componentName: UGC_COMPONENT_NAMES.FORM_SCREEN,
      });
      expect(
        formContainer.querySelector(`a[href^="${mockIdctaConfig.signin_url}"]`),
      ).toBeInTheDocument();
    });
  });

  describe.each([false, undefined])(
    'Optional sign-in with signinRequired=%s',
    signinRequired => {
      it.each([
        ['signed out', mockIdctaConfig],
        ['missing Account configuration', null],
        [
          'Account unavailable',
          { ...mockIdctaConfig, 'id-availability': 'RED' },
        ],
      ] as const)('Keeps the form accessible with %s', async (_, config) => {
        const pageData =
          hindiSignInRequiredFixture.data as PageProps['pageData'];
        const { container: formContainer } = await act(() =>
          render(
            <UGCPageLayout
              pageData={{
                ...pageData,
                settings: { ...pageData.settings, signinRequired },
              }}
            />,
            { ...renderOptions, idctaConfig: config },
          ),
        );

        expect(formContainer.querySelector('form')).toBeInTheDocument();
        expect(useViewTracker).toHaveBeenCalledWith({
          componentName: UGC_COMPONENT_NAMES.FORM_SCREEN,
        });
        expect(useViewTracker).not.toHaveBeenCalledWith({
          componentName: UGC_COMPONENT_NAMES.FORM_ACCESS,
        });
        expect(
          within(formContainer).queryByRole('heading', {
            name: signInRequiredHeading,
          }),
        ).not.toBeInTheDocument();
      });
    },
  );

  describe('Default campaign', () => {
    beforeEach(async () => {
      ({ container } = await act(() =>
        render(
          <UGCPageLayout
            pageData={mundoFixture.data as PageProps['pageData']}
          />,
        ),
      ));
    });

    it('Renders a level 1 heading', () => {
      const level1Heading = container.querySelector('h1');
      expect(level1Heading).toBeInTheDocument();
      expect(level1Heading?.innerHTML).toEqual('Escríbenos');
    });

    it('Renders a description', () => {
      const description = container.innerHTML.includes(
        'En BBC Mundo nos importa tu punto de vista.',
      );
      expect(description).toBeTruthy();
    });

    it('Renders a form', () => {
      const form = container.querySelector('form');
      expect(form).toBeInTheDocument();
    });

    it('Renders a submit button within the form', () => {
      const submitButton = container.querySelector('button[type=submit]');
      expect(submitButton).toBeInTheDocument();
    });

    it('tracks the submit only once front-end validation passes', async () => {
      const xhrSend = jest.fn();
      jest.spyOn(window, 'XMLHttpRequest').mockImplementation(
        () =>
          ({
            open: jest.fn(),
            send: xhrSend,
            upload: {},
          }) as unknown as XMLHttpRequest,
      );

      const { container: formContainer } = await act(() =>
        render(
          <UGCPageLayout
            pageData={mundoFixture.data as PageProps['pageData']}
          />,
          {
            ...trackingRenderOptions,
            idctaConfig: {
              ...mockIdctaConfig,
              initialIsSignedIn: true,
            },
          },
        ),
      );
      const submitButton = formContainer.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement;
      const fillField = (id: string, value: string) =>
        fireEvent.change(
          formContainer.querySelector(`#${id}`) as HTMLInputElement,
          { target: { value } },
        );

      jest.mocked(sendEventBeacon).mockClear();
      await act(async () => {
        fireEvent.click(submitButton);
      });

      expect(sendEventBeacon).not.toHaveBeenCalled();
      expect(xhrSend).not.toHaveBeenCalled();

      fillField('txt49018765', 'Name');
      fillField('txt49018835', 'name@example.com');
      fillField('txt49019016', 'Question');
      await act(async () => {
        fireEvent.click(submitButton);
      });

      expect(sendEventBeacon).toHaveBeenCalledTimes(1);
      expect(sendEventBeacon).toHaveBeenCalledWith(
        expect.objectContaining({
          componentName: UGC_COMPONENT_NAMES.FORM_SUBMIT,
        }),
      );
      expect(xhrSend).toHaveBeenCalledTimes(1);
    });
  });

  describe('Lite', () => {
    it.each([
      {
        scenario: 'an open campaign',
        service: 'mundo' as const,
        fixture: mundoFixture,
        noJsHeading: mundoTranslations.ugc?.noJsHeading,
        noJsDescription: mundoTranslations.ugc?.noJsDescription,
      },
      {
        scenario: 'a sign-in required campaign, using fallback translations',
        service: 'hindi' as const,
        fixture: hindiSignInRequiredFixture,
        noJsHeading: fallbackTranslations.noJsHeading,
        noJsDescription: fallbackTranslations.noJsDescription,
      },
    ])(
      'Shows the no-JS message instead of the form for $scenario',
      async ({ service, fixture, noJsHeading, noJsDescription }) => {
        const { container: liteContainer } = await act(() =>
          render(
            <UGCPageLayout pageData={fixture.data as PageProps['pageData']} />,
            { ...renderOptions, service, isLite: true },
          ),
        );

        expect(liteContainer.querySelector('form')).not.toBeInTheDocument();
        expect(
          liteContainer.querySelector('main noscript'),
        ).not.toBeInTheDocument();
        expect(
          within(liteContainer).getByRole('heading', {
            level: 1,
            name: noJsHeading,
          }),
        ).toBeInTheDocument();
        expect(
          within(liteContainer).getByText(noJsDescription as string),
        ).toBeInTheDocument();
      },
    );
  });
});

describe('UGC Page Layout background', () => {
  const media = GROUP_3_MIN_WIDTH.replace('@media ', '');

  beforeEach(() => {
    jest.restoreAllMocks();
    mockMatchMedia();
  });

  const renderWithSettings = async (
    settings: PageProps['pageData']['settings'],
  ) => {
    const pageData = {
      ...(mundoFixture.data as PageProps['pageData']),
      settings,
    };

    return act(() => render(<UGCPageLayout pageData={pageData} />));
  };

  it('Falls back to the gradient background and no fixed attachment when pageBackgroundTemplateUrl is absent', async () => {
    const { getByTestId } = await renderWithSettings({
      replyEmailAddress: 'test@bbc.co.uk',
      retentionPeriodDays: '270',
    });

    const backgroundElement = getByTestId('ugc-page-background');

    expect(backgroundElement).toHaveStyleRule('background', /linear-gradient/, {
      media,
    });
    expect(backgroundElement).not.toHaveStyleRule('background-attachment', {
      media,
    });
  });
});
