import { useState } from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import { Helmet } from 'react-helmet';
import Cookie from 'js-cookie';
import useLocation from '#app/hooks/useLocation';
import {
  HOME_PAGE,
  LIVE_PAGE,
  TOPIC_PAGE,
  TV_PAGE,
} from '#app/routes/utils/pageTypes';
import MediaPlayer from '.';
import {
  aresMediaBlocks,
  aresMediaPortraitBlocks,
  audioClipMediaBlocks,
  livePageAudioClipMediaBlock,
  onDemandTvBlocks,
  onDemandTvBlocksWithOverrides,
} from './fixture';
import { MediaBlock } from './types';
import { fakeFullscreenStyles } from './index.styles';
import * as buildConfig from './utils/buildSettings';
import { MEDIA_CONSUMPTION_STORAGE_KEY } from './mediaConsumption';

jest.mock('./utils/buildSettings', () => ({
  __esModule: true,
  ...jest.requireActual('./utils/buildSettings'),
}));

jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useState: jest.fn(),
}));

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

jest.mock('#app/hooks/useLocation');

describe('MediaLoader', () => {
  beforeEach(() => {
    jest.restoreAllMocks();

    (useLocation as jest.Mock).mockImplementation(() => ({ search: '' }));
    (useState as jest.Mock).mockImplementation(() => [false, () => false]);
  });

  describe('BUMP Loader', () => {
    it('Loads Ads, requireJS and Bump4 when Preroll Ads are enabled', async () => {
      await act(async () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
          showAdsBasedOnLocation: true,
          toggles: { preroll: { enabled: true } },
        });
      });

      const helmetScriptTags = Helmet.peek().scriptTags;

      const adScript = helmetScriptTags.find(tag =>
        tag?.src?.endsWith('dotcom-bootstrap.js'),
      )?.src;

      const adScriptLegacy = helmetScriptTags.find(tag =>
        tag?.src?.endsWith('dotcom-bootstrap-legacy.js'),
      )?.src;

      const requireScript = helmetScriptTags.find(tag =>
        tag?.src?.endsWith('require.js'),
      )?.src;

      const bumpScript = helmetScriptTags.find(tag =>
        tag?.innerHTML?.includes('bump-4'),
      )?.innerHTML;

      expect(adScript).toEqual(
        'https://gn-web-assets.api.bbc.com/ngas/latest/test/dotcom-bootstrap.js',
      );

      expect(adScriptLegacy).toEqual(
        'https://gn-web-assets.api.bbc.com/ngas/latest/test/dotcom-bootstrap-legacy.js',
      );

      expect(requireScript).toEqual(
        'https://static.bbci.co.uk/frameworks/requirejs/0.13.0/sharedmodules/require.js',
      );

      expect(bumpScript).toContain('https://emp.bbci.co.uk/emp/bump-4/bump-4');
    });

    it('Loads requireJS and Bump4 when Ads are disabled', async () => {
      await act(async () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
        });
      });

      const helmetScriptTags = Helmet.peek().scriptTags;

      const requireScript = helmetScriptTags.find(tag =>
        tag?.src?.endsWith('require.js'),
      )?.src;

      const bumpScript = helmetScriptTags.find(tag =>
        tag?.innerHTML?.includes('bump-4'),
      )?.innerHTML;

      expect(requireScript).toEqual(
        'https://static.bbci.co.uk/frameworks/requirejs/0.13.0/sharedmodules/require.js',
      );

      expect(bumpScript).toContain('https://emp.bbci.co.uk/emp/bump-4/bump-4');
    });

    it('Calls Bump when the component loads', async () => {
      const mockRequire = jest.fn();

      window.requirejs = mockRequire;

      await act(async () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
        });
      });

      expect(mockRequire.mock.calls[0][0]).toStrictEqual(['bump-4']);
    });

    it('Loads the player immediately with autoplay disabled when requested', async () => {
      const mockRequire = jest.fn();
      const mockPlayer = {
        load: jest.fn(),
        bind: jest.fn(),
      };
      const mockBump = {
        player: jest.fn<
          typeof mockPlayer,
          [HTMLElement, Record<string, unknown>]
        >(() => mockPlayer),
      };

      window.requirejs = mockRequire;
      (useState as jest.Mock).mockImplementation(initialValue => [
        initialValue,
        jest.fn(),
      ]);

      let container;

      await act(async () => {
        ({ container } = render(
          <MediaPlayer
            blocks={aresMediaBlocks as MediaBlock[]}
            loadPlayerOnInitialRender
          />,
          {
            id: 'testId',
            pageType: TOPIC_PAGE,
          },
        ));
      });

      expect(
        (container as unknown as HTMLElement).querySelector(
          '[data-e2e="media-loader__placeholder"]',
        ),
      ).not.toBeInTheDocument();
      expect(
        (container as unknown as HTMLElement).querySelector(
          '[data-e2e="media-player"]',
        ),
      ).toBeInTheDocument();

      const callbackFn = mockRequire.mock.calls[0][1];
      await act(async () => callbackFn(mockBump));

      expect(mockBump.player).toHaveBeenCalledWith(
        expect.any(HTMLElement),
        expect.objectContaining({ autoplay: false }),
      );
      const inSituPlayerConfig = mockBump.player.mock.calls[0][1];
      expect(inSituPlayerConfig).not.toHaveProperty('preload');
      expect(mockPlayer.load).toHaveBeenCalledTimes(1);
    });

    it('Adds a media player object to the window with a specified uniqueId', async () => {
      const mockRequire = jest.fn();
      const mockBump = {
        player: () => ({
          bind: jest.fn(),
          load: jest.fn(),
        }),
      };

      window.requirejs = mockRequire;

      await act(async () => {
        render(
          <MediaPlayer
            blocks={aresMediaBlocks as MediaBlock[]}
            uniqueId="testId"
          />,
          {
            id: 'testId',
          },
        );
      });

      const callbackFn = mockRequire.mock.calls[0][1];
      callbackFn(mockBump);

      expect(window.mediaPlayers.testId).not.toBeNull();
    });

    it('adds and removes fullscreen classes on fake fullscreen enter/exit events', async () => {
      const mockRequire = jest.fn();
      const bind = jest.fn();
      const mockBump = {
        player: () => ({
          bind,
          load: jest.fn(),
        }),
      };

      window.requirejs = mockRequire;

      await act(async () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
        });
      });

      const callbackFn = mockRequire.mock.calls[0][1];
      callbackFn(mockBump);

      const enterFakeFullscreen = bind.mock.calls.find(
        ([event]) => event === 'enterFakeFullscreen',
      )?.[1];
      const exitFakeFullscreen = bind.mock.calls.find(
        ([event]) => event === 'exitFakeFullscreen',
      )?.[1];

      expect(typeof enterFakeFullscreen).toBe('function');
      expect(typeof exitFakeFullscreen).toBe('function');

      act(() => {
        enterFakeFullscreen({});
      });

      expect(document.documentElement.classList).toContain(
        'simorgh-player-fullscreen',
      );
      expect(document.body.classList).toContain('simorgh-player-fullscreen');

      act(() => {
        exitFakeFullscreen({});
      });

      expect(document.documentElement.classList).not.toContain(
        'simorgh-player-fullscreen',
      );
      expect(document.body.classList).not.toContain(
        'simorgh-player-fullscreen',
      );
    });

    it('composes caller fake fullscreen handlers with internal fullscreen handlers', async () => {
      const onEnterFakeFullscreen = jest.fn();
      const mockRequire = jest.fn();
      const bind = jest.fn();
      const mockBump = {
        player: () => ({
          bind,
          load: jest.fn(),
        }),
      };

      window.requirejs = mockRequire;

      await act(async () => {
        render(
          <MediaPlayer
            blocks={aresMediaBlocks as MediaBlock[]}
            eventMapping={{ enterFakeFullscreen: onEnterFakeFullscreen }}
          />,
          {
            id: 'testId',
          },
        );
      });

      const callbackFn = mockRequire.mock.calls[0][1];
      callbackFn(mockBump);

      const enterFakeFullscreenBindings = bind.mock.calls.filter(
        ([event]) => event === 'enterFakeFullscreen',
      );

      expect(enterFakeFullscreenBindings).toHaveLength(2);

      act(() => {
        enterFakeFullscreenBindings.forEach(([, handler]) => handler({}));
      });

      expect(onEnterFakeFullscreen).toHaveBeenCalled();
      expect(document.documentElement.classList).toContain(
        'simorgh-player-fullscreen',
      );
    });

    it('does not bind fake fullscreen handlers for audio players', async () => {
      const mockRequire = jest.fn();
      const bind = jest.fn();
      const mockBump = {
        player: () => ({
          bind,
          load: jest.fn(),
        }),
      };

      window.requirejs = mockRequire;

      await act(async () => {
        render(
          <MediaPlayer
            blocks={[livePageAudioClipMediaBlock] as MediaBlock[]}
          />,
          {
            id: 'testId',
            pageType: LIVE_PAGE,
          },
        );
      });

      const callbackFn = mockRequire.mock.calls[0][1];
      callbackFn(mockBump);

      const fakeFullscreenBindings = bind.mock.calls.filter(([event]) =>
        ['enterFakeFullscreen', 'exitFakeFullscreen'].includes(event),
      );

      expect(fakeFullscreenBindings).toHaveLength(0);
    });
  });

  describe('Placeholder', () => {
    beforeEach(() => {
      (useState as jest.Mock).mockImplementation(() => [true, () => true]);
    });

    describe('Deferred player scripts', () => {
      const originalRequirejs = window.requirejs;

      beforeEach(() => {
        (useState as jest.Mock).mockImplementation(
          jest.requireActual('react').useState,
        );
        Reflect.deleteProperty(window, 'requirejs');
      });

      afterEach(() => {
        document.querySelector('script[data-simorgh-requirejs]')?.remove();
        window.requirejs = originalRequirejs;
      });

      it('loads one shared script after activation and initialises each player when it is ready', async () => {
        const { unmount } = render(
          <>
            <MediaPlayer
              blocks={aresMediaBlocks as MediaBlock[]}
              uniqueId="one"
            />
            <MediaPlayer
              blocks={aresMediaBlocks as MediaBlock[]}
              uniqueId="two"
            />
          </>,
          { id: 'testId', pageType: TOPIC_PAGE },
        );

        expect(screen.getAllByRole('button')).toHaveLength(2);
        expect(
          document.querySelector('script[src$="/require.js"]'),
        ).not.toBeInTheDocument();
        expect(
          Helmet.peek().scriptTags.some(
            tag =>
              tag.src?.endsWith('require.js') ||
              tag.innerHTML?.includes('bump-4'),
          ),
        ).toBe(false);
        fireEvent.click(screen.getAllByRole('button')[0]);
        const script = document.querySelector<HTMLScriptElement>(
          'script[data-simorgh-requirejs]',
        );
        expect(script).toHaveAttribute(
          'src',
          'https://static.bbci.co.uk/frameworks/requirejs/0.13.0/sharedmodules/require.js',
        );

        fireEvent.click(screen.getByRole('button'));
        expect(
          document.querySelectorAll('script[data-simorgh-requirejs]'),
        ).toHaveLength(1);
        const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
        window.requirejs = mockRequire;
        fireEvent.load(script as HTMLScriptElement);

        expect(mockRequire.config).toHaveBeenCalledTimes(2);
        expect(mockRequire.config).toHaveBeenCalledWith({
          paths: { 'bump-4': 'https://emp.bbci.co.uk/emp/bump-4/bump-4' },
          waitSeconds: 30,
        });
        expect(mockRequire).toHaveBeenCalledTimes(2);
        const load = jest.fn();
        const player = jest.fn(() => ({ bind: jest.fn(), load }));
        await act(async () => {
          mockRequire.mock.calls.forEach(([, callback]) =>
            callback({ player }),
          );
        });
        expect(player).toHaveBeenCalledTimes(2);
        expect(player).toHaveBeenCalledWith(
          expect.any(HTMLElement),
          expect.objectContaining({ autoplay: true }),
        );
        expect(load).toHaveBeenCalledTimes(2);
        expect(window.mediaPlayers.one).toBeDefined();
        expect(window.mediaPlayers.two).toBeDefined();
        unmount();
      });

      it('binds tracking and configures ads before loading an activated player', async () => {
        const eventHandler = jest.fn();
        const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
        window.requirejs = mockRequire;
        const { unmount } = render(
          <MediaPlayer
            blocks={aresMediaBlocks as MediaBlock[]}
            eventMapping={{ statsNavigation: eventHandler }}
          />,
          {
            id: 'testId',
            pageType: TOPIC_PAGE,
            showAdsBasedOnLocation: true,
            toggles: { preroll: { enabled: true } },
          },
        );
        window.dotcom.ads.getAdTag = jest.fn().mockResolvedValue('test-ad-tag');
        fireEvent.click(screen.getByRole('button'));

        const player = {
          bind: jest.fn(),
          load: jest.fn(),
          loadPlugin: jest.fn(),
        };
        await act(async () => {
          mockRequire.mock.calls[0][1]({ player: () => player });
        });
        expect(player.bind).toHaveBeenCalledWith(
          'statsNavigation',
          eventHandler,
        );
        expect(player.loadPlugin).toHaveBeenCalledWith(
          expect.any(Object),
          expect.objectContaining({ data: { adTag: 'test-ad-tag' } }),
        );
        expect(player.load).toHaveBeenCalledTimes(1);
        unmount();
      });

      it('reuses an already loaded RequireJS on activation', () => {
        const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
        window.requirejs = mockRequire;
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
          pageType: TOPIC_PAGE,
        });

        expect(mockRequire).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button'));
        expect(mockRequire).toHaveBeenCalledTimes(1);
        expect(
          document.querySelector('script[data-simorgh-requirejs]'),
        ).toBeNull();
      });

      it('waits for an existing RequireJS script instead of downloading it again', () => {
        const script = document.createElement('script');
        script.src =
          'https://static.bbci.co.uk/frameworks/requirejs/0.13.0/sharedmodules/require.js';
        document.head.appendChild(script);
        const { unmount } = render(
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />,
          { id: 'testId', pageType: TOPIC_PAGE },
        );

        fireEvent.click(screen.getByRole('button'));
        expect(
          document.querySelectorAll('script[src$="/require.js"]'),
        ).toHaveLength(1);
        const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
        window.requirejs = mockRequire;
        fireEvent.load(script);
        expect(mockRequire).toHaveBeenCalledTimes(1);
        unmount();
        script.remove();
      });

      it('restores failed players to retryable placeholders and initialises both after retrying', () => {
        render(
          <>
            <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />
            <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />
          </>,
          { id: 'testId', pageType: TOPIC_PAGE },
        );

        fireEvent.click(screen.getAllByRole('button')[0]);
        fireEvent.click(screen.getByRole('button'));
        const failedScript = document.querySelector<HTMLScriptElement>(
          'script[data-simorgh-requirejs]',
        );
        fireEvent.error(failedScript as HTMLScriptElement);
        expect(failedScript).not.toBeInTheDocument();
        expect(screen.getAllByRole('button')).toHaveLength(2);

        fireEvent.click(screen.getAllByRole('button')[0]);
        fireEvent.click(screen.getByRole('button'));
        const retryScript = document.querySelector<HTMLScriptElement>(
          'script[data-simorgh-requirejs]',
        );
        expect(retryScript).not.toBe(failedScript);
        expect(
          document.querySelectorAll('script[data-simorgh-requirejs]'),
        ).toHaveLength(1);
        const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
        window.requirejs = mockRequire;
        fireEvent.load(retryScript as HTMLScriptElement);
        const load = jest.fn();
        const player = jest.fn(() => ({ bind: jest.fn(), load }));
        act(() => {
          mockRequire.mock.calls.forEach(([, callback]) =>
            callback({ player }),
          );
        });
        expect(player).toHaveBeenCalledTimes(2);
        expect(load).toHaveBeenCalledTimes(2);
      });

      it('removes a failed script after all waiting players unmount so a later player can retry', () => {
        const { unmount } = render(
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />,
          { pageType: TOPIC_PAGE },
        );
        fireEvent.click(screen.getByRole('button'));
        const failedScript = document.querySelector<HTMLScriptElement>(
          'script[data-simorgh-requirejs]',
        );
        unmount();
        fireEvent.error(failedScript as HTMLScriptElement);
        expect(failedScript).not.toBeInTheDocument();

        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          pageType: TOPIC_PAGE,
        });
        fireEvent.click(screen.getByRole('button'));
        const retryScript = document.querySelector<HTMLScriptElement>(
          'script[data-simorgh-requirejs]',
        );
        expect(retryScript).not.toBe(failedScript);
        const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
        window.requirejs = mockRequire;
        fireEvent.load(retryScript as HTMLScriptElement);
        const load = jest.fn();
        act(() =>
          mockRequire.mock.calls[0][1]({
            player: () => ({ bind: jest.fn(), load }),
          }),
        );
        expect(mockRequire).toHaveBeenCalledTimes(1);
        expect(load).toHaveBeenCalledTimes(1);
      });

      it('keeps ad bootstrap scripts available while the placeholder is visible', () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
          pageType: TOPIC_PAGE,
          showAdsBasedOnLocation: true,
          toggles: { preroll: { enabled: true } },
        });

        const scripts = Helmet.peek().scriptTags;
        expect(
          scripts.some(tag => tag.src?.endsWith('dotcom-bootstrap.js')),
        ).toBe(true);
        expect(scripts.some(tag => tag.src?.endsWith('require.js'))).toBe(
          false,
        );
      });

      it.each([{ isAmp: true }, { isLite: true }])(
        'does not load RequireJS for $isAmp $isLite',
        options => {
          render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
            id: 'testId',
            pageType: TOPIC_PAGE,
            ...options,
          });
          expect(
            document.querySelector('script[src$="/require.js"]'),
          ).not.toBeInTheDocument();
        },
      );

      it('does not initialise a player that unmounts while its script is loading', () => {
        const { unmount } = render(
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />,
          { id: 'testId', pageType: TOPIC_PAGE },
        );
        fireEvent.click(screen.getByRole('button'));
        const script = document.querySelector<HTMLScriptElement>(
          'script[data-simorgh-requirejs]',
        );
        unmount();

        const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
        window.requirejs = mockRequire;
        fireEvent.load(script as HTMLScriptElement);
        expect(mockRequire).not.toHaveBeenCalled();
      });
    });

    it('Displays a placeholder image and playbutton', async () => {
      let container;

      await act(async () => {
        ({ container } = render(
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />,
          {
            id: 'testId',
          },
        ));
      });

      const button = (container as unknown as HTMLElement).querySelector(
        'button',
      );
      expect(button?.textContent).toBe(
        'Contains strong language and adult humour. Play video, "Five things ants can teach us about management", Duration 3,1103:11',
      );
    });
    it('Displays a caption when provided ', async () => {
      await act(async () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
        });
      });

      expect(screen.getByText('This is a caption!')).toBeVisible();
    });

    it('applies the audio caption class to audio captions', async () => {
      await act(async () => {
        render(<MediaPlayer blocks={audioClipMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
          pageType: LIVE_PAGE,
        });
      });

      expect(
        screen.getByTestId('caption-paragraph').closest('figcaption'),
      ).toHaveClass('captionAudio');
    });

    it('applies portrait caption classes to portrait video captions', async () => {
      await act(async () => {
        render(
          <MediaPlayer blocks={aresMediaPortraitBlocks as MediaBlock[]} />,
          { id: 'testId' },
        );
      });

      expect(
        screen.getByText('This is a caption!').closest('figcaption'),
      ).toHaveClass('captionPortrait', 'portrait-caption');
    });

    it('does not apply audio or portrait caption classes to landscape video captions', async () => {
      await act(async () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
        });
      });

      const caption = screen
        .getByText('This is a caption!')
        .closest('figcaption');

      expect(caption).not.toHaveClass('captionAudio');
      expect(caption).not.toHaveClass('captionPortrait');
      expect(caption).not.toHaveClass('portrait-caption');
    });
  });

  describe('Media consumption', () => {
    const originalRequirejs = window.requirejs;

    beforeEach(() => {
      (useState as jest.Mock).mockImplementation(
        jest.requireActual('react').useState,
      );
      Reflect.deleteProperty(window, 'requirejs');
      window.localStorage.removeItem(MEDIA_CONSUMPTION_STORAGE_KEY);
      Cookie.set('ckns_policy', '001');
    });

    afterEach(() => {
      document.querySelector('script[data-simorgh-requirejs]')?.remove();
      window.localStorage.removeItem(MEDIA_CONSUMPTION_STORAGE_KEY);
      Cookie.remove('ckns_policy');
      window.requirejs = originalRequirejs;
    });

    it('preloads both modules for returning consumers without initialising or playing media', () => {
      window.localStorage.setItem(MEDIA_CONSUMPTION_STORAGE_KEY, 'true');
      render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
        pageType: TOPIC_PAGE,
        service: 'arabic',
      });

      const script = document.querySelector<HTMLScriptElement>(
        'script[data-simorgh-requirejs]',
      );
      expect(script).toBeInTheDocument();
      expect(screen.getByRole('button')).toBeInTheDocument();
      const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
      window.requirejs = mockRequire;
      fireEvent.load(script as HTMLScriptElement);
      expect(mockRequire).toHaveBeenCalledWith(
        ['bump-4'],
        expect.any(Function),
      );
      const player = jest.fn();
      act(() => mockRequire.mock.calls[0][1]({ player }));
      expect(player).not.toHaveBeenCalled();
      expect(screen.getByRole('button')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button'));
      expect(
        document.querySelectorAll('script[src$="/require.js"]'),
      ).toHaveLength(1);
      act(() =>
        mockRequire.mock.calls[1][1]({
          player: () => ({ bind: jest.fn(), load: jest.fn() }),
        }),
      );
    });

    it('shares preloading across players and handles activation during the download', () => {
      window.localStorage.setItem(MEDIA_CONSUMPTION_STORAGE_KEY, 'true');
      render(
        <>
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />
        </>,
        { pageType: TOPIC_PAGE },
      );
      expect(
        document.querySelectorAll('script[src$="/require.js"]'),
      ).toHaveLength(1);
      fireEvent.click(screen.getAllByRole('button')[0]);
      expect(
        document.querySelectorAll('script[src$="/require.js"]'),
      ).toHaveLength(1);
      const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
      window.requirejs = mockRequire;
      fireEvent.load(
        document.querySelector(
          'script[data-simorgh-requirejs]',
        ) as HTMLScriptElement,
      );
      const player = jest.fn(() => ({ bind: jest.fn(), load: jest.fn() }));
      act(() =>
        mockRequire.mock.calls.forEach(([, callback]) => callback({ player })),
      );
      expect(player).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it.each([null, 'false', 'invalid'])(
      'keeps loading deferred when the stored consumption flag is %s',
      value => {
        if (value !== null) {
          window.localStorage.setItem(MEDIA_CONSUMPTION_STORAGE_KEY, value);
        }
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          pageType: TOPIC_PAGE,
        });
        expect(document.querySelector('script[src$="/require.js"]')).toBeNull();
        expect(screen.getByRole('button')).toBeInTheDocument();
      },
    );

    it('records actual playback, not activation or player initialisation, and retains caller handlers', () => {
      const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
      window.requirejs = mockRequire;
      const playingHandler = jest.fn();
      render(
        <MediaPlayer
          blocks={aresMediaBlocks as MediaBlock[]}
          eventMapping={{ playing: playingHandler }}
        />,
        { pageType: TOPIC_PAGE },
      );
      fireEvent.click(screen.getByRole('button'));
      expect(
        window.localStorage.getItem(MEDIA_CONSUMPTION_STORAGE_KEY),
      ).toBeNull();
      const bind = jest.fn();
      act(() =>
        mockRequire.mock.calls[0][1]({
          player: () => ({ bind, load: jest.fn() }),
        }),
      );
      expect(
        window.localStorage.getItem(MEDIA_CONSUMPTION_STORAGE_KEY),
      ).toBeNull();
      const playingBindings = bind.mock.calls.filter(
        ([event]) => event === 'playing',
      );
      act(() => playingBindings.forEach(([, handler]) => handler({})));
      expect(playingHandler).toHaveBeenCalledTimes(1);
      expect(window.localStorage.getItem(MEDIA_CONSUMPTION_STORAGE_KEY)).toBe(
        'true',
      );
      act(() => playingBindings.forEach(([, handler]) => handler({})));
      expect(window.localStorage.getItem(MEDIA_CONSUMPTION_STORAGE_KEY)).toBe(
        'true',
      );
    });

    it('does not read or write the consumption preference without consent', () => {
      Cookie.set('ckns_policy', '000');
      window.localStorage.setItem(MEDIA_CONSUMPTION_STORAGE_KEY, 'true');
      const getItem = jest.spyOn(Storage.prototype, 'getItem');
      const setItem = jest.spyOn(Storage.prototype, 'setItem');
      const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
      window.requirejs = mockRequire;
      render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
        pageType: TOPIC_PAGE,
      });
      expect(getItem).not.toHaveBeenCalledWith(MEDIA_CONSUMPTION_STORAGE_KEY);
      expect(mockRequire).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button'));
      const bind = jest.fn();
      act(() =>
        mockRequire.mock.calls[0][1]({
          player: () => ({ bind, load: jest.fn() }),
        }),
      );
      act(() =>
        bind.mock.calls.find(([event]) => event === 'playing')?.[1]({}),
      );
      expect(setItem).not.toHaveBeenCalledWith(
        MEDIA_CONSUMPTION_STORAGE_KEY,
        'true',
      );
    });

    it('continues to load and play when localStorage is unavailable', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage is blocked');
      });
      jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage is blocked');
      });
      const mockRequire = Object.assign(jest.fn(), { config: jest.fn() });
      window.requirejs = mockRequire;
      render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
        pageType: TOPIC_PAGE,
      });
      expect(mockRequire).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button'));
      const bind = jest.fn();
      const load = jest.fn();
      act(() =>
        mockRequire.mock.calls[0][1]({ player: () => ({ bind, load }) }),
      );
      expect(load).toHaveBeenCalledTimes(1);
      act(() =>
        bind.mock.calls.find(([event]) => event === 'playing')?.[1]({}),
      );
    });

    it.each([{ isAmp: true }, { isLite: true }])(
      'never preloads returning consumers on AMP or Lite: %o',
      options => {
        window.localStorage.setItem(MEDIA_CONSUMPTION_STORAGE_KEY, 'true');
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          pageType: TOPIC_PAGE,
          ...options,
        });
        expect(document.querySelector('script[src$="/require.js"]')).toBeNull();
      },
    );
  });

  describe('Metadata', () => {
    it('should render metadata tags when media player is not embedded', async () => {
      await act(async () => {
        render(
          <MediaPlayer
            blocks={aresMediaBlocks as MediaBlock[]}
            embedded={false}
          />,
          {
            id: 'cn8jgj8rjppo',
          },
        );
      });

      const helmetMetaTags = Helmet.peek().metaTags;

      expect(helmetMetaTags).not.toBeNull();
    });

    it('should not render metadata tags when media player is embedded', async () => {
      await act(async () => {
        render(
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} embedded />,
          {
            id: 'cn8jgj8rjppo',
          },
        );
      });

      const helmetMetaTags = Helmet.peek().metaTags;

      expect(helmetMetaTags).toEqual([]);
    });
  });

  describe('Config', () => {
    it('should use the pageIdentifierOverride when rendering On Demand TV', async () => {
      const buildConfigSpy = jest.spyOn(buildConfig, 'default');
      await act(async () => {
        render(
          <MediaPlayer
            blocks={onDemandTvBlocksWithOverrides as MediaBlock[]}
            embedded
          />,
          { service: 'hindi' },
        );
      });

      expect(buildConfigSpy.mock.calls[0][0]).toEqual(
        expect.objectContaining({
          counterName: 'hindi.bbc_hindi_tv.tv.w172zm8b4tlpzxh.page',
        }),
      );
      expect(buildConfigSpy.mock.calls[0][0].blocks).toEqual(
        expect.arrayContaining([
          {
            model: {
              language: 'hi',
              pageIdentifierOverride:
                'hindi.bbc_hindi_tv.tv.w172zm8b4tlpzxh.page',
              pageTitleOverride: 'दुनिया',
            },
            type: 'mediaOverrides',
          },
        ]),
      );
    });

    it('should use the pageIdentifier from the EventTrackingContext when overrides are not present', async () => {
      const buildConfigSpy = jest.spyOn(buildConfig, 'default');
      await act(async () => {
        render(
          <MediaPlayer blocks={onDemandTvBlocks as MediaBlock[]} embedded />,
          {
            service: 'hindi',
            pageMetadata: {
              atiAnalytics: {
                language: 'hi',
                pageTitle: 'दुनिया - BBC News हिंदी',
                pageIdentifier:
                  'hindi.bbc_hindi_tv.tv_programmes.w13xttlw.page',
                contentType: 'player-episode',
              },
              type: TV_PAGE,
            },
            pageType: TV_PAGE,
            pathname: '/hindi/bbc_hindi_tv/tv_programmes/w13xttlw',
            toggles: { eventTracking: { enabled: true } },
          },
        );
      });

      expect(buildConfigSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          counterName: 'hindi.bbc_hindi_tv.tv_programmes.w13xttlw.page',
        }),
      );
    });

    it.each([
      {
        pageName: 'Home',
        pageType: HOME_PAGE,
        pageTitle: 'BBC News عربي',
        pageIdentifier: 'arabic.page',
        contentType: 'index-home',
      },
      {
        pageName: 'Topic',
        pageType: TOPIC_PAGE,
        pageTitle: 'موضوع - BBC News عربي',
        pageIdentifier: 'arabic.topics.cz9mm6r1q5et.page',
        contentType: 'index-category',
      },
    ])(
      'should use the containing $pageName page identifier for in-situ media blocks',
      async ({ pageType, pageTitle, pageIdentifier, contentType }) => {
        const buildConfigSpy = jest.spyOn(buildConfig, 'default');

        await act(async () => {
          render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
            service: 'arabic',
            pageMetadata: {
              atiAnalytics: {
                language: 'ar',
                pageTitle,
                pageIdentifier,
                contentType,
              },
              type: pageType,
            },
            pageType,
            toggles: { eventTracking: { enabled: true } },
          });
        });

        expect(buildConfigSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            counterName: pageIdentifier,
          }),
        );
      },
    );

    it('passes a supplied holding image to the player configuration', async () => {
      const buildConfigSpy = jest.spyOn(buildConfig, 'default');
      const holdingImageURL =
        'https://ichef.bbci.co.uk/ace/ws/{width}/cpsprodpb/promo-image.jpg.webp';

      await act(async () => {
        render(
          <MediaPlayer
            blocks={aresMediaBlocks as MediaBlock[]}
            holdingImageURL={holdingImageURL}
          />,
        );
      });

      expect(buildConfigSpy).toHaveBeenCalledWith(
        expect.objectContaining({ holdingImageURL }),
      );
    });
  });

  describe('AMP', () => {
    it('should render the AMP version of the media player', async () => {
      let container;

      await act(async () => {
        ({ container } = render(
          <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />,
          {
            id: 'cn8jgj8rjppo',
            isAmp: true,
          },
        ));
      });

      const ampPlayer = (container as unknown as HTMLElement).querySelector(
        'amp-iframe',
      );

      const ampIframeUrl = ampPlayer?.getAttribute('src');

      expect(ampPlayer).toBeInTheDocument();
      expect(ampIframeUrl).toEqual(
        'https://web-cdn.test.api.bbci.co.uk/ws/av-embeds/articles/cn8jgj8rjppo/p01k6msm/en-GB/amp',
      );
    });
  });

  describe('FakeFullscreenStyles', () => {
    const FAKE_FULLSCREEN_STYLE_ID = 'simorgh-fake-fullscreen-styles';

    const getFakeFullscreenStyleElements = () =>
      document.head.querySelectorAll(`style#${FAKE_FULLSCREEN_STYLE_ID}`);

    afterEach(() => {
      document
        .getElementById(FAKE_FULLSCREEN_STYLE_ID)
        ?.parentNode?.removeChild(
          document.getElementById(FAKE_FULLSCREEN_STYLE_ID) as HTMLElement,
        );
    });

    it('adds the fake fullscreen styles to the document head', async () => {
      await act(async () => {
        render(<MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />, {
          id: 'testId',
        });
      });

      const styleElement = document.getElementById(FAKE_FULLSCREEN_STYLE_ID);

      expect(styleElement).toBeInTheDocument();
      expect(styleElement?.tagName).toBe('STYLE');
      expect(styleElement?.textContent).toBe(fakeFullscreenStyles);
    });

    it('only adds the fake fullscreen styles once when multiple players are rendered', async () => {
      await act(async () => {
        render(
          <>
            <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />
            <MediaPlayer blocks={aresMediaBlocks as MediaBlock[]} />
          </>,
          {
            id: 'testId',
          },
        );
      });

      expect(getFakeFullscreenStyleElements()).toHaveLength(1);
    });

    it('does not add the fake fullscreen styles for audio players', async () => {
      await act(async () => {
        render(
          <MediaPlayer
            blocks={[livePageAudioClipMediaBlock] as MediaBlock[]}
          />,
          {
            id: 'testId',
            pageType: LIVE_PAGE,
          },
        );
      });

      expect(document.getElementById(FAKE_FULLSCREEN_STYLE_ID)).toBeNull();
    });
  });
});
