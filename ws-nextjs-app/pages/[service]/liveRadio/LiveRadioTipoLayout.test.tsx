import {
  render,
  screen,
  act,
} from '#app/components/react-testing-library-with-providers';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import liveRadioTipoFixture from '#data/afrique/bbc_afrique_radio/liveradioTipo.json';
import LiveRadioTipoLayout from './LiveRadioTipoLayout';
import { LiveRadioTipoPageData } from './types';

describe('LiveRadioTipoLayout', () => {
  beforeEach(() => {
    // @ts-expect-error Mocking require to avoid ReferenceError in tests
    window.require = jest.fn();

    mockMatchMedia();
  });

  it('should render the heading, description, media player and radio schedule', async () => {
    await act(async () => {
      render(
        <LiveRadioTipoLayout
          pageData={liveRadioTipoFixture.data as LiveRadioTipoPageData}
        />,
        {
          service: 'afrique',
          pageType: 'liveRadio',
          toggles: { liveRadioSchedule: { enabled: true } },
        },
      );
    });

    expect(
      screen.getByRole('heading', { level: 1, name: 'BBC Afrique Radio' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Infos, musique et sports')).toBeInTheDocument();
    expect(
      document.querySelector('[data-e2e="media-loader__container"]'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('radio-schedule')).toBeInTheDocument();
  });
});
