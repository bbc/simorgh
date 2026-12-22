import { PropsWithChildren } from 'react';

import { renderHook } from '#app/components/react-testing-library-with-providers';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import { VIEW_EVENT } from '../analytics.const';
import extractATITrackingProps from '.';

const directDetails = {
  componentName: 'promo',
  experimentName: 'direct_experiment',
  experimentVariant: 'direct_variant',
  sendOptimizelyEvents: false,
};

const inExperiment =
  (experimentVariant: string | null) =>
  ({ children }: PropsWithChildren) => (
    <ExperimentProvider
      experimentName="context_experiment"
      experimentVariant={experimentVariant}
    >
      {children}
    </ExperimentProvider>
  );

const extract = (
  wrapper?: ReturnType<typeof inExperiment>,
  eventTrackingData = directDetails,
) =>
  renderHook(
    () => extractATITrackingProps({ eventTrackingData, eventType: VIEW_EVENT }),
    { wrapper },
  ).result.current;

describe('extractATITrackingProps experiment attribution', () => {
  it('uses the details passed in outside an <Experiment>', () => {
    expect(extract()).toEqual(
      expect.objectContaining({
        experimentName: 'direct_experiment',
        experimentVariant: 'direct_variant',
        sendOptimizelyEvents: false,
      }),
    );
  });

  it('uses the nearest <Experiment> and sends Optimizely events when bucketed', () => {
    expect(extract(inExperiment('variant'))).toEqual(
      expect.objectContaining({
        experimentName: 'context_experiment',
        experimentVariant: 'variant',
        sendOptimizelyEvents: true,
      }),
    );
  });

  it('falls back to the details passed in when not bucketed', () => {
    expect(extract(inExperiment(null))).toEqual(
      expect.objectContaining({
        experimentName: 'direct_experiment',
        experimentVariant: 'direct_variant',
        sendOptimizelyEvents: false,
      }),
    );
  });

  it('uses the experiment passed in by callers outside render', () => {
    const extracted = extractATITrackingProps({
      eventTrackingData: directDetails,
      eventType: VIEW_EVENT,
      eventTrackingContextFromHook: {} as never,
      experimentContextFromHook: {
        experimentName: 'context_experiment',
        experimentVariant: 'variant',
      },
    });

    expect(extracted).toEqual(
      expect.objectContaining({
        experimentName: 'context_experiment',
        experimentVariant: 'variant',
        sendOptimizelyEvents: true,
      }),
    );
  });
});
