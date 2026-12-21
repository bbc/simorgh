import { render } from '#app/components/react-testing-library-with-providers';
import NielsenAnalytics from '.';

const toggles = (enabled: boolean) => ({
  nielsenAnalytics: { enabled },
});

describe('NielsenAnalytics', () => {
  it('does not render when the toggle is disabled', () => {
    const { container } = render(<NielsenAnalytics />, {
      service: 'news',
      isAmp: true,
      toggles: toggles(false),
    });

    expect(container).toBeEmptyDOMElement();
  });

  it('does not render on canonical pages', () => {
    const { container } = render(<NielsenAnalytics />, {
      service: 'news',
      toggles: toggles(true),
    });

    expect(container).toBeEmptyDOMElement();
  });

  it('does not render for other services', () => {
    const { container } = render(<NielsenAnalytics />, {
      service: 'persian',
      isAmp: true,
      toggles: toggles(true),
    });

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    [
      'news',
      '/news/articles/c6v11qzyv8po.amp',
      '474C2B0B-0C04-4182-BCFB-FC9469A48C9B',
      'BBC News',
    ],
    [
      'sport',
      '/sport/business-58007120.amp',
      'DC4AFDB2-B352-4D51-81EF-38BE41114F22',
      'BBC Sport Business',
    ],
  ] as const)(
    'renders the AMP configuration for %s',
    (service, pathname, apid, section) => {
      const { container } = render(<NielsenAnalytics />, {
        service,
        pathname,
        isAmp: true,
        toggles: toggles(true),
      });

      const analytics = container.querySelector(
        'amp-analytics[type="nielsen"]',
      );
      const script = analytics?.querySelector(
        'script[type="application/json"]',
      );
      expect(script).toBeInTheDocument();
      expect(JSON.parse(script?.textContent || '')).toEqual({
        vars: {
          apid,
          section,
          apv: '1.0',
          type: 'static',
          segC: 'BBC - Google AMP',
        },
      });
    },
  );
});
