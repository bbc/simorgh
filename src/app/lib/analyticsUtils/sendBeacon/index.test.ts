// biome-ignore assist/source/organizeImports: Initialize the logger mock before importing modules that create loggers.
import { Resonance } from '@bbc/resonance';
import loggerMock from '#testHelpers/loggerMock';
import { ATI_LOGGING_ERROR } from '#app/lib/logger.const';
import {
  ReverbBeaconConfig,
  ResonanceBeaconConfig,
} from '#app/components/ATIAnalytics/types';
import { waitFor } from '#app/components/react-testing-library-with-providers';
import setBbcPage from '#app/lib/analyticsUtils/setBbcPage';
import sendBeacon from './index';
import * as onClient from '../../utilities/onClient';

jest.mock('../../utilities/onClient', () => ({
  __esModule: true,
  ...jest.requireActual('../../utilities/onClient'),
}));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let isOnClient: any;

const reverbMock = {
  isReady: jest.fn(),
  initialise: jest.fn(() => Promise.resolve()),
  viewEvent: jest.fn(),
  userActionEvent: jest.fn(),
};

// eslint-disable-next-line no-underscore-dangle
window.__reverb = {
  __reverbLoadedPromise: Promise.resolve(reverbMock),
};

jest.spyOn(onClient, 'default').mockImplementation(() => isOnClient);

