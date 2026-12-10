import {
  fireEvent,
  render,
  screen,
} from '../react-testing-library-with-providers';
import MessageBanner from '.';
import Heading from '../Heading';
import { kyrgyzMessageBannerOnePromo } from './fixtures';
import * as viewTracking from '../../hooks/useViewTracker';
import * as clickTracking from '../../hooks/useClickTrackerHandler';

jest.mock('../../hooks/useViewTracker', () => ({
  __esModule: true,
  ...jest.requireActual('../../hooks/useViewTracker'),
}));

jest.mock('../../hooks/useClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('../../hooks/useClickTrackerHandler'),
}));

describe('MessageBanner', () => {
  const summary = kyrgyzMessageBannerOnePromo.summaries[0];
  const eventTrackingData = {
    componentName: 'message-banner',
    groupTracker: {
      type: 'message-banner',
      position: '1',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const getContentImage = () => {
    const contentImage = screen
      .getAllByAltText('')
      .find(image => !image.closest('.external-svg'));

    if (!contentImage) {
      throw new Error('Expected a message banner content image');
    }

    return contentImage;
  };

  describe('for a curation with 1 summary', () => {
    it('should render the heading correctly', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );
      const heading = screen.getByText(kyrgyzMessageBannerOnePromo.title);
      expect(heading).toBeInTheDocument();
    });

    it('should display the banner heading correctly as an H2', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );
      expect(screen.getByText(kyrgyzMessageBannerOnePromo.title).nodeName).toBe(
        'H2',
      );
    });

    it('should display the banner subtext correctly as a Paragraph', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );
      expect(screen.getByText(summary.description).nodeName).toBe('P');
    });

    it('should display link text correctly as an Anchor', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );
      const ctaLink = screen.getByRole('link');
      expect(ctaLink.getAttribute('href')).toEqual(summary.link);
      expect(ctaLink.textContent).toEqual(summary.title);
    });

    it('should render an image with the correct image src', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );
      const image = getContentImage();
      expect(image.getAttribute('src')).toEqual(
        'https://ichef.test.bbci.co.uk/ace/ws/224/cpsdevpb/66b8/test/d1be6bc0-8114-11ed-bd83-8f15ba358e41.png',
      );
    });

    it('should render an image with the correct srcSet and sizes', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );
      const image = getContentImage();
      const imagePath =
        'cpsdevpb/66b8/test/d1be6bc0-8114-11ed-bd83-8f15ba358e41.png';
      const separator = ', \n                          ';

      expect(image.getAttribute('srcset')).toEqual(
        [
          `https://ichef.test.bbci.co.uk/ace/ws/184/${imagePath} 184w`,
          `https://ichef.test.bbci.co.uk/ace/ws/368/${imagePath} 368w`,
          `https://ichef.test.bbci.co.uk/ace/ws/224/${imagePath} 224w`,
          `https://ichef.test.bbci.co.uk/ace/ws/448/${imagePath} 448w`,
          `https://ichef.test.bbci.co.uk/ace/ws/420/${imagePath} 420w`,
          `https://ichef.test.bbci.co.uk/ace/ws/840/${imagePath} 840w`,
        ].join(separator),
      );
      expect(image.getAttribute('sizes')).toEqual(
        '(max-width: 37.4375rem) 184px, (max-width: 62.9375rem) 224px, 420px',
      );
    });

    it('should render an image with the pre-existing srcSet and sizes for services excluded from the desktop larger image layout', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
        { service: 'arabic' },
      );
      const image = getContentImage();
      const imagePath =
        'cpsdevpb/66b8/test/d1be6bc0-8114-11ed-bd83-8f15ba358e41.png';
      const separator = ', \n                          ';

      expect(image.getAttribute('srcset')).toEqual(
        [
          `https://ichef.test.bbci.co.uk/ace/ws/184/${imagePath} 184w`,
          `https://ichef.test.bbci.co.uk/ace/ws/368/${imagePath} 368w`,
          `https://ichef.test.bbci.co.uk/ace/ws/224/${imagePath} 224w`,
          `https://ichef.test.bbci.co.uk/ace/ws/448/${imagePath} 448w`,
        ].join(separator),
      );
      expect(image.getAttribute('sizes')).toEqual(
        '(max-width: 37.4375rem) 184px, 224px',
      );
    });

    it('should have an image with an empty alt text', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );
      const image = getContentImage();
      expect(image).toBeInTheDocument();
    });
  });

  describe('desktop larger image layout (WS-3540)', () => {
    const excludedServices = [
      'hausa',
      'urdu',
      'arabic',
      'russian',
      'gahuza',
    ] as const;

    type DesktopBannerRenderOptions = NonNullable<
      Parameters<typeof render>[1]
    > & {
      withoutImage?: boolean;
    };

    const renderDesktopBanner = ({
      withoutImage = false,
      ...options
    }: DesktopBannerRenderOptions = {}) =>
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={withoutImage ? undefined : summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
        options,
      );

    it.each(excludedServices)(
      'should not apply the desktop CTA link width class for %s',
      service => {
        const { container } = renderDesktopBanner({ service });

        const [callToActionLink] = container.getElementsByTagName('a');
        expect(callToActionLink.className).not.toMatch(
          /callToActionLinkDesktop/,
        );
      },
    );

    it('should apply the desktop CTA link width class for services not in the exclusion list', () => {
      const { container } = renderDesktopBanner({ service: 'mundo' });

      const [callToActionLink] = container.getElementsByTagName('a');
      expect(callToActionLink.className).toMatch(/callToActionLinkDesktop/);
    });

    it.each([
      { context: 'Lite pages', options: { isLite: true } },
      { context: 'banners without an image', options: { withoutImage: true } },
    ])('should not apply desktop image classes to $context', ({ options }) => {
      const { container } = renderDesktopBanner(options);

      expect(container.innerHTML).not.toMatch(
        /(?:card|textWrap|flex|image|callToActionLink)Desktop/,
      );
    });

    it('should not set inline padding-bottom on the AMP image wrapper', () => {
      const { container } = renderDesktopBanner({ isAmp: true });

      const ampImage = container.querySelector('amp-img');
      expect(ampImage).toHaveAttribute('layout', 'fill');
      expect(ampImage?.parentElement?.getAttribute('style')).not.toContain(
        'padding-bottom',
      );
    });
  });

  describe('view tracking', () => {
    const viewTrackerSpy = jest.spyOn(viewTracking, 'default');

    it('should not be enabled if event tracking data not provided', () => {
      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );

      expect(viewTrackerSpy).toHaveBeenCalledWith(undefined);
    });

    it('should register view tracker if event tracking data provided', () => {
      const eventTrackingDataModel = {
        ...eventTrackingData,
        groupTracker: {
          ...eventTrackingData,
          link: summary.link,
        },
      };

      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
          eventTrackingData={eventTrackingDataModel}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );

      expect(viewTrackerSpy).toHaveBeenCalledWith({
        ...eventTrackingDataModel,
        optimizelyComponentName: 'cta',
      });
    });
  });

  describe('click tracking', () => {
    const clickTrackerSpy = jest
      .spyOn(clickTracking, 'default')
      .mockImplementation();

    it('should not be enabled if event tracking data not provided', () => {
      const { container } = render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );

      expect(clickTrackerSpy).toHaveBeenCalledWith(undefined);

      const [callToActionLink] = container.getElementsByTagName('a');
      fireEvent.click(callToActionLink);
      expect(callToActionLink.onclick).toBeFalsy();
    });

    it('should register click tracker if event tracking data provided', () => {
      const eventTrackingDataModel = {
        ...eventTrackingData,
        groupTracker: {
          ...eventTrackingData,
          link: summary.link,
        },
      };

      render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
          eventTrackingData={eventTrackingDataModel}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );

      expect(clickTrackerSpy).toHaveBeenCalledWith({
        ...eventTrackingDataModel,
        optimizelyComponentName: 'cta',
      });
    });

    it('should handle a click event when call to action link clicked', () => {
      clickTrackerSpy.mockRestore();

      const { container } = render(
        <MessageBanner
          description={summary.description}
          link={summary.link}
          linkText={summary.title}
          image={summary.imageUrl}
          eventTrackingData={eventTrackingData}
        >
          <Heading level={2} id="banner-heading">
            {kyrgyzMessageBannerOnePromo.title}
          </Heading>
        </MessageBanner>,
      );

      const [callToActionLink] = container.getElementsByTagName('a');
      fireEvent.click(callToActionLink);

      expect(callToActionLink.onclick).toBeTruthy();
    });
  });
});
