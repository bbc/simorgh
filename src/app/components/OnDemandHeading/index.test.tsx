import {
  render,
  screen,
  within,
} from '../react-testing-library-with-providers';
import OnDemandHeading from '.';

const releaseDateTimeStamp = 1587945600000;

describe('OnDemandHeading', () => {
  it('renders the audio heading with its focus target and screen reader text', () => {
    render(
      <OnDemandHeading
        brandTitle="Dunia Pagi Ini"
        releaseDateTimeStamp={releaseDateTimeStamp}
        headingVariant="radio"
        idAttr="content"
      />,
    );

    const heading = screen.getByRole('heading', { level: 1 });
    const text = within(heading).getByRole('text');
    expect(heading).toHaveAttribute('id', 'content');
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveClass('headline', 'onDemandRadio');
    expect(text).toHaveTextContent('Dunia Pagi Ini, 27 April 2020');
    expect(within(text).getByText(',')).toHaveClass('visuallyHiddenText');
  });

  it('renders the episode title instead of the date', () => {
    render(
      <OnDemandHeading
        brandTitle="Dunia Pagi Ini"
        releaseDateTimeStamp={releaseDateTimeStamp}
        episodeTitle="Another one"
        headingVariant="radio"
        idAttr="other"
      />,
    );

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveAttribute('id', 'other');
    expect(heading).not.toHaveAttribute('tabindex');
    expect(heading).toHaveTextContent('Another one');
    expect(heading).not.toHaveTextContent('27 April 2020');
  });

  it('formats the date in the service timezone', () => {
    render(
      <OnDemandHeading
        brandTitle="Dunia Pagi Ini"
        releaseDateTimeStamp={1587943800000}
        headingVariant="radio"
      />,
      { service: 'news' },
    );

    expect(screen.getByTestId('sub-heading')).toHaveTextContent(
      '27 April 2020',
    );
  });

  it.each([false, true])(
    'renders the hidden TV title with Lite set to %s',
    isLite => {
      const { container } = render(
        <OnDemandHeading
          brandTitle="TV programme"
          releaseDateTimeStamp={releaseDateTimeStamp}
          headingVariant="tv"
          ariaHidden
          isLite={isLite}
        />,
        { service: 'pashto', pageType: 'tv', isLite },
      );

      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      const title = container.querySelector('strong[aria-hidden="true"]');
      expect(title).toBeInTheDocument();
      expect(title).toHaveClass('headline', 'onDemandTv');
      expect(title?.classList.contains('onDemandTvLite')).toBe(isLite);
      expect(title).not.toHaveAttribute('id');
      expect(title).toHaveTextContent('TV programme, ۲۷ اپریل ۲۰۲۰');
    },
  );
});
