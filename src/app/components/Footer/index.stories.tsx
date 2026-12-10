import { RequestContextProvider } from '#app/contexts/RequestContext';
import { ServiceContextProvider } from '#app/contexts/ServiceContext';
import ThemeProvider from '#app/components/ThemeProvider';
import { Services, Variants } from '#app/models/types/global';
import Footer from '.';
import metadata from './metadata.json';

type Props = {
  service: Services;
  variant?: Variants;
  isAmp?: boolean;
  withAds?: boolean;
};

type StoryContext = { service: Services; variant: Variants };

const Component = ({
  service,
  variant,
  isAmp = false,
  withAds = false,
}: Props) => (
  <RequestContextProvider
    isAmp={isAmp}
    isApp={false}
    pageType="article"
    pathname=""
    service={service}
    showAdsBasedOnLocation={withAds}
  >
    <ServiceContextProvider service={service} variant={variant}>
      <ThemeProvider service={service} variant={variant}>
        <Footer />
      </ThemeProvider>
    </ServiceContextProvider>
  </RequestContextProvider>
);

export default {
  title: 'Components/Footer',
  Component,
  parameters: {
    chromatic: {
      viewports: [
        239, // Group 0
        399, // Group 1
        599, // Group 2
        899, // Group 3
        1007, // Group 4
        1280, // Group 5
      ],
    },
    metadata,
  },
};

export const Example = (_: unknown, { service, variant }: StoryContext) => (
  <Component service={service} variant={variant} />
);

export const ExampleAMP = (_: unknown, { service, variant }: StoryContext) => (
  <Component service={service} variant={variant} isAmp />
);

export const WithAdsEnabled = (
  _: unknown,
  { service, variant }: StoryContext,
) => <Component service={service} variant={variant} withAds />;

export const HindiCollectiveNewsroomPublication = (
  _: unknown,
  { variant }: StoryContext,
) => <Component service="hindi" variant={variant} />;

HindiCollectiveNewsroomPublication.globals = {
  service: { service: 'hindi', variant: 'default' },
};

export const SportWithoutTrustProjectLink = (
  _: unknown,
  { variant }: StoryContext,
) => <Component service="sport" variant={variant} />;

SportWithoutTrustProjectLink.globals = {
  service: { service: 'sport', variant: 'default' },
};

export const WorldServiceGlobalHomepage = () => <Component service="ws" />;

WorldServiceGlobalHomepage.globals = {
  service: { service: 'ws', variant: 'default' },
};
