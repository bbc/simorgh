import { ReactNode } from 'react';
import WithTimeMachine from '#testHelpers/withTimeMachine';
import { ServiceContextProvider } from '#app/contexts/ServiceContext';
import { Services } from '#app/models/types/global';
import ArticleTimestamp from '.';
import { timestampGenerator } from './testHelpers';
import readme from './README.md';
import metadata from './metadata.json';

const threeHoursAgo = timestampGenerator({ hours: 3 });
const fiveHoursAgo = timestampGenerator({ hours: 5 });
const elevenHoursAgo = timestampGenerator({ hours: 11 });
const twelveHoursAgo = timestampGenerator({ hours: 12 });
const twentyFourHoursAgo = timestampGenerator({
  hours: 24,
  seconds: 1,
});
const twoDaysAgo = timestampGenerator({ days: 2 });
const threeDaysAgo = timestampGenerator({ days: 3 });

export default {
  title: 'Components/ArticleTimestamp',
  component: ArticleTimestamp,
  decorators: [
    (story: () => ReactNode) => (
      // @ts-expect-error use default params
      <WithTimeMachine>{story()}</WithTimeMachine>
    ),
  ],
  parameters: { docs: { readme }, metadata, chromatic: { disable: true } },
  args: { popOut: false },
};

export const A = {
  args: { firstPublished: threeHoursAgo, lastPublished: threeHoursAgo },
  name: 'lastPublished === firstPublished and firstPublished < 10 hours ago',
};

export const B = {
  args: { firstPublished: elevenHoursAgo, lastPublished: elevenHoursAgo },
  name: 'lastPublished === firstPublished and firstPublished today and > 10 hours ago',
};

export const C = {
  args: {
    firstPublished: twentyFourHoursAgo,
    lastPublished: twentyFourHoursAgo,
  },
  name: 'lastPublished === firstPublished and firstPublished before today',
};

export const D = {
  args: { firstPublished: fiveHoursAgo, lastPublished: threeHoursAgo },
  name: 'lastPublished today < 10 hours ago and firstPublished today < 10 hours ago',
};

export const E = {
  args: { firstPublished: twelveHoursAgo, lastPublished: elevenHoursAgo },
  name: 'lastPublished today more than 10 hours ago and firstPublished today more than 10 hours ago',
};

export const F = {
  args: { firstPublished: threeDaysAgo, lastPublished: threeDaysAgo },
  name: 'lastPublished before today and firstPublished same day as lastPublished',
};

export const G = {
  args: { firstPublished: threeDaysAgo, lastPublished: twoDaysAgo },
  name: 'lastPublished before today, !==firstPublished day and firstPublished before today',
};

export const H = {
  args: { firstPublished: threeDaysAgo, lastPublished: elevenHoursAgo },
  name: 'lastPublished today and more than 10 hours ago and firstPublished before today',
};

// Timezone and locale migration checks for Moment → Temporal
const timezoneLocaleServices: { service: Services; label: string }[] = [
  { service: 'news', label: 'English (Europe/London)' },
  { service: 'azeri', label: 'Azeri (Asia/Baku)' },
  { service: 'persian', label: 'Persian (GMT, Jalali calendar)' },
  { service: 'arabic', label: 'Arabic (GMT, RTL)' },
  { service: 'portuguese', label: 'Portuguese (America/Sao_Paulo)' },
  { service: 'nepali', label: 'Nepali (Asia/Kathmandu)' },
];

const dstBoundaryTimestamp = Date.UTC(2021, 2, 28, 1, 0, 0); // 28 March 2021 01:00 UTC (DST boundary)
const fixedOlderTimestamp = Date.UTC(2021, 2, 27, 12, 0, 0); // 27 March 2021 12:00 UTC

export const TimezoneAndLocaleChecks = {
  render: () => (
    <div>
      {timezoneLocaleServices.map(({ service, label }) => (
        <ServiceContextProvider key={service} service={service}>
          <div
            style={{
              marginBottom: '2rem',
              padding: '1rem',
              border: '1px solid #ccc',
            }}
          >
            <strong>{label}</strong>
            <div style={{ marginTop: '0.5rem' }}>
              <ArticleTimestamp
                firstPublished={fixedOlderTimestamp}
                lastPublished={dstBoundaryTimestamp}
              />
            </div>
          </div>
        </ServiceContextProvider>
      ))}
    </div>
  ),
  parameters: { chromatic: { disable: false } },
  tags: ['!dev'],
};
