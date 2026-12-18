import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import useNearViewport from '#app/hooks/useNearViewport';
import { Article, ArticleMetadata } from '#app/models/types/optimo';
import ArticleComments from '.';

const mockComments = jest.fn();

jest.mock('#app/hooks/useNearViewport');

jest.mock('#app/components/Comments', () => ({
  __esModule: true,
  default: (props: object) => {
    mockComments(props);
    return <div data-testid="comments" />;
  },
}));

const mockUseNearViewport = useNearViewport as jest.MockedFunction<
  typeof useNearViewport
>;

const OPTIMO_URN = 'urn:bbc:optimo:asset:ce4krqk1334o';
const CANONICAL_URL = 'https://www.bbc.com/mundo/articles/ce4krqk1334o';
const COMMENTS_ENABLED_TOGGLES = { comments: { enabled: true } };

type RenderOptions = NonNullable<Parameters<typeof render>[1]>;

const createPageData = (metadata: Partial<ArticleMetadata> = {}) =>
  ({
    metadata: {
      includeComments: true,
      locators: { optimoUrn: OPTIMO_URN, canonicalUrl: CANONICAL_URL },
      ...metadata,
    },
  }) as unknown as Article;

const renderArticleComments = ({
  pageData = createPageData(),
  isCollapsed,
  ...renderOptions
}: { pageData?: Article; isCollapsed?: boolean } & RenderOptions = {}) =>
  render(<ArticleComments pageData={pageData} isCollapsed={isCollapsed} />, {
    service: 'mundo',
    toggles: COMMENTS_ENABLED_TOGGLES,
    ...renderOptions,
  });

const getCommentsSection = () => document.getElementById('comments');

describe('ArticleComments', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseNearViewport.mockReturnValue(false);
  });

  it('renders the comments anchor without loading comments before it is near the viewport', () => {
    renderArticleComments();

    expect(getCommentsSection()).toBeInTheDocument();
    expect(screen.queryByTestId('comments')).not.toBeInTheDocument();
    expect(mockUseNearViewport).toHaveBeenCalledWith(
      expect.objectContaining({ elementId: 'comments' }),
    );
  });

  it('loads comments for the article once the anchor is near the viewport', async () => {
    mockUseNearViewport.mockReturnValue(true);

    renderArticleComments();

    expect(await screen.findByTestId('comments')).toBeInTheDocument();
    expect(mockComments).toHaveBeenCalledWith({
      forum: {
        assetId: 'ce4krqk1334o',
        optimoUrn: OPTIMO_URN,
        canonicalUrl: CANONICAL_URL,
      },
    });
  });

  it('hides the section on smaller screens while the article is collapsed', () => {
    renderArticleComments({ isCollapsed: true });

    expect(getCommentsSection()).toHaveClass('collapsed');
  });

  it('does not hide the section when the article is not collapsed', () => {
    renderArticleComments({ isCollapsed: false });

    expect(getCommentsSection()).not.toHaveClass('collapsed');
  });

  describe('when comments are not available', () => {
    beforeEach(() => {
      mockUseNearViewport.mockReturnValue(true);
    });

    it.each([
      [
        'the comments toggle is disabled',
        { toggles: { comments: { enabled: false } } },
      ],
      ['the comments toggle is not configured', { toggles: {} }],
      ['the page is AMP', { isAmp: true }],
      ['the page is Lite', { isLite: true }],
      ['the page is in an app', { isApp: true }],
    ])('renders nothing when %s', (_scenario, renderOptions) => {
      renderArticleComments(renderOptions);

      expect(getCommentsSection()).not.toBeInTheDocument();
      expect(mockComments).not.toHaveBeenCalled();
    });

    it('renders nothing when the article does not include comments', () => {
      renderArticleComments({
        pageData: createPageData({ includeComments: false }),
      });

      expect(getCommentsSection()).not.toBeInTheDocument();
      expect(mockComments).not.toHaveBeenCalled();
    });

    it('renders nothing when the article has no optimo URN', () => {
      renderArticleComments({
        pageData: createPageData({ locators: { canonicalUrl: CANONICAL_URL } }),
      });

      expect(getCommentsSection()).not.toBeInTheDocument();
      expect(mockComments).not.toHaveBeenCalled();
    });
  });
});
