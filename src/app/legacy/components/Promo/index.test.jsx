import moment from 'moment';
import {
  render,
  screen,
  waitFor,
} from '../../../components/react-testing-library-with-providers';

import Promo from '.';

const Fixture = ({ useLargeImages = false, timestamp = Date.now() }) => (
  <Promo>
    <Promo.Image
      useLargeImages={useLargeImages}
      src="https://ichef.test.bbci.co.uk/ace/ws/{width}/cpsdevpb/3502/test/0c533a40-770b-11ed-bd83-8f15ba358e41.jpg"
      alt="Test image alt text"
      loading="lazy"
    />
    <Promo.Heading>test heading</Promo.Heading>
    <Promo.A>test link tag</Promo.A>
    <Promo.Body>test body</Promo.Body>
    <Promo.Timestamp>{timestamp}</Promo.Timestamp>
  </Promo>
);

const FixtureWithWebp = ({
  useLargeImages = false,
  timestamp = Date.now(),
}) => (
  <Promo>
    <Promo.Image
      useLargeImages={useLargeImages}
      src="https://ichef.test.bbci.co.uk/ace/ws/{width}/cpsdevpb/3502/test/0c533a40-770b-11ed-bd83-8f15ba358e41.jpg.webp"
      alt="Test image alt text"
      loading="lazy"
    />
    <Promo.Heading>test heading</Promo.Heading>
    <Promo.A>test link tag</Promo.A>
    <Promo.Body>test body</Promo.Body>
    <Promo.Timestamp>{timestamp}</Promo.Timestamp>
  </Promo>
);

const FixtureProgrammes = ({ useLargeImages = false }) => (
  <Promo>
    <Promo.Image
      useLargeImages={useLargeImages}
      src="https://ichef.bbci.co.uk/images/ic/{width}xn/p06vzdgj.jpg"
      alt="Test image alt text"
      loading="lazy"
    />
    <Promo.Heading>test heading</Promo.Heading>
    <Promo.A>test link tag</Promo.A>
    <Promo.Body>test body</Promo.Body>
  </Promo>
);

const FixtureProgrammesWithWebp = ({ useLargeImages = false }) => (
  <Promo>
    <Promo.Image
      useLargeImages={useLargeImages}
      src="https://ichef.bbci.co.uk/images/ic/{width}xn/p06vzdgj.jpg.webp"
      alt="Test image alt text"
      loading="lazy"
    />
    <Promo.Heading>test heading</Promo.Heading>
    <Promo.A>test link tag</Promo.A>
    <Promo.Body>test body</Promo.Body>
  </Promo>
);

