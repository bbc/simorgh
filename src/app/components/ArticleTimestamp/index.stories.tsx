import { ReactNode } from 'react';
import WithTimeMachine from '#testHelpers/withTimeMachine';
import { ServiceContextProvider } from '#app/contexts/ServiceContext';
import { Services } from '#app/models/types/global';
import ArticleTimestamp from '.';
import { subtractTimeDifference, TimeDifference } from './testHelpers';
import readme from './README.md';
import metadata from './metadata.json';

// 1 January 2025 22:00 in the viewer's local time, because "today" is
// compared in local time and the 11 and 12 hour fixtures must still be today.
const storyNow = new Date(2025, 0, 1, 22).getTime();

const before = (timeDifference: TimeDifference) =>
  subtractTimeDifference(storyNow, timeDifference);

const threeHoursAgo = before({ hours: 3 });
const fiveHoursAgo = before({ hours: 5 });
const elevenHoursAgo = before({ hours: 11 });
const twelveHoursAgo = before({ hours: 12 });
const twentyFourHoursAgo = before({ hours: 24, seconds: 1 });
const twoDaysAgo = before({ days: 2 });
const threeDaysAgo = before({ days: 3 });

export default {
  title: 'Components/ArticleTimestamp',
  component: ArticleTimestamp,
  decorators: [
    (story: () => ReactNode) => (
      <WithTimeMachine
        dateString={new Date(storyNow).toISOString()}
        timestamp={storyNow}
      >
        {story()}
      </WithTimeMachine>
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
