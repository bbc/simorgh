import { ResonanceMode } from '@bbc/resonance';
import { Platforms } from '#app/models/types/global';
import * as getEnvConfigModule from '#app/lib/utilities/getEnvConfig';
import * as genericLabelHelpers from '..';
import {
  buildResonancePageViewModel,
  buildActivationEventModel,
  buildReverbAnalyticsModel,
  buildReverbEventModel,
  buildErrorEventModel,
} from '.';

jest.mock('#app/lib/utilities/getEnvConfig', () => ({
  __esModule: true,
  ...jest.requireActual('#app/lib/utilities/getEnvConfig'),
}));

jest.mock('..', () => ({
  __esModule: true,
  ...jest.requireActual('..'),
}));

const mockAndSet = ({ name, source }, response) => {
  source[name] = jest.fn(); // eslint-disable-line no-param-reassign
  source[name].mockImplementation(() => response);
};

const analyticsUtilFunctions = [
  { name: 'getAppType', source: genericLabelHelpers },
  { name: 'getHref', source: genericLabelHelpers },
  { name: 'getReferrer', source: genericLabelHelpers },
  { name: 'isLocServeCookieSet', source: genericLabelHelpers },
  { name: 'sanitise', source: genericLabelHelpers },
];

describe('atiUrl', () => {
  beforeEach(() => {
    analyticsUtilFunctions.forEach(func => {
      mockAndSet(func, func.name);
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Resonance', () => {
    describe('buildResonancePageViewModel', () => {
      const input = {
        appName: 'news-pidgin',
        contentId: 'urn:bbc:optimo:asset:c0000000001o',
        contentType: 'article',
        language: 'pcm',
        statsDestination: 'statsDestination',
        destinationSiteId: 12345,
        hashedId: null,
        pageIdentifier: 'pidgin.articles.c0000000001o.page',
        producerName: 'PIDGIN',
        platform: 'canonical' as Platforms,
        categoryName: 'categoryName',
        ldpThingIds: 'ldpThingIds',
        ldpThingLabels: 'ldpThingLabels',
        libraryVersion: 'libraryVersion',
        pageTitle: 'pageTitle',
        nationsProducer: '',
        timePublished: '2018-01-01T12:01:00.123Z',
        timeUpdated: '2018-01-01T14:00:00.456Z',
      };

      it('should return the correct Resonance analytics model', () => {
        const result = buildResonancePageViewModel(input);

        expect(result.resonanceProperties).toEqual({
          mode: ResonanceMode.TEST,
        });
        expect(result.baseProperties).toEqual({
          app: { name: 'news-pidgin', type: 'getAppType' },
          destination: 'statsDestination',
          pageName: 'pidgin.articles.c0000000001o.page',
          producer: 'PIDGIN',
          siteId: 12345,
        });
        expect(result.pageviewProperties).toEqual({
          contentId: 'urn:bbc:optimo:asset:c0000000001o',
          contentType: 'article',
          language: 'pcm',
          ldpIds: 'ldpThingIds',
          ldpTags: 'ldpThingLabels',
          pubUpdateDate: '2018-01-01T14:00:00Z',
          publicationDate: '2018-01-01T12:01:00Z',
          referrerUrl: 'getReferrer',
        });
      });

      it('should omit publication dates that are not valid dates', () => {
        const result = buildResonancePageViewModel({
          ...input,
          timePublished: 'not-a-date',
          timeUpdated: 'not-a-date',
        });

        expect(result.pageviewProperties).not.toHaveProperty('publicationDate');
        expect(result.pageviewProperties).not.toHaveProperty('pubUpdateDate');
      });

      it('should omit optional fields when no value is provided', () => {
        const result = buildResonancePageViewModel({
          ...input,
          timePublished: '',
          timeUpdated: '',
          ldpThingLabels: '',
          ldpThingIds: '',
          categoryName: '',
        });

        expect(result.pageviewProperties).not.toHaveProperty('publicationDate');
        expect(result.pageviewProperties).not.toHaveProperty('pubUpdateDate');
        expect(result.pageviewProperties).not.toHaveProperty('ldpTags');
        expect(result.pageviewProperties).not.toHaveProperty('ldpIds');
        expect(result.pageviewProperties).not.toHaveProperty('section');
      });

      it('should suffix app name with "-app" when platform is app', () => {
        const result = buildResonancePageViewModel({
          ...input,
          platform: 'app' as Platforms,
        });

        expect(result.baseProperties.app).toEqual({
          name: 'news-pidgin-app',
          type: 'getAppType',
        });
      });

      it('should pass hashedId through as hashedUserId when provided', () => {
        const result = buildResonancePageViewModel({
          ...input,
          hashedId: 'abc123hasheduser',
        });

        expect(result.baseProperties.hashedUserId).toBe('abc123hasheduser');
      });

      it('should use LIVE mode when SIMORGH_APP_ENV is live', () => {
        jest
          .spyOn(getEnvConfigModule, 'getEnvConfig')
          .mockReturnValue({ SIMORGH_APP_ENV: 'live' } as ReturnType<
            typeof getEnvConfigModule.getEnvConfig
          >);

        const result = buildResonancePageViewModel(input);

        expect(result.resonanceProperties.mode).toBe(ResonanceMode.LIVE);
      });
    });
  });

  describe('Reverb', () => {
    describe('buildReverbAnalyticsModel', () => {
      const input = {
        appName: 'news',
        campaigns: [
          {
            campaignId: '1',
            campaignName: 'campaign1',
          },
          {
            campaignId: '2',
            campaignName: 'campaign2',
          },
        ],
        categoryName: 'categoryName',
        contentId: 'contentId',
        contentType: 'contentType',
        language: 'language',
        ldpThingIds: 'ldpThingIds',
        ldpThingLabels: 'ldpThingLabels',
        libraryVersion: 'libraryVersion',
        pageIdentifier: 'pageIdentifier',
        pageTitle: 'pageTitle',
        platform: 'canonical' as Platforms,
        producerName: 'producerName',
        nationsProducer: '',
        statsDestination: 'statsDestination',
        timePublished: 'timePublished',
        timeUpdated: 'timeUpdated',
      };

      it('should return the correct Reverb analytics model', () => {
        const reverbAnalyticsModel = buildReverbAnalyticsModel(input);

        const pageParams = {
          contentId: 'contentId',
          contentType: 'contentType',
          destination: 'statsDestination',
          name: 'pageIdentifier',
          producer: 'producerName',
          additionalProperties: {
            app_name: 'news',
            app_type: 'getAppType',
            content_language: 'language',
            product_platform: null,
            referrer_url: 'getReferrer',
            x5: 'getHref',
            x8: 'libraryVersion',
            x9: 'sanitise',
            x10: '',
            x11: 'timePublished',
            x12: 'timeUpdated',
            x13: 'ldpThingLabels',
            x14: 'ldpThingIds',
            x16: 'campaign1~campaign2',
            x17: 'categoryName',
            x18: 'isLocServeCookieSet',
          },
        };
        const userParams = {
          isSignedIn: false,
          hashedId: null,
          isPersonalisationOn: false,
        };

        expect(reverbAnalyticsModel.params.page).toEqual(pageParams);
        expect(reverbAnalyticsModel.params.user).toEqual(userParams);

        expect(reverbAnalyticsModel.eventDetails).toEqual({
          eventName: 'pageView',
        });
      });

      it('should return the correct Reverb analytics model for AMP', () => {
        const reverbAnalyticsModel = buildReverbAnalyticsModel({
          ...input,
          platform: 'amp' as Platforms,
        });

        const pageParams = {
          contentId: 'contentId',
          contentType: 'contentType',
          destination: 'statsDestination',
          name: 'pageIdentifier',
          producer: 'producerName',
          additionalProperties: {
            app_name: 'news',
            app_type: 'getAppType',
            content_language: 'language',
            product_platform: null,
            referrer_url: 'getReferrer',
            x5: 'getHref',
            x8: 'libraryVersion',
            x9: 'sanitise',
            x10: '',
            x11: 'timePublished',
            x12: 'timeUpdated',
            x13: 'ldpThingLabels',
            x14: 'ldpThingIds',
            x16: 'campaign1~campaign2',
            x17: 'categoryName',
            x18: 'isLocServeCookieSet',
          },
        };
        const userParams = {
          isSignedIn: false,
          hashedId: null,
          isPersonalisationOn: false,
        };

        expect(reverbAnalyticsModel.params.page).toEqual(pageParams);
        expect(reverbAnalyticsModel.params.user).toEqual(userParams);

        expect(reverbAnalyticsModel.eventDetails).toEqual({
          eventName: 'pageView',
        });
      });

      it('should add experiment fields if experimentVariant is present', () => {
        const reverbAnalyticsModel = buildReverbAnalyticsModel({
          ...input,
          experimentName: 'dummy_experiment',
          experimentVariant: 'variant_1',
        });

        const pageParams = {
          contentId: 'contentId',
          contentType: 'contentType',
          destination: 'statsDestination',
          name: 'pageIdentifier',
          producer: 'producerName',
          additionalProperties: {
            app_name: 'news',
            app_type: 'getAppType',
            content_language: 'language',
            product_platform: null,
            referrer_url: 'getReferrer',
            x5: 'getHref',
            x8: 'libraryVersion',
            x9: 'sanitise',
            x10: '',
            x11: 'timePublished',
            x12: 'timeUpdated',
            x13: 'ldpThingLabels',
            x14: 'ldpThingIds',
            x16: 'campaign1~campaign2',
            x17: 'categoryName',
            x18: 'isLocServeCookieSet',
            mv_creation: 'variant_1',
            mv_test: 'dummy_experiment',
          },
        };

        expect(reverbAnalyticsModel.params.page).toEqual(pageParams);
      });
    });

    describe('buildReverbEventModel', () => {
      const input = {
        pageIdentifier: 'mundo.page',
        producerName: 'MUNDO',
        statsDestination: 'statsDestination',
        componentName: 'top-stories',
        campaignID: '1234',
        format: 'format',
        type: 'view',
        advertiserID: 'advertiserID',
        url: 'http://localhost',
      };

      it('should return the correct Reverb page section view event model', () => {
        const reverbPageSectionViewEventModel = buildReverbEventModel(input);

        const pageSectionViewEventParams = {
          destination: 'statsDestination',
          name: 'mundo.page',
          producer: 'MUNDO',
          additionalProperties: {
            type: 'AT',
          },
        };

        expect(reverbPageSectionViewEventModel.params.page).toEqual(
          pageSectionViewEventParams,
        );
      });

      it('should return the correct Reverb page section click event model', () => {
        const reverbPageSectionViewEventModel = buildReverbEventModel({
          ...input,
          type: 'click',
        });

        const pageSectionViewEventParams = {
          destination: 'statsDestination',
          name: 'mundo.page',
          producer: 'MUNDO',
          additionalProperties: {
            type: 'AT',
          },
        };

        expect(reverbPageSectionViewEventModel.params.page).toEqual(
          pageSectionViewEventParams,
        );
      });

      it('should return the correct Reverb user object configuration', () => {
        const reverbPageSectionViewEventModel = buildReverbEventModel(input);

        expect(reverbPageSectionViewEventModel.params.user).toEqual({
          isSignedIn: false,
          hashedId: null,
          isPersonalisationOn: false,
        });
      });

      it('should return the correct Reverb item event model', () => {
        const componentSpecificTrack = buildReverbEventModel({
          ...input,
          itemTracker: {
            type: 'portrait-video-promo',
            text: 'Rollercoaster facts... while riding a rollercoaster',
            position: 1,
            duration: 73000,
            resourceId: 'testResourceId',
          },
        });

        expect(componentSpecificTrack.eventDetails.item).toEqual({
          attribution: 'advertiserID',
          duration: 73000,
          link: 'http://localhost',
          name: 'top-stories',
          position: 1,
          resource_id: 'testResourceId',
          text: 'Rollercoaster facts... while riding a rollercoaster',
          type: 'portrait-video-promo',
        });
      });

      it('should include portrait video playback fields when provided on itemTracker', () => {
        const componentSpecificTrack = buildReverbEventModel({
          ...input,
          itemTracker: {
            type: 'portrait-video',
            text: 'Example title',
            watchedDuration: 9000,
            totalDuration: 12000,
            completionRate: 0.75,
            skipRate: 0.25,
            playbackTrigger: 'navigation',
            versionId: 'p1234567',
            resourceId: 'urn:bbc:pips:pid:p1234567',
          },
        });

        expect(componentSpecificTrack.eventDetails.item).toEqual({
          attribution: 'advertiserID',
          link: 'http://localhost',
          name: 'top-stories',
          playback_trigger: 'navigation',
          resource_id: 'urn:bbc:pips:pid:p1234567',
          skip_rate: 0.25,
          text: 'Example title',
          total_duration: 12000,
          type: 'portrait-video',
          watched_duration: 9000,
          completion_rate: 0.75,
          version_id: 'p1234567',
        });
      });

      it.each([
        { watchedDuration: 0, completionRate: 0, skipRate: 1 },
        { watchedDuration: 12000, completionRate: 1, skipRate: 0 },
      ])(
        'should preserve playback values at completion rate $completionRate',
        ({ watchedDuration, completionRate, skipRate }) => {
          const result = buildReverbEventModel({
            ...input,
            itemTracker: {
              watchedDuration,
              totalDuration: 12000,
              completionRate,
              skipRate,
            },
          });

          expect(result.eventDetails.item).toEqual(
            expect.objectContaining({
              watched_duration: watchedDuration,
              total_duration: 12000,
              completion_rate: completionRate,
              skip_rate: skipRate,
            }),
          );
        },
      );

      it('should return the correct Reverb group event model', () => {
        const blockSpecificTrack = buildReverbEventModel({
          ...input,
          groupTracker: {
            itemCount: 11,
            resourceId: 'blockLevelResourceId',
          },
        });

        expect(blockSpecificTrack.eventDetails.group).toEqual({
          item_count: 11,
          name: '1234',
          resource_id: 'blockLevelResourceId',
          type: 'top-stories',
        });
      });

      it('should return the correct Reverb event details grouping data', () => {
        const result = buildReverbEventModel({
          ...input,
          eventGroupingName: 'customEventGroupingName',
        });

        expect(result.eventDetails.event).toEqual({
          action: 'view',
          category: 'viewability',
          grouping: 'customEventGroupingName',
        });
      });

      describe('Viewability Model', () => {
        it('should return the correct event details for the Reverb page section view event model', () => {
          const reverbPageSectionViewEventModel = buildReverbEventModel(input);

          expect(reverbPageSectionViewEventModel.eventDetails).toEqual({
            eventName: 'sectionView',
            eventPublisher: 'viewability',
            item: {
              attribution: 'advertiserID',
              name: 'top-stories',
              link: 'http://localhost',
            },
            group: {
              name: '1234',
              type: 'top-stories',
            },
            event: {
              category: 'viewability',
              action: 'view',
            },
            isClick: false,
          });
        });

        it('should return the correct event details for the Reverb page section click event model', () => {
          const reverbPageSectionViewEventModel = buildReverbEventModel({
            ...input,
            type: 'click',
          });

          expect(reverbPageSectionViewEventModel.eventDetails).toEqual({
            eventName: 'sectionClick',
            eventPublisher: 'viewability',
            item: {
              attribution: 'advertiserID',
              name: 'top-stories',
              link: 'http://localhost',
            },
            group: {
              name: '1234',
              type: 'top-stories',
            },
            event: {
              category: 'viewability',
              action: 'select',
            },
            isClick: true,
          });
        });

        it('should omit the attribution and link attributes from the event details configuration', () => {
          const inputWithAdvertiserIDAndUrlMissing = {
            pageIdentifier: 'mundo.page',
            producerName: 'MUNDO',
            statsDestination: 'statsDestination',
            componentName: 'top-stories',
            campaignID: '1234',
            format: 'format',
            type: 'view',
          };

          const reverbPageSectionViewEventModel = buildReverbEventModel(
            inputWithAdvertiserIDAndUrlMissing,
          );

          expect(reverbPageSectionViewEventModel.eventDetails).toEqual({
            eventName: 'sectionView',
            eventPublisher: 'viewability',
            item: {
              name: 'top-stories',
            },
            group: {
              name: '1234',
              type: 'top-stories',
            },
            event: {
              category: 'viewability',
              action: 'view',
            },
            isClick: false,
          });
        });

        it('should add experiment fields if experimentVariant is present', () => {
          const reverbPageSectionViewEventModel = buildReverbEventModel({
            ...input,
            experimentName: 'dummy_experiment',
            experimentVariant: 'variant_1',
          });

          expect(reverbPageSectionViewEventModel.eventDetails).toEqual({
            eventName: 'sectionView',
            eventPublisher: 'viewability',
            item: {
              attribution: 'advertiserID',
              name: 'top-stories',
              link: 'http://localhost',
            },
            group: {
              name: '1234',
              type: 'top-stories',
            },
            event: {
              category: 'viewability',
              action: 'view',
            },
            isClick: false,
            experience: {
              engine_type: ['experimentation'],
              engine_id: ['optimizely.dummy_experiment.variant_1'],
            },
          });
        });
      });
    });

    describe('buildActivationEventModel', () => {
      const input = {
        pageIdentifier: 'mundo.page',
        platform: 'canonical' as unknown as Platforms,
        appName: 'news-mundo',
        producerName: 'MUNDO',
        statsDestination: 'statsDestination',
        experimentName: 'dummy_experiment',
        experimentVariant: 'variant_1',
        isSignedIn: false,
        hashedId: null,
      };

      it('should return the correct Reverb page section activation event model', () => {
        const reverbExperimentActivationEventModel =
          buildActivationEventModel(input);

        const experimentActivationEventParams = {
          destination: 'statsDestination',
          name: 'mundo.page',
          producer: 'MUNDO',
          additionalProperties: {
            type: 'AT',
            app_name: 'news-mundo',
            app_type: 'getAppType',
          },
        };

        expect(reverbExperimentActivationEventModel.params.page).toEqual(
          experimentActivationEventParams,
        );
      });

      it('should return the correct Reverb user object configuration', () => {
        const reverbExperimentActivationEventModel = buildActivationEventModel({
          ...input,
          isSignedIn: true,
          hashedId: 'hashed-id',
        });

        expect(reverbExperimentActivationEventModel.params.user).toEqual({
          isSignedIn: true,
          hashedId: 'hashed-id',
          isPersonalisationOn: false,
        });
      });

      it('should return the correct Reverb event details configuration', () => {
        const reverbExperimentActivationEventModel =
          buildActivationEventModel(input);

        expect(reverbExperimentActivationEventModel.eventDetails).toEqual({
          eventName: 'activation',
          eventPublisher: 'viewability',
          event: {
            category: 'viewability',
            action: 'serve',
            interaction_type: 'optimizely_activation',
            spec_id: '829257ce-28c6-4bbd-8e87-bdacba05de82',
            spec_version: '1.0.1',
          },
          group: {
            type: 'experiment',
            name: 'optimizely',
          },
          experience: {
            engine_id: ['optimizely.dummy_experiment.variant_1'],
          },
        });
      });
    });

    describe('buildErrorEventModel', () => {
      const input = {
        pageIdentifier: 'mundo.page',
        producerName: 'MUNDO',
        statsDestination: 'statsDestination',
        feature: 'uas',
        errorName: 'save',
      };

      it('should return the correct Reverb page and user configuration', () => {
        const reverbErrorEventModel = buildErrorEventModel({
          ...input,
          isSignedIn: true,
          hashedId: 'hashed-id',
        });

        expect(reverbErrorEventModel.params).toEqual({
          page: {
            destination: 'statsDestination',
            name: 'mundo.page',
            producer: 'MUNDO',
            additionalProperties: {
              type: 'AT',
            },
          },
          user: {
            isSignedIn: true,
            hashedId: 'hashed-id',
            isPersonalisationOn: false,
          },
        });
      });

      it('should build a first-class error event with diagnostics', () => {
        const reverbErrorEventModel = buildErrorEventModel({
          ...input,
          errorName: 'remove',
          statusCode: 500,
          errorKey: 'unknownTokenKey',
          errorMessage: 'An unknown error occurred.',
        });

        expect(reverbErrorEventModel.eventDetails).toEqual({
          eventName: 'error',
          eventPublisher: 'viewability',
          event: {
            category: 'error',
          },
          error: {
            engine: 'uas',
            name: 'remove',
            message: 'An unknown error occurred.',
            code: '500',
            type: 'unknownTokenKey',
          },
        });
      });

      it('should omit optional diagnostics when they are absent', () => {
        const reverbErrorEventModel = buildErrorEventModel(input);

        expect(reverbErrorEventModel.eventDetails.error).toEqual({
          engine: 'uas',
          name: 'save',
        });
      });
    });
  });
});