describe('Promo component - Image', () => {
  it.each([undefined, null, ''])(
    'renders a placeholder without requesting an image when src is %s',
    src => {
      const { container } = render(
        <Promo.Image src={src} alt="" isPortraitImage>
          <span>Media overlay</span>
        </Promo.Image>,
      );

      expect(container.querySelector('img')).not.toBeInTheDocument();
      expect(container.querySelector('picture')).not.toBeInTheDocument();
      expect(container.querySelector('[srcset]')).not.toBeInTheDocument();
      expect(screen.getByText('Media overlay')).toBeInTheDocument();
      expect(
        container.querySelector('span[aria-hidden="true"]'),
      ).not.toBeInTheDocument();
      expect(container.firstChild.firstChild).toHaveStyle({
        backgroundRepeat: 'no-repeat',
      });
    },
  );

  it('should render image using correct resolution and no large image on desktop', () => {
    render(<Fixture />);
    const imageEl = screen.getByAltText('Test image alt text');
    expect(imageEl).toHaveAttribute(
      'sizes',
      `(min-width: 63rem) 232px, (min-width: 37.5rem) 50vw, 33vw`,
    );
  });
  it('should use large image resolution and width when large image is true on desktop', () => {
    render(<Fixture useLargeImages />);
    const imageEl = screen.getByAltText('Test image alt text');
    expect(imageEl).toHaveAttribute(
      'sizes',
      `(min-width: 63rem) 800px, (min-width: 37.5rem) 66vw, 100vw`,
    );
  });

  it('should create src set using correct resolutions - programmes iChef recipes ', () => {
    render(<FixtureProgrammes />);

    const image = screen.getByAltText('Test image alt text');
    const srcSet = image.getAttribute('srcSet');

    const expectedResolutions = [96, 128, 176, 240, 352, 464, 672, 800];
    expectedResolutions.forEach(resolution => {
      expect(srcSet).toContain(`${resolution}w`);
    });
  });

  it('should create src set using resolutions - all other iChef Recipes', () => {
    render(<Fixture />);

    const image = screen.getByAltText('Test image alt text');
    const srcSet = image.getAttribute('srcSet');

    const expectedResolutions = [85, 120, 170, 232, 325, 450, 660, 800];
    expectedResolutions.forEach(resolution => {
      expect(srcSet).toContain(`${resolution}w`);
    });
  });

  it('should append a webp file extension - programmes iChef recipes', () => {
    render(<FixtureProgrammes />);

    const image = screen.getByAltText('Test image alt text');
    const srcSet = image.getAttribute('srcSet');

    const expectedResolutions = [96, 128, 176, 240, 352, 464, 672, 800];
    expectedResolutions.forEach(resolution => {
      expect(srcSet).toContain(
        `https://ichef.bbci.co.uk/images/ic/${resolution}xn/p06vzdgj.jpg.webp ${resolution}w`,
      );
    });
  });

  it('should have only one webp file extension when URL has one already - programmes iChef recipes', () => {
    render(<FixtureProgrammesWithWebp />);

    const image = screen.getByAltText('Test image alt text');
    const srcSet = image.getAttribute('srcSet');

    const expectedResolutions = [96, 128, 176, 240, 352, 464, 672, 800];
    expectedResolutions.forEach(resolution => {
      expect(srcSet).toContain(
        `https://ichef.bbci.co.uk/images/ic/${resolution}xn/p06vzdgj.jpg.webp ${resolution}w`,
      );
    });
  });

  it('should append a webp file extension - all other iChef Recipes', () => {
    render(<Fixture />);

    const image = screen.getByAltText('Test image alt text');
    const srcSet = image.getAttribute('srcSet');

    const expectedResolutions = [85, 120, 170, 232, 325, 450, 660, 800];
    expectedResolutions.forEach(resolution => {
      expect(srcSet).toContain(
        `https://ichef.test.bbci.co.uk/ace/ws/${resolution}/cpsdevpb/3502/test/0c533a40-770b-11ed-bd83-8f15ba358e41.jpg.webp ${resolution}w`,
      );
    });
  });

  it('should have only one webp file extension when URL has one already - all other iChef Recipes', () => {
    render(<FixtureWithWebp />);

    const image = screen.getByAltText('Test image alt text');
    const srcSet = image.getAttribute('srcSet');

    const expectedResolutions = [85, 120, 170, 232, 325, 450, 660, 800];
    expectedResolutions.forEach(resolution => {
      expect(srcSet).toContain(
        `https://ichef.test.bbci.co.uk/ace/ws/${resolution}/cpsdevpb/3502/test/0c533a40-770b-11ed-bd83-8f15ba358e41.jpg.webp ${resolution}w`,
      );
    });
  });
});

