import { PropsWithChildren } from 'react';
import { renderHook } from '@testing-library/react';
import { RequestContextProvider } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import type { Services } from '#app/models/types/global';
import { HOME_PAGE } from '#app/routes/utils/pageTypes';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import useOptimizelyVariation from '#app/hooks/useOptimizelyVariation';
import useMyNewsLabelTranslations from '.';
import {
  MY_BBC_GUEST_TITLE,
  MY_BBC_LABEL,
  MY_BBC_LABEL_EXPERIMENT_NAME,
  MY_BBC_LABEL_EXPERIMENT_VARIANT,
} from './config';

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(() => null),
}));

const mockUseOptimizelyVariation = jest.mocked(useOptimizelyVariation);

const tooltip = {
  success: { title: 'a', bodyBefore: 'b', bodyAfter: '' },
  error: { title: 'c', body: 'd' },
  removed: { title: 'e', bodyBefore: 'f', bodyAfter: '' },
  myNewsLinkText: 'Notícias para você',
  myNewsUrl: 'https://www.bbc.com/portuguese/my-news',
  closeLabel: 'Fechar',
};

const translations = {
  myNews: {
    title: 'Notícias para você',
    guestTitle: 'Bem-vindo à Notícias para você',
    description: 'Matérias salvas',
  },
  actionTooltip: tooltip,
  followTopicTooltip: tooltip,
};

const renderTranslations = (
  service: Services,
  platform: { isAmp?: boolean; isApp?: boolean; isLite?: boolean } = {},
) =>
  renderHook(() => useMyNewsLabelTranslations(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <RequestContextProvider
        pageType={HOME_PAGE}
        pathname="/portuguese"
        service={service}
        {...platform}
      >
        <ServiceContext.Provider
          value={{ service, translations } as unknown as ServiceConfig}
        >
          {children}
        </ServiceContext.Provider>
      </RequestContextProvider>
    ),
  });

describe('useMyNewsLabelTranslations', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns the original translations in control', () => {
    mockUseOptimizelyVariation.mockReturnValue('control');

    const { result } = renderTranslations('portuguese');

    expect(result.current).toBe(translations);
  });

  it('replaces My News references with My BBC in the variant', () => {
    mockUseOptimizelyVariation.mockReturnValue(MY_BBC_LABEL_EXPERIMENT_VARIANT);

    const { result } = renderTranslations('portuguese');

    expect(result.current?.myNews).toEqual({
      ...translations.myNews,
      title: MY_BBC_LABEL,
      guestTitle: MY_BBC_GUEST_TITLE,
    });
    expect(result.current?.actionTooltip?.myNewsLinkText).toBe(MY_BBC_LABEL);
    expect(result.current?.followTopicTooltip?.myNewsLinkText).toBe(
      MY_BBC_LABEL,
    );
    expect(result.current?.actionTooltip?.myNewsUrl).toBe(tooltip.myNewsUrl);
  });

  it('only runs the experiment for the portuguese service', () => {
    renderTranslations('mundo');

    expect(mockUseOptimizelyVariation).toHaveBeenCalledWith({
      experimentName: MY_BBC_LABEL_EXPERIMENT_NAME,
      enabled: false,
    });

    renderTranslations('portuguese');

    expect(mockUseOptimizelyVariation).toHaveBeenLastCalledWith({
      experimentName: MY_BBC_LABEL_EXPERIMENT_NAME,
      enabled: true,
    });
  });

  it.each([
    ['AMP', { isAmp: true }],
    ['app', { isApp: true }],
    ['Lite', { isLite: true }],
  ])('disables the experiment for %s requests', (_, platform) => {
    renderTranslations('portuguese', platform);

    expect(mockUseOptimizelyVariation).toHaveBeenCalledWith({
      experimentName: MY_BBC_LABEL_EXPERIMENT_NAME,
      enabled: false,
    });
  });
});
