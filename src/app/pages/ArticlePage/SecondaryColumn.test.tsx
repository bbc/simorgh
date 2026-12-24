import { Article } from '#app/models/types/optimo';
import { useOnwardJourneyRequest } from '#app/contexts/ArticleOnwardJourneysContext';
import {
  render,
  screen,
} from '../../components/react-testing-library-with-providers';
import SecondaryColumn from './SecondaryColumn';

jest.mock('#app/components/OnwardJourneyPlaceholder/lazy', () => ({
  __esModule: true,
  default: () => <div data-testid="secondary-column-placeholder" />,
}));

jest.mock('./AmpSecondaryColumn', () => ({
  __esModule: true,
  default: () => <div data-testid="amp-secondary-column" />,
}));

jest.mock('./LiteOnwardJourneys', () => ({
  __esModule: true,
  default: ({ kind, articleId }: { kind: string; articleId: string }) => (
    <div data-testid="lite-secondary-column">{`${kind}:${articleId}`}</div>
  ),
}));

jest.mock('#app/contexts/ArticleOnwardJourneysContext', () => ({
  __esModule: true,
  ...jest.requireActual('#app/contexts/ArticleOnwardJourneysContext'),
  useOnwardJourneyRequest: jest.fn(),
}));

const pageData = {
  secondaryColumn: {},
} as Article;

describe('SecondaryColumn', () => {
  beforeEach(() => {
    jest.mocked(useOnwardJourneyRequest).mockReturnValue({
      article: null,
      isEnabled: true,
      requestOnwardJourney: jest.fn(),
    });
  });

  it('keeps Top Stories lazy in the secondary column outside the experiment', () => {
    render(<SecondaryColumn pageData={pageData} />);

    expect(
      screen.getByTestId('secondary-column-placeholder'),
    ).toBeInTheDocument();
  });

  it('keeps a desktop secondary-column trigger for the Top Stories treatment', () => {
    render(<SecondaryColumn pageData={pageData} />, {
      serverSideExperiments: [
        {
          experimentName: 'newswb_ws_topbarojs_read_more',
          variation: 'read-more-a-and-top-stories',
          enabled: true,
        },
      ],
    });

    expect(
      screen.getByTestId('secondary-column-placeholder').parentElement,
    ).toHaveClass('desktopOnly');
  });

  it('keeps the trigger when another journey creates an empty secondary column', () => {
    render(
      <SecondaryColumn
        pageData={{
          ...pageData,
          secondaryColumn: { topStories: [], features: [] },
        }}
      />,
    );

    expect(
      screen.getByTestId('secondary-column-placeholder'),
    ).toBeInTheDocument();
  });

  it('renders the AMP journeys for eligible articles when enabled', () => {
    jest.mocked(useOnwardJourneyRequest).mockReturnValue({
      article: null,
      isEnabled: false,
      requestOnwardJourney: jest.fn(),
    });

    render(
      <SecondaryColumn
        pageData={{
          ...pageData,
          metadata: { ...pageData.metadata, type: 'article' },
        }}
      />,
      {
        isAmp: true,
        pathname: '/news/articles/c0g992jmmkko.amp',
        toggles: { clientSideOjs: { enabled: true } },
      },
    );

    expect(screen.getByTestId('amp-secondary-column')).toBeInTheDocument();
    expect(
      screen.queryByTestId('secondary-column-placeholder'),
    ).not.toBeInTheDocument();
  });

  it('does not render the AMP journeys when the toggle is disabled', () => {
    render(
      <SecondaryColumn
        pageData={{
          ...pageData,
          metadata: { ...pageData.metadata, type: 'article' },
        }}
      />,
      {
        isAmp: true,
        pathname: '/news/articles/c0g992jmmkko.amp',
        toggles: { clientSideOjs: { enabled: false } },
      },
    );

    expect(
      screen.queryByTestId('amp-secondary-column'),
    ).not.toBeInTheDocument();
  });

  it('renders Lite journeys for an eligible article when enabled', () => {
    jest.mocked(useOnwardJourneyRequest).mockReturnValue(null);
    render(
      <SecondaryColumn
        pageData={{
          ...pageData,
          metadata: { ...pageData.metadata, type: 'article' },
        }}
      />,
      {
        isLite: true,
        pathname: '/news/articles/c0g992jmmkko.lite',
        toggles: { clientSideOjs: { enabled: true } },
      },
    );

    expect(screen.getByTestId('lite-secondary-column')).toHaveTextContent(
      'topStoriesAndFeatures:c0g992jmmkko',
    );
  });

  it('does not render Lite journeys when the toggle is disabled', () => {
    jest.mocked(useOnwardJourneyRequest).mockReturnValue(null);
    render(
      <SecondaryColumn
        pageData={{
          ...pageData,
          metadata: { ...pageData.metadata, type: 'article' },
        }}
      />,
      {
        isLite: true,
        pathname: '/news/articles/c0g992jmmkko.lite',
        toggles: { clientSideOjs: { enabled: false } },
      },
    );
    expect(
      screen.queryByTestId('lite-secondary-column'),
    ).not.toBeInTheDocument();
  });
});