describe('Promo component - Timestamp', () => {
  it('does not render an invalid timestamp', () => {
    const { container } = render(<Fixture timestamp="invalid" />, {
      service: 'mundo',
    });

    expect(container.querySelector('time')).not.toBeInTheDocument();
  });

  describe('Publication year', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-11-12T12:00:00Z'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('omits the year for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'mundo' },
      );

      expect(container.querySelector('time')).toHaveTextContent(
        /^3 noviembre$/,
      );
      expect(container.querySelector('time')).toHaveAttribute(
        'datetime',
        '2026-11-03',
      );
    });

    it('includes the year for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'mundo',
      });

      expect(screen.getByText('3 noviembre 2025')).toBeInTheDocument();
    });

    it('renders the native Japanese date format for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'japanese' },
      );

      expect(container.querySelector('time')).toHaveTextContent(/^11月3日$/);
    });

    it('renders the Japanese date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'japanese',
      });

      expect(screen.getByText('2025年11月3日')).toBeInTheDocument();
    });

    it('renders the native Simplified Chinese date format for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'zhongwen', variant: 'simp' },
      );

      expect(container.querySelector('time')).toHaveTextContent(/^11月3日$/);
    });

    it('renders the Simplified Chinese date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'zhongwen',
        variant: 'simp',
      });

      expect(screen.getByText('2025年11月3日')).toBeInTheDocument();
    });

    it('renders the native Traditional Chinese date format for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'zhongwen', variant: 'trad' },
      );

      expect(container.querySelector('time')).toHaveTextContent(/^11月3日$/);
    });

    it('renders the Traditional Chinese date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'zhongwen',
        variant: 'trad',
      });

      expect(screen.getByText('2025年11月3日')).toBeInTheDocument();
    });

    it('renders the native Korean date format for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'korean' },
      );

      expect(container.querySelector('time')).toHaveTextContent(/^11월 3일$/);
    });

    it('renders the Korean date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'korean',
      });

      expect(screen.getByText('2025년 11월 3일')).toBeInTheDocument();
    });

    it('retains both years for Persian promos with an alternative calendar', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'persian' },
      );

      expect(container.querySelector('time')).toHaveTextContent(
        /^۱۲ آبان ۱۴۰۵ - ۳ نوامبر ۲۰۲۶$/,
      );
    });

    it('renders the Persian date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'persian',
      });

      expect(
        screen.getByText('۱۲ آبان ۱۴۰۴ - ۳ نوامبر ۲۰۲۵'),
      ).toBeInTheDocument();
    });

    it('renders the Pashto date format for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'pashto' },
      );

      expect(container.querySelector('time')).toHaveTextContent(
        /^۱۲ لړم ۱۴۰۵ - ۳ نومبر ۲۰۲۶$/,
      );
    });

    it('renders the Pashto date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'pashto',
      });

      expect(
        screen.getByText('۱۲ لړم ۱۴۰۴ - ۳ نومبر ۲۰۲۵'),
      ).toBeInTheDocument();
    });

    it.each([
      ['persian', '۲۱ بهمن ۱۴۰۴ - ۱۰ فوریه ۲۰۲۶'],
      ['pashto', '۲۱ سلواغه ۱۴۰۴ - ۱۰ فبروري ۲۰۲۶'],
    ])(
      'retains both publication years for %s service with an alternative calendar',
      (service, expected) => {
        render(<Fixture timestamp="2026-02-10T12:00:00Z" />, { service });

        expect(screen.getByRole('time')).toHaveTextContent(expected);
      },
    );

    it('renders the native Hungarian date format for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'magyarul' },
      );

      expect(container.querySelector('time')).toHaveTextContent(
        /^november 3\.$/,
      );
    });

    it('renders the Hungarian date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'magyarul',
      });

      expect(screen.getByText('2025. november 3.')).toBeInTheDocument();
    });

    it('renders the native Sinhala date format for dates published this year', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'sinhala' },
      );

      expect(container.querySelector('time')).toHaveTextContent(
        /^නොවැම්බර් 3$/,
      );
    });

    it('renders the Sinhala date format for dates published in a different year', () => {
      render(<Fixture timestamp="2025-11-03T05:17:09.393Z" />, {
        service: 'sinhala',
      });

      expect(screen.getByText('2025 නොවැම්බර් 3')).toBeInTheDocument();
    });

    it('preserves the ordinal day suffix for pidgin when the year is omitted', () => {
      const { container } = render(
        <Fixture timestamp="2026-11-03T05:17:09.393Z" />,
        { service: 'pidgin' },
      );

      expect(container.querySelector('time')).toHaveTextContent(
        /^3rd November$/,
      );
    });
  });

  describe('Publication year across a timezone boundary', () => {
    // The Japanese service uses the Asia/Tokyo timezone (UTC+9). A timestamp
    // that falls in the previous calendar year in UTC can already be in the
    // "current" year once converted to the service's local timezone. This
    // confirms the year comparison is timezone-aware rather than comparing
    // raw UTC years.
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-01-01T10:00:00Z')); // 2026-01-01 19:00 in Tokyo
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('omits the year when the UTC year differs but the local year matches', () => {
      const { container } = render(
        <Fixture timestamp="2025-12-31T16:00:00Z" />, // 2026-01-01 01:00 in Tokyo
        { service: 'japanese' },
      );

      expect(container.querySelector('time')).toHaveTextContent(/^1月1日$/);
    });
  });

  describe('Past dates', () => {
    it('should render timestamp in string format', () => {
      const stringTimestamp = '2023-11-03T05:17:09.393Z';
      const { getByText } = render(<Fixture timestamp={stringTimestamp} />, {
        service: 'mundo',
      });
      expect(getByText('3 noviembre 2023')).toBeInTheDocument();
    });
    it('should render timestamp in epoch format', () => {
      const unixTimestamp = 1698995115000;
      const { getByText } = render(<Fixture timestamp={unixTimestamp} />, {
        service: 'mundo',
      });
      expect(getByText('3 noviembre 2023')).toBeInTheDocument();
    });
  });

  describe('Relative times', () => {
    const epochTimeNow = new Date('2026-11-12T12:00:00Z').getTime();

    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(epochTimeNow);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const calcTimestampMinutesAgo = minutes =>
      new Date(epochTimeNow - 60 * 1000 * minutes);

    const calcTimestampHoursAgo = hours =>
      new Date(epochTimeNow - 60 * 60 * 1000 * hours);
    describe('Relative time 0 minute ago', () => {
      it('should render 1 minute ago timestamp in string format if time since last published is less than 1 minute ago', () => {
        // We do not want the timestamp to say 0 minutes if time since last published is less than 1 minute ago.
        // Relative time stamp will say 1 minute ago for last published between 0 minutes and 1.59 minutes
        const zeroMinuteAgoString = calcTimestampMinutesAgo(0).toISOString();
        const { getByText } = render(
          <Fixture timestamp={zeroMinuteAgoString} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText('1 minuto')).toBeInTheDocument();
      });
      it('should render 1 minute ago timestamp in epoch format if time since last published is less than 1 minute ago', () => {
        const zeroMinuteAgoEpoch = calcTimestampMinutesAgo(0).getTime();
        const { getByText } = render(
          <Fixture timestamp={zeroMinuteAgoEpoch} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText('1 minuto')).toBeInTheDocument();
      });
    });
    describe('Relative time 59 minutes ago', () => {
      it('should render timestamp in string format', () => {
        const fiftyNineMinutesAgoString =
          calcTimestampMinutesAgo(59).toISOString();
        const { getByText } = render(
          <Fixture timestamp={fiftyNineMinutesAgoString} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText('59 minutos')).toBeInTheDocument();
      });
      it('should render in timestamp epoch format', () => {
        const fiftyNineMinutesAgoEpoch = calcTimestampMinutesAgo(59).getTime();
        const { getByText } = render(
          <Fixture timestamp={fiftyNineMinutesAgoEpoch} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText('59 minutos')).toBeInTheDocument();
      });
    });
    describe('Relative time 9 hours ago', () => {
      it('should render timestamp in string format', () => {
        const nineHoursAgoString = calcTimestampHoursAgo(9).toISOString();
        const { getByText } = render(
          <Fixture timestamp={nineHoursAgoString} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText('9 horas')).toBeInTheDocument();
      });
      it('should render timestamp in epoch format', () => {
        const nineHoursAgoEpoch = calcTimestampHoursAgo(9).getTime();
        const { getByText } = render(
          <Fixture timestamp={nineHoursAgoEpoch} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText('9 horas')).toBeInTheDocument();
      });
    });
    describe('Relative time more than 10 hours ago', () => {
      moment.locale('es');
      it('should render timestamp in ISO string format', () => {
        const overTenHoursString = calcTimestampHoursAgo(11).toISOString();
        const dateTenHoursAgo = moment.utc(overTenHoursString).format('D MMMM');
        const { getByText } = render(
          <Fixture timestamp={overTenHoursString} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText(dateTenHoursAgo)).toBeInTheDocument();
      });
      it('should render timestamp in epoch format', () => {
        const overTenHoursEpoch = calcTimestampHoursAgo(11).getTime();
        const dateTenHoursAgo = moment.utc(overTenHoursEpoch).format('D MMMM');
        const { getByText } = render(
          <Fixture timestamp={overTenHoursEpoch} />,
          {
            service: 'mundo',
          },
        );
        expect(getByText(dateTenHoursAgo)).toBeInTheDocument();
      });
    });
  });
});

