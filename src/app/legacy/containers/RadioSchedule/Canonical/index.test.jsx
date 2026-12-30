import arabicLiveRadio from '#data/arabic/bbc_arabic_radio/liveradio.json';
import { RequestContextProvider } from '#contexts/RequestContext';
import { HOME_PAGE } from '#app/routes/utils/pageTypes';
import { render } from '../../../../components/react-testing-library-with-providers';
import { ServiceContextProvider } from '../../../../contexts/ServiceContext';
import RadioSchedule from '.';

const RadioScheduleWithContext = ({ radioSchedule }) => (
  <RequestContextProvider
    isAmp={false}
    pageType={HOME_PAGE}
    service="arabic"
    pathname="/arabic"
  >
    <ServiceContextProvider service="arabic">
      <RadioSchedule radioSchedule={radioSchedule} />
    </ServiceContextProvider>
  </RequestContextProvider>
);

describe('RadioSchedule', () => {
  it('renders each programme in the schedule', () => {
    const { radioScheduleData } = arabicLiveRadio.data;

    const { container } = render(
      <RadioScheduleWithContext radioSchedule={radioScheduleData} />,
      { service: 'arabic' },
    );

    expect(container.querySelectorAll('li').length).toEqual(4);
  });

  it('does not render when there is no schedule', () => {
    const { container } = render(<RadioScheduleWithContext />, {
      service: 'arabic',
    });

    expect(container).toBeEmptyDOMElement();
  });
});
