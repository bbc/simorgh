import { UAS_API_ERROR } from '../logger.const';
import getRecentActivity, { UasActivityItem } from './getRecentActivity';
import uasApiRequest from './index';

const mockLoggerError = jest.fn();
jest.mock('./index');
jest.mock('#lib/logger.node', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    error: (...args: unknown[]) => mockLoggerError(...args),
  })),
}));

const mockUasApiRequest = uasApiRequest as jest.MockedFunction<
  typeof uasApiRequest
>;

const mockActivityResponse = {
  total: 5,
  pagination: {
    startIndex: 0,
    itemsPerPage: 10,
  },
  items: [
    {
      activityType: 'favourites',
      resourceId: 'article1',
      resourceType: 'article',
      resourceDomain: 'world-service-news',
      created: '2026-02-15T18:30:05Z',
      action: 'favourited',
      metaData: {
        service: 'hindi',
        articleId: 'urn:bbc:ares::article:article1',
        title: 'Article Title 1',
        locatorUrl: '/hindi/articles/article1',
      },
      '@id': 'urn:bbc:world-service-news:article:article1',
    } as UasActivityItem,
    {
      activityType: 'favourites',
      resourceId: 'article2',
      resourceType: 'article',
      resourceDomain: 'world-service-news',
      created: '2026-02-12T11:12:52Z',
      action: 'favourited',
      metaData: {
        service: 'Hindi',
        articleId: 'urn:bbc:ares::article:article2',
        title: 'Article Title 2',
        locatorUrl: '/Hindi/articles/article2',
      },
      '@id': 'urn:bbc:world-service-news:article:article2',
    } as UasActivityItem,
  ],
};

