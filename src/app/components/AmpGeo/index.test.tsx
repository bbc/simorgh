import { renderToStaticMarkup } from 'react-dom/server';

import { eea, gbOrUnknown } from '#app/lib/utilities/cookieCountries';
import { render } from '../react-testing-library-with-providers';
import AmpGeo, { AMP_GEO_SCRIPT } from '.';

describe('AmpGeo', () => {
  it('renders the AMP country groups as inline JSON', () => {
    const { container } = render(<AmpGeo />, { isAmp: true });
    const geo = container.querySelector('amp-geo');
    const scripts = geo?.querySelectorAll('script[type="application/json"]');

    expect(geo).toHaveAttribute('layout', 'nodisplay');
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts?.[0].textContent || '')).toEqual({
      AmpBind: true,
      ISOCountryGroups: { eea, gbOrUnknown },
    });
  });

  it('exports the async AMP Geo extension script', () => {
    const document = new DOMParser().parseFromString(
      renderToStaticMarkup(AMP_GEO_SCRIPT),
      'text/html',
    );
    const script = document.querySelector('script');

    expect(script?.getAttribute('async')).toBe('');
    expect(script?.getAttribute('custom-element')).toBe('amp-geo');
    expect(script?.getAttribute('src')).toBe(
      'https://cdn.ampproject.org/v0/amp-geo-0.1.js',
    );
  });
});
