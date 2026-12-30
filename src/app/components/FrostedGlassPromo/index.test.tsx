/* eslint-disable @typescript-eslint/no-explicit-any */
import { PropsWithChildren } from 'react';

import { ToggleContextProvider } from '../../contexts/ToggleContext';
import { RequestContextProvider } from '../../contexts/RequestContext';
import { ServiceContextProvider } from '../../contexts/ServiceContext';

import { HOME_PAGE, STORY_PAGE } from '../../routes/utils/pageTypes';
import makeRelativeUrlPath from '../../lib/utilities/makeRelativeUrlPath';
import * as clickTracking from '../../hooks/useClickTrackerHandler';
import { act, render } from '../react-testing-library-with-providers';
import { Services, Variants } from '../../models/types/global';

import {
  promoProps,
  cpsPromoFixture,
  linkPromoFixture,
  makeOptimoPromoFixture,
} from './fixtures';

import Promo from '.';
import { PromoProps } from './types';

interface Props extends PromoProps {
  service?: Services;
  variant?: Variants;
  pageType?: typeof HOME_PAGE | typeof STORY_PAGE;
  isAmp?: boolean;
}

jest.mock('#app/hooks/useHydrationDetection', () => ({
  __esModule: true,
  default: () => true,
}));

jest.mock('../../hooks/useClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('../../hooks/useClickTrackerHandler'),
}));

const Component = ({
  service = 'mundo',
  variant,
  pageType = STORY_PAGE,
  isAmp = false,
  ...rest
}: PropsWithChildren<Props>) => {
  return (
    <ServiceContextProvider service={service} variant={variant}>
      <RequestContextProvider
        isAmp={isAmp}
        isApp={false}
        service={service}
        pathname="/"
        pageType={pageType}
      >
        <ToggleContextProvider
          toggles={{
            eventTracking: { enabled: false },
          }}
        >
          <Promo {...rest} />
        </ToggleContextProvider>
      </RequestContextProvider>
    </ServiceContextProvider>
  );
};