describe('sendBeacon', () => {
  beforeEach(() => {
    isOnClient = true;
    window.bbcpage = {};
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Reverb', () => {
    const reverbConfig = {
      params: {
        page: 'page',
        user: '1234-5678',
      },
      eventDetails: {
        eventName: 'pageView',
      },
    } as unknown as ReverbBeaconConfig;

    const reverbViewabilityConfigComponentView = {
      params: {
        page: {
          name: 'page',
        },
        user: '1234-5678',
      },
      eventDetails: {
        eventName: 'sectionView',
        eventPublisher: 'viewability',
        item: {
          attribution: 'advertiserID',
          name: 'scrollable-navigation',
          link: 'http://localhost',
        },
        group: {
          name: '1234',
        },
        event: {
          category: 'viewability',
          action: 'view',
        },
        isClick: false,
      },
    } as unknown as ReverbBeaconConfig;

    const reverbViewabilityConfigComponentClick = {
      params: {
        page: 'page',
        user: '1234-5678',
      },
      eventDetails: {
        eventName: 'sectionClick',
        eventPublisher: 'viewability',
        item: {
          attribution: 'advertiserID',
          name: 'scrollable-navigation',
          link: 'http://localhost',
        },
        group: {
          name: '1234',
        },
        event: {
          category: 'viewability',
          action: 'select',
        },
        isClick: true,
      },
    } as unknown as ReverbBeaconConfig;

    it('should call Reverb viewEvent if Reverb config is passed', async () => {
      await sendBeacon(reverbConfig);

      expect(reverbMock.viewEvent).toHaveBeenCalledTimes(1);
    });

    it('should call Reverb userActionEvent if Reverb config is passed for a component view event', async () => {
      await sendBeacon(reverbViewabilityConfigComponentView);

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          item: {
            attribution: 'advertiserID',
            name: 'scrollable-navigation',
            link: 'http://localhost',
          },
          group: {
            name: '1234',
          },
          event: {
            category: 'viewability',
            action: 'view',
          },
        },
        undefined,
        undefined,
        false,
      );
    });

    it('should call Reverb userActionEvent if Reverb config is passed for a component click event', async () => {
      await sendBeacon(reverbViewabilityConfigComponentClick);

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          item: {
            attribution: 'advertiserID',
            name: 'scrollable-navigation',
            link: 'http://localhost',
          },
          group: {
            name: '1234',
          },
          event: {
            category: 'viewability',
            action: 'select',
          },
        },
        undefined,
        undefined,
        true,
      );
    });

    it('should call Reverb userActionEvent with activation fields for an activation event', async () => {
      const reverbActivationConfig = {
        params: {
          page: 'page',
          user: '1234-5678',
        },
        eventDetails: {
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
            engine_id: ['foo.bar'],
          },
        },
      } as unknown as ReverbBeaconConfig;

      await sendBeacon(reverbActivationConfig);

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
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
            engine_id: ['foo.bar'],
          },
        },
        undefined,
        undefined,
        undefined,
      );
    });

    it.each([
      'sectionView',
      'sectionClick',
      'activation',
      'error',
    ] as const)('adds the page-view freshness to %s events without losing experiment attribution', async eventName => {
      const page = {
        name: 'pidgin.articles.example.page',
        contentType: 'article',
        additionalProperties: {
          experience_presentation: 'superFresh' as const,
        },
      };
      const user = { isSignedIn: false };
      setBbcPage({ page, user });

      await sendBeacon({
        params: { page, user },
        eventDetails: { eventName: 'pageView' },
      });
      await sendBeacon({
        params: { page, user },
        eventDetails: {
          eventName,
          eventPublisher: 'viewability',
          experience: {
            engine_id: ['optimizely.test.variant'],
            engine_type: ['experimentation'],
          },
        },
      });

      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        expect.objectContaining({
          experience: {
            presentation: 'superFresh',
            engine_id: ['optimizely.test.variant'],
            engine_type: ['experimentation'],
          },
        }),
        undefined,
        undefined,
        undefined,
      );
    });

    it('does not retain freshness after navigating to a non-article page', async () => {
      const user = { isSignedIn: false };
      setBbcPage({
        page: {
          additionalProperties: { experience_presentation: 'Fresh' },
        },
        user,
      });
      await sendBeacon(reverbViewabilityConfigComponentView);

      expect(reverbMock.userActionEvent).toHaveBeenLastCalledWith(
        'viewability',
        '',
        expect.objectContaining({
          experience: { presentation: 'Fresh' },
        }),
        undefined,
        undefined,
        false,
      );

      setBbcPage({
        page: {
          contentType: 'index-home',
          additionalProperties: { app_name: 'news-pidgin' },
        },
        user,
      });
      await sendBeacon(reverbViewabilityConfigComponentView);

      expect(reverbMock.userActionEvent).toHaveBeenLastCalledWith(
        'viewability',
        '',
        expect.objectContaining({ experience: undefined }),
        undefined,
        undefined,
        false,
      );
    });

    it(`should not call Reverb when not on client`, async () => {
      isOnClient = false;

      await sendBeacon(reverbConfig);

      expect(reverbMock.viewEvent).not.toHaveBeenCalled();
    });

    it('should forward the error label to Reverb for an error event', async () => {
      const reverbErrorConfig = {
        params: {
          page: 'page',
          user: '1234-5678',
        },
        eventDetails: {
          eventName: 'error',
          eventPublisher: 'viewability',
          event: {
            category: 'error',
          },
          error: {
            engine: 'uas',
            name: 'save',
            type: 'unknownTokenKey',
            code: '500',
          },
        },
      } as unknown as ReverbBeaconConfig;

      await sendBeacon(reverbErrorConfig);

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        expect.objectContaining({
          event: { category: 'error' },
          error: {
            engine: 'uas',
            name: 'save',
            type: 'unknownTokenKey',
            code: '500',
          },
        }),
        undefined,
        undefined,
        undefined,
      );
    });
  });

  describe('Error Handling', () => {
    const error: Error = new Error('An error');

    const reverbConfig = {
      params: {
        page: 'page',
        user: '1234-5678',
      },
      eventDetails: {
        eventName: 'pageView',
      },
    } as unknown as ReverbBeaconConfig;

    it(`should send error to the logger when Reverb fails to load`, async () => {
      // eslint-disable-next-line no-underscore-dangle
      window.__reverb = {
        __reverbLoadedPromise: Promise.reject(error),
      };

      await sendBeacon(reverbConfig);

      expect(loggerMock.error).toHaveBeenCalledWith(ATI_LOGGING_ERROR, {
        error: 'Failed to load reverb. No event sent',
      });
    });

    it(`should send error to the logger when viewEvent fails`, async () => {
      const errorReverbMock = {
        ...reverbMock,
        viewEvent: jest.fn(() => Promise.reject(error)),
      };

      // eslint-disable-next-line no-underscore-dangle
      window.__reverb = {
        __reverbLoadedPromise: Promise.resolve(errorReverbMock),
      };

      await waitFor(() => sendBeacon(reverbConfig));

      expect(loggerMock.error).toHaveBeenCalledWith(ATI_LOGGING_ERROR, {
        error,
      });
    });
  });

  describe('Resonance', () => {
    const reverbConfig = {
      params: { page: 'page', user: '1234-5678' },
      eventDetails: { eventName: 'pageView' },
    } as unknown as ReverbBeaconConfig;

    const resonanceConfig = {
      resonanceProperties: { mode: 'test' },
      baseProperties: {
        app: { name: 'news-pidgin' },
        destination: 'statsDestination',
        pageName: 'pidgin.page',
        producer: 'PIDGIN',
        siteId: 598343,
      },
      pageviewProperties: {
        contentId: 'urn:bbc:optimo:asset:c0000000001o',
        contentType: 'article',
        language: 'pcm',
        destination: 'statsDestination',
        producer: 'PIDGIN',
      },
    } as unknown as ResonanceBeaconConfig;

    it('should call Resonance.initialise with the correct params when resonanceBeaconConfig is provided', async () => {
      await sendBeacon(reverbConfig, resonanceConfig);

      expect(Resonance.initialise).toHaveBeenCalledTimes(1);
      expect(Resonance.initialise).toHaveBeenCalledWith(
        resonanceConfig.resonanceProperties,
        resonanceConfig.baseProperties,
        resonanceConfig.pageviewProperties,
      );
    });

    it('should not call Resonance.initialise when resonanceBeaconConfig is null', async () => {
      await sendBeacon(reverbConfig, null);

      expect(Resonance.initialise).not.toHaveBeenCalled();
    });

    it('should send error to the logger when Resonance.initialise throws', async () => {
      const error = new Error('Resonance failed');
      (Resonance.initialise as jest.Mock).mockImplementationOnce(() => {
        throw error;
      });

      await sendBeacon(reverbConfig, resonanceConfig);

      expect(loggerMock.error).toHaveBeenCalledWith(ATI_LOGGING_ERROR, {
        error: new Error(`Error initialising Resonance: ${error}`),
      });
    });

    it('should still call Reverb when Resonance.initialise throws', async () => {
      // eslint-disable-next-line no-underscore-dangle
      window.__reverb = { __reverbLoadedPromise: Promise.resolve(reverbMock) };
      (Resonance.initialise as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Resonance failed');
      });

      await sendBeacon(reverbConfig, resonanceConfig);

      expect(reverbMock.viewEvent).toHaveBeenCalledTimes(1);
    });

    it('should call Reverb before Resonance.initialise', async () => {
      const callOrder: string[] = [];

      const orderedReverbMock = {
        ...reverbMock,
        viewEvent: jest.fn(async () => {
          callOrder.push('reverb');
        }),
      };

      (Resonance.initialise as jest.Mock).mockImplementationOnce(() => {
        callOrder.push('resonance');
      });

      // eslint-disable-next-line no-underscore-dangle
      window.__reverb = {
        __reverbLoadedPromise: Promise.resolve(orderedReverbMock),
      };

      await sendBeacon(reverbConfig, resonanceConfig);

      expect(callOrder).toEqual(['reverb', 'resonance']);
    });
  });
});
