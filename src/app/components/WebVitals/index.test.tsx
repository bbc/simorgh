import Cookie from 'js-cookie';
import { renderToString } from 'react-dom/server';
import useWebVitals from '@bbc/web-vitals';
import { ToggleContextProvider } from '#contexts/ToggleContext';
import { UserContextProvider } from '#contexts/UserContext';
import { getProcessEnvAppVariables } from '#app/lib/utilities/getEnvConfig';
import { render } from '../react-testing-library-with-providers';
import WebVitals from '.';

jest.mock('@bbc/web-vitals');

describe('WebVitals', () => {
  const endpoint = process.env.SIMORGH_WEBVITALS_REPORTING_ENDPOINT;
  const defaultSampleRate = process.env.SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE;
  const clientEnv = window.SIMORGH_ENV_VARS;

  beforeEach(() => {
    process.env.SIMORGH_WEBVITALS_REPORTING_ENDPOINT = 'endpoint';
    process.env.SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE = '20';
  });

  afterEach(() => {
    if (endpoint === undefined)
      delete process.env.SIMORGH_WEBVITALS_REPORTING_ENDPOINT;
    else process.env.SIMORGH_WEBVITALS_REPORTING_ENDPOINT = endpoint;
    if (defaultSampleRate === undefined)
      delete process.env.SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE;
    else
      process.env.SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE = defaultSampleRate;
    window.SIMORGH_ENV_VARS = clientEnv;
    Cookie.remove('ckns_policy');
    jest.clearAllMocks();
  });

  it.each([
    [false, false, false],
    [true, false, false],
    [false, true, false],
    [true, true, true],
  ])(
    'passes toggle %s and personalisation %s as enabled %s',
    (toggle, personalisation, enabled) => {
      Cookie.set('ckns_policy', personalisation ? '001' : '000');
      render(<WebVitals pageType="STY" />, {
        toggles: { webVitalsMonitoring: { enabled: toggle } },
      });

      expect(useWebVitals).toHaveBeenCalledWith({
        enabled,
        reportingEndpoint: 'endpoint',
        sampleRate: 20,
        reportParams: { pageType: 'WS-STY' },
      });
    },
  );

  it.each([
    [65, 65],
    [0, 20],
    ['0', 0],
    [undefined, 20],
  ])('uses the existing sample-rate fallback for %s', (value, sampleRate) => {
    Cookie.set('ckns_policy', '001');
    render(<WebVitals pageType="live  radio" />, {
      toggles: { webVitalsMonitoring: { enabled: true, value } },
    });

    expect(useWebVitals).toHaveBeenCalledWith({
      enabled: true,
      reportingEndpoint: 'endpoint',
      sampleRate,
      reportParams: { pageType: 'WS-LIVE-RADIO' },
    });
  });

  it('passes a missing toggle through without enabling tracking', () => {
    Cookie.set('ckns_policy', '001');
    render(<WebVitals pageType="STY" />);

    expect(useWebVitals).toHaveBeenCalledWith({
      enabled: null,
      reportingEndpoint: 'endpoint',
      sampleRate: 20,
      reportParams: { pageType: 'WS-STY' },
    });
  });

  it('uses the client environment when present', () => {
    window.SIMORGH_ENV_VARS = {
      ...getProcessEnvAppVariables(),
      SIMORGH_WEBVITALS_REPORTING_ENDPOINT: 'client-endpoint',
      SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE: '35',
    };
    Cookie.set('ckns_policy', '001');
    render(<WebVitals pageType="STY" />, {
      toggles: { webVitalsMonitoring: { enabled: true } },
    });

    expect(useWebVitals).toHaveBeenCalledWith({
      enabled: true,
      reportingEndpoint: 'client-endpoint',
      sampleRate: 35,
      reportParams: { pageType: 'WS-STY' },
    });
  });

  it('passes through missing environment configuration', () => {
    delete process.env.SIMORGH_WEBVITALS_REPORTING_ENDPOINT;
    delete process.env.SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE;
    render(<WebVitals pageType="STY" />, {
      toggles: { webVitalsMonitoring: { enabled: true } },
    });

    expect(useWebVitals).toHaveBeenCalledWith({
      enabled: false,
      reportingEndpoint: undefined,
      sampleRate: NaN,
      reportParams: { pageType: 'WS-STY' },
    });
  });

  it('logs a missing page type and still calls the hook', () => {
    const error = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    render(<WebVitals />, {
      toggles: { webVitalsMonitoring: { enabled: true } },
    });

    expect(useWebVitals).toHaveBeenCalledWith({
      enabled: false,
      reportingEndpoint: 'endpoint',
      sampleRate: 20,
    });
    expect(error).toHaveBeenCalledWith('Web Vitals: No page type to report');
    error.mockRestore();
  });

  it('calls the hook during server rendering when directly rendered', () => {
    Cookie.set('ckns_policy', '001');
    renderToString(
      <ToggleContextProvider
        toggles={{ webVitalsMonitoring: { enabled: true } }}
      >
        <UserContextProvider>
          <WebVitals pageType="STY" />
        </UserContextProvider>
      </ToggleContextProvider>,
    );

    expect(useWebVitals).toHaveBeenCalledWith({
      enabled: true,
      reportingEndpoint: 'endpoint',
      sampleRate: 20,
      reportParams: { pageType: 'WS-STY' },
    });
  });
});