describe('Promo component - Next.js Image adapter', () => {
  // Production BFF shape: content summaries return WebP iChef templates.
  const TEMPLATE =
    'https://ichef.bbci.co.uk/ace/ws/{width}/cpsprodpb/17CDB/production/_123699479_indigena.jpg.webp';
  const JPEG_TEMPLATE = TEMPLATE.replace(/\.webp$/, '');
  const toggles = { nextJsImageAdapter: { enabled: true } };

  const AdapterFixture = props => (
    <Promo>
      <Promo.Image src={TEMPLATE} alt="Adapter alt text" {...props} />
      <Promo.Heading>test heading</Promo.Heading>
    </Promo>
  );

  const getImage = () => screen.getByAltText('Adapter alt text');

  it.each([
    ['lazy', { lazyLoad: true }],
    ['eager', { lazyLoad: false }],
    ['high priority', { lazyLoad: false, fetchPriority: 'high' }],
    ['large images', { lazyLoad: true, useLargeImages: true }],
    [
      'video collection',
      { lazyLoad: true, mobileSize: '100vw', tabletSize: '100vw' },
    ],
    ['JPEG template', { lazyLoad: true, src: JPEG_TEMPLATE }],
    ['homepage picture', { lazyLoad: true }, 'home'],
    [
      'explicit image defaults',
      {
        darkPlaceholder: false,
        fillParentAtDesktop: false,
        hasCaption: false,
        isPortraitOrientation: false,
        placeholder: true,
        preload: false,
      },
    ],
  ])(
    'renders the same image attributes as the existing renderer (%s)',
    (_, props, pageType = 'article') => {
      const attributes = [
        'alt',
        'src',
        'loading',
        'fetchpriority',
        'data-nimg',
      ];
      const getRendered = enabled => {
        const { container, unmount } = render(<AdapterFixture {...props} />, {
          pageType,
          toggles: { nextJsImageAdapter: { enabled } },
        });
        const img = getImage();
        const wrapper = img.closest('div');
        const fallback =
          container.querySelector('source[type="image/jpeg"]') ?? img;
        const result = {
          ...Object.fromEntries(
            attributes.map(name => [name, img.getAttribute(name)]),
          ),
          sizes: fallback.getAttribute('sizes'),
          webpSizes: container
            .querySelector('source[type="image/webp"]')
            ?.getAttribute('sizes'),
          paddingBottom: wrapper.style.paddingBottom,
        };
        unmount();
        return result;
      };

      const existing = getRendered(false);
      const adapter = getRendered(true);

      expect(existing['data-nimg']).toBeNull();
      expect(existing.webpSizes).toBe(
        pageType === 'home' ? existing.sizes : undefined,
      );
      expect(adapter).toEqual({
        ...existing,
        'data-nimg': '1',
        // The fallback <img> uses the original format, so browsers without WebP can show it.
        src: existing.src.replace(/\.webp$/, ''),
        webpSizes: existing.sizes,
      });
    },
  );

  it('maps fetchPriority="high" to eager, high-priority loading', () => {
    render(<AdapterFixture lazyLoad={false} fetchPriority="high" />, {
      toggles,
    });

    expect(getImage()).toHaveAttribute('data-nimg', '1');
    expect(getImage()).toHaveAttribute('loading', 'eager');
    expect(getImage()).toHaveAttribute('fetchpriority', 'high');
  });

  it('keeps the existing renderer for portrait images', () => {
    render(<AdapterFixture isPortraitImage />, { toggles });

    expect(getImage()).not.toHaveAttribute('data-nimg');
  });

  it('adds WebP candidates for JPEG templates', () => {
    const { container } = render(<AdapterFixture src={JPEG_TEMPLATE} />, {
      toggles,
    });

    const webpSrcSet = container
      .querySelector('source[type="image/webp"]')
      ?.getAttribute('srcset');
    expect(webpSrcSet).toMatch(/\.jpg\.webp \d+w/);
  });

  it.each([
    ['style', { style: { color: 'red' } }],
    ['imageRef', { imageRef: () => {} }],
    ['darkPlaceholder', { darkPlaceholder: true }],
    ['desktop fill', { fillParentAtDesktop: true }],
    ['hasCaption', { hasCaption: true }],
    ['portrait orientation', { isPortraitOrientation: true }],
    ['placeholder', { placeholder: false }],
    ['an unknown prop with a false value', { unknownOption: false }],
    ['width and height', { width: 800, height: 450 }],
  ])('keeps the existing renderer when %s is set', (_, props) => {
    render(<AdapterFixture {...props} />, { toggles });

    expect(getImage()).not.toHaveAttribute('data-nimg');
  });

  it('keeps lazy loading with high fetch priority on the existing renderer', () => {
    render(<AdapterFixture lazyLoad fetchPriority="high" />, { toggles });

    expect(getImage()).not.toHaveAttribute('data-nimg');
    expect(getImage()).toHaveAttribute('loading', 'lazy');
    expect(getImage()).toHaveAttribute('fetchpriority', 'high');
  });

  it('keeps a single preload link on the existing renderer', async () => {
    render(<AdapterFixture preload />, { toggles });

    expect(getImage()).not.toHaveAttribute('data-nimg');
    await waitFor(() => {
      expect(
        document.head.querySelectorAll('link[rel="preload"]'),
      ).toHaveLength(1);
    });
  });

  it('renders no image on Lite pages', () => {
    const { container } = render(<AdapterFixture />, {
      toggles,
      isLite: true,
    });

    expect(container.querySelector('img, picture, source')).toBeNull();
  });

  it('keeps AMP pages on the existing amp-img renderer with the adapter enabled', () => {
    const { container } = render(<AdapterFixture />, {
      toggles,
      isAmp: true,
    });

    expect(container.querySelector('amp-img')).toBeInTheDocument();
    expect(container.querySelector('[data-nimg]')).toBeNull();
  });

  it('keeps missing images on the existing placeholder', () => {
    const { container } = render(<AdapterFixture src={undefined} />, {
      toggles,
    });

    expect(container.querySelector('img, picture, source')).toBeNull();
  });

  it('keeps unsupported sources on the existing renderer', () => {
    render(
      <AdapterFixture src="https://ichef.bbci.co.uk/images/ic/640xn/p0b36kgx.png" />,
      { toggles },
    );

    expect(getImage()).not.toHaveAttribute('data-nimg');
  });

  it('renders no image or blurred background on Lite portrait pages', () => {
    const { container } = render(<AdapterFixture isPortraitImage />, {
      toggles,
      isLite: true,
    });

    expect(
      container.querySelector('img, picture, source, span[aria-hidden="true"]'),
    ).toBeNull();
  });

  it.each([false, true])(
    'does not render attribution on canonical images (adapter enabled: %s)',
    enabled => {
      const { container } = render(
        <AdapterFixture attribution="Photo: BBC" />,
        { toggles: { nextJsImageAdapter: { enabled } } },
      );

      expect(container).not.toHaveTextContent('Photo: BBC');
    },
  );
});
