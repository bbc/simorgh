import useWebVitals from '@bbc/web-vitals';
import { render } from '../react-testing-library-with-providers';
import PageLayoutWrapper from '.';

jest.mock('@bbc/web-vitals');

describe('PageLayoutWrapper Web Vitals', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    ['canonical', {}],
    ['AMP', { isAmp: true }],
    ['Lite', { isLite: true }],
  ])('renders Web Vitals on a successful %s page', (_edition, options) => {
    render(
      <PageLayoutWrapper
        pageData={{ metadata: { type: 'article' } }}
        status={200}
      />,
      options,
    );

    expect(useWebVitals).toHaveBeenCalledTimes(1);
  });

  it.each([
    [500, 'article'],
    [200, 'offline'],
  ] as const)(
    'does not render Web Vitals for status %s and page type %s',
    (status, type) => {
      render(
        <PageLayoutWrapper pageData={{ metadata: { type } }} status={status} />,
      );

      expect(useWebVitals).not.toHaveBeenCalled();
    },
  );
});