describe('getRecentActivity', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch recent activities and transform them into savedArticles', async () => {
    mockUasApiRequest.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce(mockActivityResponse),
    } as unknown as Response);

    const result = await getRecentActivity({
      itemsPerPage: 10,
      startIndex: 0,
      isRefreshAvailable: true,
    });

    expect(result.savedArticles).toHaveLength(2);
    expect(result.savedArticles[0]).toEqual({
      id: 'article1',
      title: 'Article Title 1',
      link: '/hindi/articles/article1',
      promoImage: undefined,
      imageUrl: '',
      imageAlt: '',
      type: 'article',
      description: 'hindi',
    });
    expect(result.total).toBe(5);
    expect(result.startIndex).toBe(0);
  });

  it('should handle pagination with correct startIndex', async () => {
    mockUasApiRequest.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce(mockActivityResponse),
    } as unknown as Response);

    await getRecentActivity({
      itemsPerPage: 10,
      startIndex: 10,
      isRefreshAvailable: true,
    });

    expect(mockUasApiRequest).toHaveBeenCalledWith('GET', 'favourites', {
      queryParams: {
        startIndex: 10,
        items: 10,
        resourceDomain: 'world-service-news',
        resourceType: 'article',
        action: 'favourited',
      },
      signal: undefined,
      isRefreshAvailable: true,
    });
  });

  it('should use default itemsPerPage if not provided', async () => {
    mockUasApiRequest.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce(mockActivityResponse),
    } as unknown as Response);

    await getRecentActivity({ isRefreshAvailable: true });

    expect(mockUasApiRequest).toHaveBeenCalledWith('GET', 'favourites', {
      queryParams: {
        startIndex: 0,
        items: 10,
        resourceDomain: 'world-service-news',
        resourceType: 'article',
        action: 'favourited',
      },
      signal: undefined,
      isRefreshAvailable: true,
    });
  });

  it('should handle empty response', async () => {
    mockUasApiRequest.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce({
        total: 0,
        pagination: { startIndex: 0, itemsPerPage: 10 },
        items: [],
      }),
    } as unknown as Response);

    const result = await getRecentActivity({ isRefreshAvailable: true });

    expect(result.savedArticles).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it('should exclude items with no metaData field', async () => {
    const responseWithMissingMetaData = {
      total: 1,
      pagination: { startIndex: 0, itemsPerPage: 10 },
      items: [
        {
          activityType: 'favourites',
          resourceId: 'article1',
          resourceType: 'article',
          resourceDomain: 'world-service-news',
          created: '2026-07-01T11:43:21Z',
          action: 'favourited',
          '@id': 'urn:bbc:world-service-news:article:article1',
        } as UasActivityItem,
      ],
    };

    mockUasApiRequest.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce(responseWithMissingMetaData),
    } as unknown as Response);

    const result = await getRecentActivity({ isRefreshAvailable: true });

    expect(result.savedArticles).toHaveLength(0);
  });

  it('should exclude items with null metaData and keep items with valid metaData', async () => {
    const mixedResponse = {
      total: 2,
      pagination: { startIndex: 0, itemsPerPage: 10 },
      items: [
        {
          activityType: 'favourites',
          resourceId: 'article-no-metadata',
          resourceType: 'article',
          resourceDomain: 'world-service-news',
          created: '2026-07-01T11:43:21Z',
          action: 'favourited',
          '@id': 'urn:bbc:world-service-news:article:article-no-metadata',
        } as UasActivityItem,
        {
          activityType: 'favourites',
          resourceId: 'article-with-metadata',
          resourceType: 'article',
          resourceDomain: 'world-service-news',
          created: '2026-06-30T12:18:08Z',
          action: 'favourited',
          metaData: {
            service: 'hindi',
            articleId: 'article-with-metadata',
            title: 'Valid Article',
            locatorUrl: '/hindi/articles/article-with-metadata',
          },
          '@id': 'urn:bbc:world-service-news:article:article-with-metadata',
        } as UasActivityItem,
      ],
    };

    mockUasApiRequest.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce(mixedResponse),
    } as unknown as Response);

    const result = await getRecentActivity({ isRefreshAvailable: true });

    expect(result.savedArticles).toHaveLength(1);
    expect(result.savedArticles[0].id).toBe('article-with-metadata');
  });

  it('should pass signal for abort control', async () => {
    mockUasApiRequest.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce(mockActivityResponse),
    } as unknown as Response);

    const abortController = new AbortController();

    await getRecentActivity({
      signal: abortController.signal,
      isRefreshAvailable: true,
    });

    expect(mockUasApiRequest).toHaveBeenCalledWith('GET', 'favourites', {
      queryParams: {
        startIndex: 0,
        items: 10,
        resourceDomain: 'world-service-news',
        resourceType: 'article',
        action: 'favourited',
      },
      signal: abortController.signal,
      isRefreshAvailable: true,
    });
  });

  it('should throw error when API request fails', async () => {
    const error = new Error('API Error');
    mockUasApiRequest.mockRejectedValueOnce(error);

    await expect(
      getRecentActivity({ isRefreshAvailable: true }),
    ).rejects.toThrow('API Error');
    expect(mockLoggerError).toHaveBeenCalledWith(UAS_API_ERROR, {
      error: 'API Error',
    });
  });

  it('should rethrow request cancellation without logging an API error', async () => {
    const controller = new AbortController();
    controller.abort();
    mockUasApiRequest.mockRejectedValueOnce(controller.signal.reason);

    await expect(
      getRecentActivity({
        signal: controller.signal,
        isRefreshAvailable: false,
      }),
    ).rejects.toBe(controller.signal.reason);

    expect(mockLoggerError).not.toHaveBeenCalled();
  });

  describe('service filtering', () => {
    const mixedServiceResponse = {
      total: 2,
      pagination: { startIndex: 0, itemsPerPage: 10 },
      items: [
        {
          activityType: 'favourites',
          resourceId: 'hindi-article',
          resourceType: 'article',
          resourceDomain: 'world-service-news',
          resourceTitle: 'hindi',
          created: '2026-02-15T18:30:05Z',
          action: 'favourited',
          metaData: {
            service: 'hindi',
            title: 'Hindi Article',
            locatorUrl: '/hindi/articles/hindi-article',
          },
          '@id': 'urn:bbc:world-service-news:article:hindi-article',
        } as UasActivityItem,
        {
          activityType: 'favourites',
          resourceId: 'arabic-article',
          resourceType: 'article',
          resourceDomain: 'world-service-news',
          resourceTitle: 'arabic',
          created: '2026-02-12T11:12:52Z',
          action: 'favourited',
          metaData: {
            service: 'arabic',
            title: 'Arabic Article',
            locatorUrl: '/arabic/articles/arabic-article',
          },
          '@id': 'urn:bbc:world-service-news:article:arabic-article',
        } as UasActivityItem,
      ],
    };

    it('retains items matching the current service and excludes items from other services', async () => {
      mockUasApiRequest.mockResolvedValueOnce({
        json: jest.fn().mockResolvedValueOnce(mixedServiceResponse),
      } as unknown as Response);

      const result = await getRecentActivity({
        service: 'hindi',
        isRefreshAvailable: true,
      });

      expect(result.savedArticles).toHaveLength(1);
      expect(result.savedArticles[0].id).toBe('hindi-article');
    });

    it('does not filter by service when no service is provided', async () => {
      mockUasApiRequest.mockResolvedValueOnce({
        json: jest.fn().mockResolvedValueOnce(mixedServiceResponse),
      } as unknown as Response);

      const result = await getRecentActivity({ isRefreshAvailable: true });

      expect(result.savedArticles).toHaveLength(2);
    });

    it('returns an empty list when no activities match the current service', async () => {
      mockUasApiRequest.mockResolvedValueOnce({
        json: jest.fn().mockResolvedValueOnce(mixedServiceResponse),
      } as unknown as Response);

      const result = await getRecentActivity({
        service: 'mundo',
        isRefreshAvailable: true,
      });

      expect(result.savedArticles).toHaveLength(0);
    });

    it('still excludes items with no metaData once service filtering is applied', async () => {
      const responseWithMissingMetaData = {
        total: 1,
        pagination: { startIndex: 0, itemsPerPage: 10 },
        items: [
          {
            activityType: 'favourites',
            resourceId: 'no-metadata-article',
            resourceType: 'article',
            resourceDomain: 'world-service-news',
            resourceTitle: 'hindi',
            created: '2026-07-01T11:43:21Z',
            action: 'favourited',
            '@id': 'urn:bbc:world-service-news:article:no-metadata-article',
          } as UasActivityItem,
        ],
      };

      mockUasApiRequest.mockResolvedValueOnce({
        json: jest.fn().mockResolvedValueOnce(responseWithMissingMetaData),
      } as unknown as Response);

      const result = await getRecentActivity({
        service: 'hindi',
        isRefreshAvailable: true,
      });

      expect(result.savedArticles).toHaveLength(0);
    });

    it('retains items matched via metaData.service when resourceTitle is missing', async () => {
      const responseWithoutResourceTitle = {
        total: 1,
        pagination: { startIndex: 0, itemsPerPage: 10 },
        items: [
          {
            activityType: 'favourites',
            resourceId: 'legacy-hindi-article',
            resourceType: 'article',
            resourceDomain: 'world-service-news',
            created: '2026-01-10T09:00:00Z',
            action: 'favourited',
            metaData: {
              service: 'hindi',
              title: 'Legacy Hindi Article',
              locatorUrl: '/hindi/articles/legacy-hindi-article',
            },
            '@id': 'urn:bbc:world-service-news:article:legacy-hindi-article',
          } as UasActivityItem,
        ],
      };

      mockUasApiRequest.mockResolvedValueOnce({
        json: jest.fn().mockResolvedValueOnce(responseWithoutResourceTitle),
      } as unknown as Response);

      const result = await getRecentActivity({
        service: 'hindi',
        isRefreshAvailable: true,
      });

      expect(result.savedArticles).toHaveLength(1);
      expect(result.savedArticles[0].id).toBe('legacy-hindi-article');
    });

    it('excludes items matched via metaData.service when it belongs to a different service', async () => {
      const responseWithoutResourceTitle = {
        total: 1,
        pagination: { startIndex: 0, itemsPerPage: 10 },
        items: [
          {
            activityType: 'favourites',
            resourceId: 'legacy-arabic-article',
            resourceType: 'article',
            resourceDomain: 'world-service-news',
            created: '2026-01-10T09:00:00Z',
            action: 'favourited',
            metaData: {
              service: 'arabic',
              title: 'Legacy Arabic Article',
              locatorUrl: '/arabic/articles/legacy-arabic-article',
            },
            '@id': 'urn:bbc:world-service-news:article:legacy-arabic-article',
          } as UasActivityItem,
        ],
      };

      mockUasApiRequest.mockResolvedValueOnce({
        json: jest.fn().mockResolvedValueOnce(responseWithoutResourceTitle),
      } as unknown as Response);

      const result = await getRecentActivity({
        service: 'hindi',
        isRefreshAvailable: true,
      });

      expect(result.savedArticles).toHaveLength(0);
    });
  });
});
