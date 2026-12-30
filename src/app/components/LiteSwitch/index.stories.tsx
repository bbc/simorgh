import Switch from '.';
import { ServiceContextProvider } from '#app/contexts/ServiceContext';
import { RequestContextProvider } from '#app/contexts/RequestContext';
import { StoryArgs, StoryProps } from '#app/models/types/storybook';
import readme from './README.md';
import BrandContainer from '#app/legacy/containers/Brand';

const Component = ({
  service,
  isLite,
}: Pick<StoryProps, 'service' | 'isLite'>) => (
  <RequestContextProvider
    pageType={'article'}
    pathname={''}
    service={service}
    isLite={isLite}
  >
    <ServiceContextProvider service={service}>
      <BrandContainer>
        <Switch />
      </BrandContainer>
    </ServiceContextProvider>
  </RequestContextProvider>
);

export default {
  title: 'Components/LiteSwitch',
  parameters: {
    docs: { readme },
  },
  Component,
};

export const ExampleSwitch = (
  _: StoryArgs,
  { service, isLite }: StoryProps,
) => <Component service={service} isLite={isLite} />;