describe('Frosted Glass Promo', () => {
  const originalIntersectionObserver = global.IntersectionObserver;
  let intersectionObserverCallback: IntersectionObserverCallback | undefined;
  let mockObserve: jest.Mock;
  let mockDisconnect: jest.Mock;

  const triggerIntersectionObserver = (isIntersecting = true) => {
    const callback = intersectionObserverCallback;

    if (!callback) return;

    act(() => {
      callback(
        [{ isIntersecting, intersectionRatio: 0 } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
  };

  beforeEach(() => {
    intersectionObserverCallback = undefined;
    mockObserve = jest.fn();
    mockDisconnect = jest.fn();

    global.IntersectionObserver = jest.fn(callback => {
      intersectionObserverCallback = callback;

      return {
        observe: mockObserve,
        disconnect: mockDisconnect,
        unobserve: jest.fn(),
        takeRecords: jest.fn(),
      };
    }) as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    global.IntersectionObserver = originalIntersectionObserver;
    jest.clearAllMocks();
  });

  it('maps prepared primary and fallback sources to typed homepage picture sources', () => {
    const { container } = render(
      <Component {...cpsPromoFixture} pageType={HOME_PAGE} />,
    );
    const primary = container.querySelector('source[type="image/webp"]');
    const fallback = container.querySelector('source[type="image/jpeg"]');
    const image = container.querySelector('picture img');
    const base =
      'https://ichef.bbci.co.uk/ace/ws/400/cpsdevpb/DDFC/test/_63482865_orange2.jpg';

    expect(primary).toHaveAttribute('srcset', `${base}.webp 400w`);
    expect(fallback).toHaveAttribute('srcset', `${base} 400w`);
    expect(primary).toHaveAttribute('sizes', '(min-width: 1008px) 400px');
    expect(fallback).toHaveAttribute('sizes', '(min-width: 1008px) 400px');
    expect(image).toHaveAttribute('src', `${base}.webp`);
    expect(image).toHaveAttribute('width', '976');
    expect(image).toHaveAttribute('height', '549');
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveStyle({ aspectRatio: '976 / 549' });
  });

  it('preserves AMP dimensions and source selection', () => {
    const { container } = render(<Component {...cpsPromoFixture} isAmp />);
    const image = container.querySelector('amp-img');

    expect(image).toHaveAttribute('layout', 'responsive');
    expect(image).toHaveAttribute('width', '976');
    expect(image).toHaveAttribute('height', '549');
    expect(image).toHaveAttribute(
      'srcset',
      'https://ichef.bbci.co.uk/ace/ws/400/cpsdevpb/DDFC/test/_63482865_orange2.jpg.webp 400w',
    );
    expect(container.querySelector('picture')).not.toBeInTheDocument();
  });

  it.each([
    { mode: 'AMP', isAmp: true, isLite: false },
    { mode: 'Lite', isAmp: false, isLite: true },
  ])(
    'keeps the static text panel in $mode without observing visibility',
    ({ isAmp, isLite }) => {
      const { container, getByTestId, getByRole, getByText } = render(
        <Promo {...cpsPromoFixture} />,
        { service: 'mundo', isAmp, isLite },
      );

      expect(mockObserve).not.toHaveBeenCalled();
      expect(
        getByTestId('frosted-glass-lazyload-placeholder'),
      ).toBeInTheDocument();
      expect(
        getByRole('link', { name: cpsPromoFixture.item.headlines.headline }),
      ).toHaveAttribute('href', cpsPromoFixture.item.locators.assetUri);
      expect(getByText('5 mayo 2016')).toBeInTheDocument();
      expect(
        container.querySelector('.lazyloadWrapper'),
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('[style*="background-image"]'),
      ).not.toBeInTheDocument();
    },
  );

  it('does not render images in Lite mode', () => {
    const { container } = render(<Promo {...cpsPromoFixture} />, {
      service: 'mundo',
      isLite: true,
    });

    expect(
      container.querySelector('img, amp-img, picture'),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector('[style*="background-image"]'),
    ).not.toBeInTheDocument();
  });

  it('still loads the frosted panel on canonical pages when intersecting', () => {
    const { container, queryByTestId } = render(
      <Promo {...cpsPromoFixture} />,
      {
        service: 'mundo',
      },
    );

    expect(global.IntersectionObserver).toHaveBeenCalledWith(
      expect.any(Function),
      { threshold: [0], rootMargin: '250px 0px' },
    );
    expect(mockObserve).toHaveBeenCalledTimes(1);

    triggerIntersectionObserver(false);

    expect(
      queryByTestId('frosted-glass-lazyload-placeholder'),
    ).toBeInTheDocument();

    triggerIntersectionObserver(true);

    expect(mockDisconnect).toHaveBeenCalledTimes(1);
    expect(
      queryByTestId('frosted-glass-lazyload-placeholder'),
    ).not.toBeInTheDocument();
    expect(container.querySelector('[style*="background-image"]')).toHaveStyle({
      backgroundImage:
        "url('https://ichef.bbci.co.uk/ace/ws/400/cpsdevpb/DDFC/test/_63482865_orange2.jpg.webp')",
    });
  });

  it('when given props directly', () => {
    const { container } = render(
      <Component {...(promoProps as unknown as PromoProps)} />,
    );
    expect(container).toMatchSnapshot();
  });

  it('when given props for a Optimo promo', () => {
    const validOptimoPromoFixture = makeOptimoPromoFixture({
      type: 'rawImage',
      model: {
        width: 800,
        height: 450,
        locator: '2105/test/a7436f40-a2dd-11ed-9015-6935ab4fa6ca.jpg',
        originCode: 'cpsdevpb',
        copyrightHolder: 'BBC',
        suitableForSyndication: true,
      },
    });
    const { container } = render(<Component {...validOptimoPromoFixture} />);
    expect(container).toMatchSnapshot();
  });

  it('when given props for a CPS promo', () => {
    const { container } = render(<Component {...cpsPromoFixture} />);
    expect(container).toMatchSnapshot();
  });

  it('when given props for a Link promo', () => {
    const { container } = render(<Component {...linkPromoFixture} />);
    expect(container).toMatchSnapshot();
  });

  it('when given props for an a Optimo promo with no image', () => {
    const optimoPromoFixtureNoImage = makeOptimoPromoFixture({});
    const { container } = render(<Component {...optimoPromoFixtureNoImage} />);
    expect(container).toMatchSnapshot();
  });

  it('should render the appropriate elements - Optimo Promo', () => {
    const validOptimoPromoFixture = makeOptimoPromoFixture({
      type: 'rawImage',
      model: {
        width: 800,
        height: 450,
        locator: '2105/test/a7436f40-a2dd-11ed-9015-6935ab4fa6ca.jpg',
        originCode: 'cpsdevpb',
        copyrightHolder: 'BBC',
        suitableForSyndication: true,
      },
    });
    const { container, getByText } = render(
      <Component {...validOptimoPromoFixture} />,
    );

    const promoHeadline = validOptimoPromoFixture?.item?.headlines
      ?.promoHeadline as any;

    expect(getByText('2 febrero 2023'));
    expect(getByText(promoHeadline.blocks[0].model.blocks[0].model.text));
    expect(
      container.querySelector(
        `a[href="${makeRelativeUrlPath(
          validOptimoPromoFixture.item.locators?.canonicalUrl,
        )}"]`,
      ),
    ).toBeInTheDocument();
  });

  it('should render the appropriate elements - CPS Promo', () => {
    const { container, getByText } = render(<Component {...cpsPromoFixture} />);

    expect(getByText('5 mayo 2016'));
    expect(getByText(cpsPromoFixture.item.headlines.headline));
    expect(
      container.querySelector(
        `a[href="${cpsPromoFixture.item.locators.assetUri}"]`,
      ),
    ).toBeInTheDocument();
  });

  it('should render the appropriate elements - Link Promo', () => {
    const { container, getByText } = render(
      <Component {...linkPromoFixture} service="pidgin" />,
    );
    expect(getByText('17th February 2020'));
    expect(getByText(linkPromoFixture.item.summary));
    expect(
      container.querySelector('a[href="/pidgin/sport-51434980"]'),
    ).toBeInTheDocument();
  });

  it('should render the appropriate elements - Optimo Promo No Image', () => {
    const optimoPromoFixtureNoImage = makeOptimoPromoFixture({});
    const { container, getByText } = render(
      <Component {...optimoPromoFixtureNoImage} />,
    );

    const promoHeadline = optimoPromoFixtureNoImage?.item?.headlines
      ?.promoHeadline as any;

    expect(getByText('2 febrero 2023'));
    expect(getByText(promoHeadline.blocks[0].model.blocks[0].model.text));
    expect(
      container.querySelector(
        `a[href="${makeRelativeUrlPath(
          optimoPromoFixtureNoImage.item.locators?.canonicalUrl,
        )}"]`,
      ),
    ).toBeInTheDocument();
    expect(
      container.querySelector(
        `img[src="https://ichef.bbci.co.uk/ace/ws/400/cpsprodpb/36D1/production/_127933041__63970643_bbc-news-world-service-logo-nc.png.webp"]`,
      ),
    ).toBeInTheDocument();
  });

  it('should render null - Invalid Optimo Promo', () => {
    const optimoPromoFixture = makeOptimoPromoFixture({});
    const invalidOptimoPromoFixture = {
      item: { ...optimoPromoFixture.item, headlines: {} },
    };

    const { container } = render(<Component {...invalidOptimoPromoFixture} />);
    expect(container).toBeEmptyDOMElement();
  });

  // Only expecting clicks to be emitted from here - view tracking is handled at
  // the list level - eg containers/CpsFeatureAnalysis
  it('should track clicks', () => {
    const clickTrackerSpy = jest.spyOn(clickTracking, 'default');
    render(<Component {...cpsPromoFixture} />);

    expect(clickTrackerSpy).toHaveBeenCalledWith({
      componentName: 'features',
      url: cpsPromoFixture.item.locators.assetUri,
    });
  });

  it('should render lazyload component for frosted glass section', () => {
    const { getByTestId } = render(
      <Component {...linkPromoFixture} service="pidgin" />,
    );
    expect(
      getByTestId('frosted-glass-lazyload-placeholder'),
    ).toBeInTheDocument();
  });
});
