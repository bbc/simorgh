/* eslint-disable react/no-danger */
import { renderToStaticMarkup } from 'react-dom/server';
import generateCSPHash from '#app/components/MostRead/utilities/generateCSPHash';
import AmpRenderer from './AmpRenderer';

const hash = (script: string) =>
  generateCSPHash({
    script,
    sha: 'sha384',
    encoding: 'utf8',
    base: 'base64',
  });

describe('AmpRenderer', () => {
  it('combines inline script hashes with existing hashes in one meta tag', () => {
    const first = 'exportFunction("first", first);';
    const second = 'exportFunction("second", second);';
    const html = renderToStaticMarkup(
      <AmpRenderer
        helmetMetaTags={[
          <meta key="description" name="description" content="Article" />,
          <meta key="hash" name="amp-script-src" content="sha384-existing" />,
        ]}
        helmetScriptTags={[
          <script
            key="first"
            type="text/plain"
            {...{ target: 'amp-script' }}
            dangerouslySetInnerHTML={{ __html: first }}
          />,
          <script
            key="second"
            type="text/plain"
            {...{ target: 'amp-script' }}
            dangerouslySetInnerHTML={{ __html: second }}
          />,
          <script
            key="duplicate"
            type="text/plain"
            {...{ target: 'amp-script' }}
            dangerouslySetInnerHTML={{ __html: first }}
          />,
        ]}
        helmetLinkTags={<link rel="canonical" href="https://www.bbc.com/" />}
        htmlAttrs={{}}
        styles=""
        title={<title>Article</title>}
      />,
    );
    const document = new DOMParser().parseFromString(html, 'text/html');
    const meta = document.querySelectorAll('meta[name="amp-script-src"]');

    expect(meta).toHaveLength(1);
    expect(meta[0].getAttribute('content')?.split(' ')).toEqual([
      'sha384-existing',
      hash(first),
      hash(second),
    ]);
    expect(document.querySelector('meta[name="description"]')).not.toBeNull();
  });
});
