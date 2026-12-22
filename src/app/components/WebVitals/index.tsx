import { use } from 'react';

import useWebVitals from '@bbc/web-vitals';

import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import { PageTypes } from '#app/models/types/global';
import { UserContext } from '#contexts/UserContext';
import useToggle from '#hooks/useToggle';

type Props = {
  pageType?: PageTypes | null;
};

const WebVitals = ({ pageType }: Props) => {
  const { personalisationEnabled } = use(UserContext);
  const { enabled, value: toggleSampleRate } = useToggle('webVitalsMonitoring');
  const isWebVitalsEnabled = personalisationEnabled && enabled;

  const sampleRate = Number(
    toggleSampleRate || getEnvConfig().SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE,
  );

  const wsPageType = pageType
    ? `WS-${pageType.replace(/\s+/g, '-').toUpperCase()}`
    : null;

  if (!wsPageType) {
    // eslint-disable-next-line no-console
    console.error('Web Vitals: No page type to report');
  }

  const webVitalsConfig = {
    enabled: isWebVitalsEnabled,
    reportingEndpoint: getEnvConfig().SIMORGH_WEBVITALS_REPORTING_ENDPOINT,
    sampleRate,
    ...(wsPageType && {
      reportParams: {
        pageType: wsPageType,
      },
    }),
  };

  useWebVitals(webVitalsConfig);
  return null;
};

export default WebVitals;
