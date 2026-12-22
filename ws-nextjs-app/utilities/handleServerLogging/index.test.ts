import loggerMock from '#testHelpers/loggerMock';
import { IncomingMessage, ServerResponse } from 'http';
import { Socket } from 'net';
import { DocumentContext } from 'next/document';
import sendCustomMetric from '#utilities/customMetrics';
import { NON_200_RESPONSE } from '#utilities/customMetrics/metrics.const';
import {
  SERVER_SIDE_REQUEST_FAILED,
  SERVER_SIDE_RENDER_REQUEST_RECEIVED,
} from '#app/lib/logger.const';
import handleServerLogging from '.';

jest.mock('#utilities/customMetrics');

describe('handleServerLogging', () => {
  const req = new IncomingMessage(new Socket());
  req.headers = { authorization: 'secret', accept: 'text/html' };
  const res = new ServerResponse(req);
  const ctx = { req, res, asPath: '/news/articles/example' } as DocumentContext;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.replaceProperty(process, 'env', {
      ...process.env,
      SENSITIVE_HTTP_HEADERS: 'authorization',
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it('logs a successful request without sensitive headers', () => {
    res.statusCode = 200;
    handleServerLogging({ ctx, pageType: 'article' });
    expect(loggerMock.debug).toHaveBeenCalledWith(
      SERVER_SIDE_RENDER_REQUEST_RECEIVED,
      {
        url: '/news/articles/example',
        headers: { accept: 'text/html' },
        pageType: 'article',
      },
    );
    expect(sendCustomMetric).not.toHaveBeenCalled();
  });

  it('logs a server error and sends a non-200 metric', () => {
    res.statusCode = 500;
    handleServerLogging({ ctx, pageType: 'article' });
    expect(sendCustomMetric).toHaveBeenCalledWith({
      metricName: NON_200_RESPONSE,
      statusCode: 500,
      pageType: 'article',
      requestUrl: '/news/articles/example',
    });
    expect(loggerMock.error).toHaveBeenCalledWith(
      SERVER_SIDE_REQUEST_FAILED,
      expect.objectContaining({
        status: 500,
        headers: { accept: 'text/html' },
        pageType: 'article',
      }),
    );
  });

  it('does not log or count other status codes', () => {
    res.statusCode = 404;
    handleServerLogging({ ctx, pageType: 'article' });
    expect(loggerMock.debug).not.toHaveBeenCalled();
    expect(loggerMock.error).not.toHaveBeenCalled();
    expect(sendCustomMetric).not.toHaveBeenCalled();
  });
});
