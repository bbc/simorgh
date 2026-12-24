import { render, screen } from '../react-testing-library-with-providers';
import ArticleTimestamp from '.';
import {
  timestampGenerator,
  sameDayTimestampsGenerator,
  isBritishSummerTime,
} from './testHelpers';

const regexDate = /[0-9]{1,2} \w+ [0-9]{4}/;
const regexDatetime = /[0-9]{1,2} \w+ [0-9]{4}[,] [0-9]{2}[:][0-9]{2} \w+/;

const regexUpdatedDatetime =
  /Updated [0-9]{1,2} \w+ [0-9]{4}[,] [0-9]{2}[:][0-9]{2} \w+/;
const regexUpdatedDate = /^Updated [0-9]{1,2} \w+ [0-9]{4}$/;

const SAT_7_JULY_2018 = 1530947227000; // Sat Jul 07 2018 07:07:07 UTC
const FRI_15_MARCH_2019 = 1552666749637; // Fri Mar 15 2019 16:19:09 UTC

describe('ArticleTimestamp', () => {
  const originalDateNow = Date.now;
  const inBritishSummerTime = isBritishSummerTime(Date.now());

  afterEach(() => {
    Date.now = originalDateNow;
  });

  it("should render a 'created' Timestamp correctly", () => {
    render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={SAT_7_JULY_2018}
      />,
    );

    expect(screen.getByText(regexDate)).toBeInTheDocument();
  });

  it("should render both a 'created' and an 'updated' Timestamp correctly", () => {
    render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={FRI_15_MARCH_2019}
      />,
    );

    expect(screen.getAllByText(regexDate)).toHaveLength(2);
  });

  it('should announce the translated published label before the first timestamp', () => {
    const { container } = render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={FRI_15_MARCH_2019}
      />,
      { service: 'mundo' },
    );

    expect(container.textContent).toMatch(
      /^Fecha de publicación 7 julio 2018Actualizado 15 marzo 2019$/,
    );
  });

  it('should render the updated timestamp with a prefix', () => {
    render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={FRI_15_MARCH_2019}
      />,
      { service: 'mundo' },
    );

    expect(screen.getByText('Actualizado 15 marzo 2019')).toBeInTheDocument();
  });

  it('should render the updated timestamp with a suffix', () => {
    render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={FRI_15_MARCH_2019}
      />,
      { service: 'nepali' },
    );

    expect(screen.getByText(/अद्यावधिक$/)).toBeInTheDocument();
  });

  it('should render with no suffix or prefix when not updated', () => {
    render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={SAT_7_JULY_2018}
      />,
      { service: 'mundo' },
    );

    expect(screen.getByText('7 julio 2018')).toBeInTheDocument();
    expect(screen.queryByText(/Actualizado/)).not.toBeInTheDocument();
  });

  it('should render alternative calendar dates and the prefix for persian', () => {
    render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={FRI_15_MARCH_2019}
      />,
      { service: 'persian' },
    );

    expect(screen.getByText('۱۶ تیر ۱۳۹۷ - ۷ ژوئیه ۲۰۱۸')).toBeInTheDocument();
    expect(
      screen.getByText('به روز شده در ۲۴ اسفند ۱۳۹۷ - ۱۵ مارس ۲۰۱۹'),
    ).toBeInTheDocument();
  });

  it.each`
    service       | expectedText
    ${'japanese'} | ${'2018年7月7日'}
    ${'korean'}   | ${'2018년 7월 7일'}
  `(
    'should render the long locale date format for $service',
    ({ service, expectedText }) => {
      render(
        <ArticleTimestamp
          firstPublished={SAT_7_JULY_2018}
          lastPublished={SAT_7_JULY_2018}
        />,
        { service },
      );

      expect(screen.getByText(expectedText)).toBeInTheDocument();
    },
  );

  describe('daylight savings time', () => {
    it.each`
      descriptor | date            | longName
      ${'BST'}   | ${'2017-05-31'} | ${'British Summer Time'}
      ${'GMT'}   | ${'2017-01-01'} | ${'Greenwich Mean Time'}
    `(
      'should produce $descriptor as a descriptor when in $longName',
      ({ descriptor, date }) => {
        const [moreThanTenHoursAgo, mockCurrentTimestamp] =
          sameDayTimestampsGenerator({
            date,
            intervals: [{ hours: 10, seconds: 25 }],
          });
        Date.now = jest.fn(() => mockCurrentTimestamp);
        render(
          <ArticleTimestamp
            firstPublished={moreThanTenHoursAgo}
            lastPublished={moreThanTenHoursAgo}
          />,
        );

        expect(screen.getByText(regexDatetime)).toHaveTextContent(descriptor);
      },
    );
  });

  it('should not add the pop out class when popOut is false', () => {
    const { container } = render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={SAT_7_JULY_2018}
        popOut={false}
        className="custom"
      />,
    );

    expect(container.firstChild).toHaveClass('articleTimestamp', 'custom');
    expect(container.firstChild).not.toHaveClass('popOut');
  });

  it('should add the pop out class by default', () => {
    const { container } = render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={SAT_7_JULY_2018}
      />,
    );

    expect(container.firstChild).toHaveClass('popOut');
  });

  it('should render nothing with no data', () => {
    const { container } = render(<ArticleTimestamp />);

    expect(container).toBeEmptyDOMElement();
  });

  it('should render nothing with invalid data', () => {
    const { container } = render(
      <ArticleTimestamp
        firstPublished={8640000000000001}
        lastPublished={8640000000000001}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it.each`
    scenario                       | firstPublished     | lastPublished
    ${'firstPublished is NaN'}     | ${NaN}             | ${SAT_7_JULY_2018}
    ${'lastPublished is NaN'}      | ${SAT_7_JULY_2018} | ${NaN}
    ${'firstPublished is missing'} | ${undefined}       | ${SAT_7_JULY_2018}
    ${'lastPublished is missing'}  | ${SAT_7_JULY_2018} | ${undefined}
  `(
    'should render nothing when $scenario',
    ({ firstPublished, lastPublished }) => {
      const { container } = render(
        <ArticleTimestamp
          firstPublished={firstPublished}
          lastPublished={lastPublished}
        />,
      );

      expect(container).toBeEmptyDOMElement();
    },
  );

  it('should fall back to an English published label when the service has no translation', () => {
    const { container } = render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={SAT_7_JULY_2018}
      />,
      { service: 'news' },
    );

    expect(container.textContent).toBe('Published 7 July 2018');
  });

  it.each`
    service     | dir
    ${'arabic'} | ${'rtl'}
    ${'news'}   | ${'ltr'}
  `('should set dir="$dir" on the wrapper for $service', ({ service, dir }) => {
    const { container } = render(
      <ArticleTimestamp
        firstPublished={SAT_7_JULY_2018}
        lastPublished={SAT_7_JULY_2018}
      />,
      { service },
    );

    expect(container.firstChild).toHaveAttribute('dir', dir);
  });

  it.each`
    hasReadTime | expectedTimestampClasses
    ${false}    | ${['timestamp', 'padding']}
    ${true}     | ${['timestamp']}
  `(
    'should render timestamps with $expectedTimestampClasses classes when hasReadTime is $hasReadTime',
    ({ hasReadTime, expectedTimestampClasses }) => {
      const { container } = render(
        <ArticleTimestamp
          firstPublished={SAT_7_JULY_2018}
          lastPublished={FRI_15_MARCH_2019}
          hasReadTime={hasReadTime}
        />,
      );

      const timestampClassLists = Array.from(
        container.querySelectorAll('time'),
        time => Array.from(time.classList),
      );

      expect(timestampClassLists).toEqual([
        expectedTimestampClasses,
        expectedTimestampClasses,
      ]);
    },
  );

  it('should render one timestamp with relative time when firstPublished < 10 hours ago and lastPublished === firstPublished', () => {
    const [threeHoursAgo, mockCurrentTimestamp] = sameDayTimestampsGenerator({
      intervals: [{ hours: 3 }],
    });
    Date.now = jest.fn(() => mockCurrentTimestamp);
    render(
      <ArticleTimestamp
        firstPublished={threeHoursAgo}
        lastPublished={threeHoursAgo}
      />,
    );

    expect(screen.getByText(/hours ago/)).toHaveTextContent(/^3 hours ago$/);
  });

  it('should render one timestamp with date & time when firstPublished today and > 10 hours ago and lastPublished === firstPublished', () => {
    const [elevenHoursAgo, mockCurrentTimestamp] = sameDayTimestampsGenerator({
      intervals: [{ hours: 11 }],
    });
    Date.now = jest.fn(() => mockCurrentTimestamp);
    render(
      <ArticleTimestamp
        firstPublished={elevenHoursAgo}
        lastPublished={elevenHoursAgo}
      />,
    );

    expect(screen.getByText(regexDatetime)).toBeInTheDocument();
  });

  it('should render one timestamp with date when firstPublished before today and lastPublished === firstPublished', () => {
    const twentyFourHoursAgo = timestampGenerator({ hours: 24, seconds: 1 });
    render(
      <ArticleTimestamp
        firstPublished={twentyFourHoursAgo}
        lastPublished={twentyFourHoursAgo}
      />,
    );

    expect(screen.getByText(regexDate)).toBeInTheDocument();
  });

  it('should render one timestamp with date when firstPublished before today and lastPublished was published less than 1 minute after firstPublished', () => {
    render(
      <ArticleTimestamp
        firstPublished={1530947280000} // Sat Jul 07 2018 07:08:00 UTC
        lastPublished={1530947286000} // Sat Jul 07 2018 07:08:06 UTC
        minutesTolerance={1}
      />,
    );

    expect(screen.getAllByText(regexDate)).toHaveLength(1);
  });

  it('should render two timestamps with date when firstPublished before today and lastPublished was published more than 1 minute after firstPublished', () => {
    render(
      <ArticleTimestamp
        firstPublished={1530947280000} // Sat Jul 07 2018 07:08:00 UTC
        lastPublished={1531047280000} // Sun Jul 08 2018 10:54:40 UTC
        minutesTolerance={1}
      />,
    );

    expect(screen.getAllByText(regexDate)).toHaveLength(2);
  });

  it('should render two timestamps - published: date & time, updated: relative when both are today and < 10 hours ago', () => {
    const [fiveHoursAgo, threeHoursAgo, mockCurrentTimestamp] =
      sameDayTimestampsGenerator({
        intervals: [{ hours: 5 }, { hours: 3 }],
      });
    Date.now = jest.fn(() => mockCurrentTimestamp);
    render(
      <ArticleTimestamp
        firstPublished={fiveHoursAgo}
        lastPublished={threeHoursAgo}
      />,
    );

    expect(screen.getByText(regexDatetime)).toBeInTheDocument();
    expect(screen.getByText(/3 hours ago/)).toBeInTheDocument();
  });

  it('should render two timestamps - published: date & time, updated: date & time when both are today and > 10 hours ago', () => {
    const [twelveHoursAgo, elevenHoursAgo, mockCurrentTimestamp] =
      sameDayTimestampsGenerator({
        intervals: [{ hours: 12 }, { hours: 11 }],
      });
    Date.now = jest.fn(() => mockCurrentTimestamp);
    render(
      <ArticleTimestamp
        firstPublished={twelveHoursAgo}
        lastPublished={elevenHoursAgo}
      />,
    );

    const [, updatedTimestamp] = screen.getAllByText(regexDatetime);

    expect(updatedTimestamp).toHaveTextContent(regexUpdatedDatetime);
  });

  it('should render two timestamps - published: date, updated: date when firstPublished before today and lastPublished before today, but not same day as firstPublished', () => {
    const threeDaysAgo = timestampGenerator({ days: 3 });
    const twoDaysAgo = timestampGenerator({ days: 2 });
    render(
      <ArticleTimestamp
        firstPublished={threeDaysAgo}
        lastPublished={twoDaysAgo}
      />,
    );

    const [, updatedTimestamp] = screen.getAllByText(regexDate);

    expect(updatedTimestamp).toHaveTextContent(regexUpdatedDate);
  });

  it('should render two timestamps - published: date, updated: date when firstPublished before today and lastPublished today and > 10 hrs ago', () => {
    const timestamp = inBritishSummerTime ? 1496235600000 : 1483275600000;
    Date.now = jest.fn(() => timestamp);
    const threeDaysAgo = timestampGenerator({ days: 3 });
    const elevenHoursAgo = timestampGenerator({ hours: 11 });
    render(
      <ArticleTimestamp
        firstPublished={threeDaysAgo}
        lastPublished={elevenHoursAgo}
      />,
    );

    const [, updatedTimestamp] = screen.getAllByText(regexDate);

    expect(updatedTimestamp).toHaveTextContent(regexUpdatedDate);
  });

  it('should render one timestamp when firstPublished and lastPublished is the same day, and current time is outside of the lastPublished relative window', () => {
    render(
      <ArticleTimestamp
        firstPublished={1400140005000} // Thu May 15 2014 07:46:45 UTC
        lastPublished={1400153537000} // Thu May 15 2014 11:32:17 UTC
      />,
    );

    expect(screen.getAllByText(regexDate)).toHaveLength(1);
  });

  it('should render two timestamps when firstPublished and lastPublished is the same day, not today, and current time is within the lastPublished relative window', () => {
    Date.now = jest.fn(() => new Date('2020-02-28T08:20:00Z').getTime());
    const twentyFourHoursAgo = timestampGenerator({ days: 1 });
    const nineHoursAgo = timestampGenerator({ hours: 9 });
    render(
      <ArticleTimestamp
        firstPublished={twentyFourHoursAgo}
        lastPublished={nineHoursAgo}
      />,
    );

    expect(screen.getByText(regexDate)).toBeInTheDocument();
    expect(screen.getByText(/hours ago/)).toBeInTheDocument();
  });

  describe('With different timezones', () => {
    const FRI_9_AUGUST_2019_8PM = 1565380800000; // Fri Aug 09 2019 20:00:00 UTC

    it('should show the correct local date', () => {
      render(
        <ArticleTimestamp
          firstPublished={FRI_9_AUGUST_2019_8PM}
          lastPublished={FRI_9_AUGUST_2019_8PM}
        />,
      );

      expect(screen.getByText(/9 August 2019/)).toHaveAttribute(
        'datetime',
        '2019-08-09',
      );
    });

    it('should show the correct local date for Bengali', () => {
      render(
        <ArticleTimestamp
          firstPublished={FRI_9_AUGUST_2019_8PM}
          lastPublished={FRI_9_AUGUST_2019_8PM}
        />,
        { service: 'bengali' },
      );

      expect(screen.getByText(/১০ অগাস্ট ২০১৯/)).toHaveAttribute(
        'datetime',
        '2019-08-10',
      );
    });
  });
});
