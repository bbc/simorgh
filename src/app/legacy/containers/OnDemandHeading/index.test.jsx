import { formatUnixTimestamp } from '#app/lib/utilities/timestamp';
import {
  render,
  getByText,
  getByRole,
} from '../../../components/react-testing-library-with-providers';
import { ServiceContextProvider } from '../../../contexts/ServiceContext';
import OnDemandHeadingContainer from '.';
import { TV_PAGE } from '../../../routes/utils/pageTypes';

const releaseDateTimeStamp = 1587945600000;

const Component = ({
  ariaHidden,
  idAttr,
  episodeTitle,
  headingVariant,
  isLite,
}) => (
  <ServiceContextProvider service="news">
    <OnDemandHeadingContainer
      brandTitle="Dunia Pagi Ini"
      releaseDateTimeStamp={releaseDateTimeStamp}
      uuid="uuid"
      idAttr={idAttr}
      ariaHidden={ariaHidden}
      episodeTitle={episodeTitle}
      headingVariant={headingVariant}
      isLite={isLite}
    />
  </ServiceContextProvider>
);

describe('AudioPlayer blocks OnDemandHeading', () => {
  it('should render correctly', () => {
    render(<Component />);
    expect(document.querySelector('h1')).toBeInTheDocument();
    expect(
      getByText(document.querySelector('h1'), 'Dunia Pagi Ini'),
    ).toBeInTheDocument();
  });

  it('formats the release date when there is no episode title', () => {
    const { getByTestId } = render(<Component />);
    expect(getByTestId('sub-heading')).toHaveTextContent('27 April 2020');
  });

  it('should render heading correctly on dark UI page types', () => {
    render(<Component />, {
      pageType: TV_PAGE,
      service: 'afrique',
    });
    expect(document.querySelector('h1')).toBeInTheDocument();
    expect(
      getByText(document.querySelector('h1'), 'Dunia Pagi Ini'),
    ).toBeInTheDocument();
  });

  it('should have semantic h1 with child span with role attribute = text so that screen readers read the BrandTitle and Datestamp in one go', () => {
    render(<Component />);

    const outerH1 = document.querySelector('h1');
    const spanWithAriaRoleText = getByRole(outerH1, 'text');
    const brandTitle = getByText(spanWithAriaRoleText, 'Dunia Pagi Ini');

    expect(outerH1).toContainElement(spanWithAriaRoleText);
    expect(spanWithAriaRoleText).toContainElement(brandTitle);
  });

  it('should not emit an h1 when ariaHidden is true', () => {
    render(<Component ariaHidden />);

    expect(document.querySelector('h1')).toBeNull();
  });

  it('should be aria-hidden when ariaHidden is true', () => {
    const { container } = render(<Component ariaHidden />);

    expect(
      container.querySelector('strong[aria-hidden=true]'),
    ).toBeInTheDocument();
  });

  it('should have a tab index of -1 when id is "content"', () => {
    const { container } = render(<Component idAttr="content" />);

    expect(container.querySelector('h1')).toHaveAttribute('id', 'content');
    expect(container.querySelector('[tabIndex=-1]')).toBeInTheDocument();
  });

  it.each([
    ['radio', false, ['onDemandRadio'], ['onDemandTv', 'onDemandTvLite']],
    ['radio', true, ['onDemandRadio'], ['onDemandTv', 'onDemandTvLite']],
    ['tv', false, ['onDemandTv'], ['onDemandRadio', 'onDemandTvLite']],
    ['tv', true, ['onDemandTv', 'onDemandTvLite'], ['onDemandRadio']],
  ])(
    'applies %s heading styles with Lite=%s',
    (headingVariant, isLite, present, absent) => {
      const { container } = render(
        <Component headingVariant={headingVariant} isLite={isLite} />,
      );
      const heading = container.querySelector('h1');
      present.forEach(className => expect(heading).toHaveClass(className));
      absent.forEach(className => expect(heading).not.toHaveClass(className));
    },
  );

  it('should not have a tab index when id is not "content"', () => {
    const { container } = render(<Component idAttr="foo" />);

    expect(container.querySelector('[tabIndex]')).toBeNull();
  });

  it('should have an null id value when idAttr is not provided', () => {
    const { container } = render(<Component />);

    expect(container.querySelector('[id]')).toBeNull();
  });

  it('should have visually hidden comma so screenreaders pause when reading', () => {
    render(<Component />);

    const visuallyHiddenComma = document.querySelector(
      'span[class*="visuallyHiddenText"]',
    );

    expect(visuallyHiddenComma).toBeInTheDocument();
    expect(visuallyHiddenComma).toContainHTML(', ');
  });

  it('should show the episode title instead of timestamp when given', () => {
    const { getByText: getElementByText, queryByText } = render(
      <Component episodeTitle="Another one" />,
    );

    const timestamp = formatUnixTimestamp({
      timestamp: releaseDateTimeStamp,
      format: 'LL',
      timezone: 'Europe/London',
      locale: 'en-gb',
      isRelative: false,
    });
    const episodeTitle = getElementByText('Another one');
    const releaseDate = queryByText(timestamp);
    expect(episodeTitle).toBeInTheDocument();
    expect(releaseDate).toBeNull();
  });
});
