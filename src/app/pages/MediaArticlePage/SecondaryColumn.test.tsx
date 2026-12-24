import { Article } from '#app/models/types/optimo';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import SecondaryColumn from './SecondaryColumn';

jest.mock('./AmpLatestMedia', () => ({
  __esModule: true,
  default: ({ articleId }: { articleId: string }) => (
    <div data-testid="amp-latest-media">{articleId}</div>
  ),
}));

jest.mock('#app/pages/ArticlePage/LiteOnwardJourneys', () => ({
  __esModule: true,
  default: ({ kind, articleId }: { kind: string; articleId: string }) => (
    <div data-testid="lite-latest-media">{`${kind}:${articleId}`}</div>
  ),
}));

const pageData = {
  metadata: { type: 'article' },
  secondaryColumn: {},
} as Article;

describe('media article secondary column', () => {
  it('renders client-side AMP latest media for an eligible article', () => {
    render(<SecondaryColumn pageData={pageData} />, {
      isAmp: true,
      pathname: '/pidgin/watch/cvpde7nqj92o.amp',
      toggles: { clientSideOjs: { enabled: true } },
    });

    expect(screen.getByTestId('amp-latest-media')).toHaveTextContent(
      'cvpde7nqj92o',
    );
  });

  it('does not render client-side AMP latest media with the toggle disabled', () => {
    render(<SecondaryColumn pageData={pageData} />, {
      isAmp: true,
      pathname: '/pidgin/watch/cvpde7nqj92o.amp',
      toggles: { clientSideOjs: { enabled: false } },
    });

    expect(screen.queryByTestId('amp-latest-media')).not.toBeInTheDocument();
  });

  it('renders client-side Lite latest media for an eligible article', () => {
    render(<SecondaryColumn pageData={pageData} />, {
      isLite: true,
      pathname: '/pidgin/watch/cvpde7nqj92o.lite',
      toggles: { clientSideOjs: { enabled: true } },
    });

    expect(screen.getByTestId('lite-latest-media')).toHaveTextContent(
      'latestMedia:cvpde7nqj92o',
    );
  });

  it('does not render client-side Lite latest media with the toggle disabled', () => {
    render(<SecondaryColumn pageData={pageData} />, {
      isLite: true,
      pathname: '/pidgin/watch/cvpde7nqj92o.lite',
      toggles: { clientSideOjs: { enabled: false } },
    });

    expect(screen.queryByTestId('lite-latest-media')).not.toBeInTheDocument();
  });
});
