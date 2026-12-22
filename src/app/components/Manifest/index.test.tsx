import { renderToString } from 'react-dom/server';
import { Helmet } from 'react-helmet';

import { service as arabic } from '#app/lib/config/services/arabic';
import { service as pidgin } from '#app/lib/config/services/pidgin';
import { ServiceContext } from '#contexts/ServiceContext';
import { render } from '../react-testing-library-with-providers';
import Manifest from '.';

describe('Manifest', () => {
  it.each([
    ['canonical', {}, pidgin.default],
    ['AMP', { isAmp: true }, arabic.default],
    ['Lite', { isLite: true }, pidgin.default],
  ])('renders the service manifest on %s', (_edition, options, service) => {
    const { unmount } = render(
      <ServiceContext.Provider value={service}>
        <Manifest />
      </ServiceContext.Provider>,
      options,
    );

    expect(Helmet.peek().linkTags).toEqual([
      { rel: 'manifest', href: service.manifestPath },
    ]);
    unmount();
  });

  it.each([undefined, ''])('renders no link for manifest path %s', path => {
    const { unmount } = render(
      <ServiceContext.Provider
        value={{ ...pidgin.default, manifestPath: path }}
      >
        <Manifest />
      </ServiceContext.Provider>,
    );

    expect(Helmet.peek().linkTags).toHaveLength(0);
    unmount();
  });

  it('contributes the manifest link to the server-rendered head', () => {
    Helmet.canUseDOM = false;
    try {
      renderToString(
        <ServiceContext.Provider value={pidgin.default}>
          <Manifest />
        </ServiceContext.Provider>,
      );

      expect(Helmet.renderStatic().link.toString()).toContain(
        'rel="manifest" href="/pidgin/manifest.json"',
      );
    } finally {
      Helmet.canUseDOM = true;
    }
  });
});
