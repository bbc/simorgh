/* eslint-disable react/no-danger */
import Document, {
  DocumentContext,
  Head,
  Html,
  Main,
  NextScript,
} from 'next/document';
import Script from 'next/script';

import { HTMLAttributes, ReactElement } from 'react';
import { Helmet, HelmetData } from 'react-helmet';
import { CacheProvider } from '@emotion/react';
import createEmotionServer from '@emotion/server/create-instance';
import createCache from '@emotion/cache';

import {
  EnvConfig,
  getProcessEnvAppVariables,
} from '#lib/utilities/getEnvConfig';

import NO_JS_CLASSNAME from '#app/lib/noJs.const';

import getPathExtension from '#app/utilities/getPathExtension';
import CanonicalToLiteRedirect from '#utilities/CanonicalToLiteRedirect';
import addOperaMiniClassScript from '#app/lib/utilities/addOperaMiniClassScript';
import handleServerLogging from '#utilities/handleServerLogging';
import getAmpLiteCss from '#utilities/getAmpLiteCss';
import optimiseCssPrefixes from '#utilities/optimiseCssPrefixes';
import treeshakeCssCustomProperties from '#utilities/treeshakeCssCustomProperties';
import treeshakeCssModuleRules from '#utilities/treeshakeCssModuleRules';
import trimFontFaceSourcesToWoff2 from '#utilities/trimFontFaceSourcesToWoff2';
import setSimorghEnvVars from '#app/lib/utilities/setSimorghEnvVars';
import removeNoJsClass from '#app/lib/utilities/removeNoJsClass';
import ComponentTracking from '../renderers/ComponentTracking';
import ReverbTemplate from '../renderers/ReverbTemplate';
import appPageTransforms from '../renderers/appPageTransforms';
import litePageTransforms from '../renderers/litePageTransforms';
import LiteRenderer from '../renderers/LiteRenderer';
import AmpRenderer from '../renderers/AmpRenderer';
import derivePageType from '../utilities/derivePageType';
import { getRequestNonce } from '../utilities/addCspHeader/requestNonce';
import addNonceToReactFizzScripts from '../utilities/addNonceToReactFizzScripts';

type DocProps = {
  clientSideEnvVariables: EnvConfig;
  css: string;
  helmet: HelmetData;
  htmlAttrs: HTMLAttributes<HTMLHtmlElement>;
  ids: string[];
  pageType: string;
  isAmp: boolean;
  isApp: boolean;
  isLite: boolean;
  nonce?: string;
  title: ReactElement;
};

const optimiseInlineCss = (css: string, renderedHtml: string): string =>
  trimFontFaceSourcesToWoff2(treeshakeCssCustomProperties(css, renderedHtml));

export default class AppDocument extends Document<DocProps> {
  static async getInitialProps(ctx: DocumentContext) {
    const renderStart = performance.now();
    const url = ctx.asPath || '';
    const pageType = derivePageType(url);

    const { isApp, isAmp, isLite } = getPathExtension(url);

    const cache = createCache({ key: 'css' });
    const { extractCritical } = createEmotionServer(cache);

    const originalRenderPage = ctx.renderPage;
    ctx.renderPage = () =>
      originalRenderPage({
        enhanceApp: App => props => (
          <CacheProvider value={cache}>
            <App {...props} />
          </CacheProvider>
        ),
      });

    const initialProps = await Document.getInitialProps(ctx);

    const nonce = getRequestNonce(ctx.req);
    initialProps.html = addNonceToReactFizzScripts(initialProps.html, nonce);

    if (isLite) {
      initialProps.html = litePageTransforms(initialProps.html);
    }

    if (isApp) {
      initialProps.html = appPageTransforms(initialProps.html);
    }

    const { css: criticalCss, ids } = extractCritical(initialProps.html);

    // CSS Modules are prefixed at build time by Next's built-in PostCSS config
    // (Autoprefixer + `browserslist` in package.json, the same targets as
    // optimiseCssPrefixes), so only Emotion CSS needs Autoprefixer here. Keep
    // Autoprefixer if a custom postcss.config is ever added.
    // Prefixing each Emotion rule separately lets optimiseCssPrefixes reuse its
    // cached results across requests.
    const css =
      isAmp || isLite
        ? ids
            .map(id => optimiseCssPrefixes(cache.inserted[id] as string))
            .join('')
        : criticalCss;

    // Read env variables from the server and expose them to the client
    const clientSideEnvVariables = getProcessEnvAppVariables();

    handleServerLogging({ ctx, pageType });

    // Deliberately slows rendering by a few percent to test the benchmark
    const slowUntil =
      performance.now() + (performance.now() - renderStart) * 0.1;
    while (performance.now() < slowUntil);

    return {
      ...initialProps,
      clientSideEnvVariables,
      css,
      helmet: Helmet.renderStatic(),
      ids,
      pageType,
      isAmp,
      isApp,
      isLite,
      nonce,
    };
  }

  render() {
    const {
      clientSideEnvVariables,
      css,
      helmet,
      ids,
      pageType,
      isAmp,
      isApp,
      isLite,
      nonce,
    } = this.props;

    const htmlAttrs = helmet.htmlAttributes.toComponent();
    const title = helmet.title.toComponent();
    const helmetMetaTags = helmet.meta.toComponent();
    const helmetLinkTags = helmet.link.toComponent();
    const helmetScriptTags = helmet.script.toComponent();

    type NextDataProps = { page: string; dynamicIds?: Array<string | number> };
    type PropsWithNextData = typeof this.props & {
      // eslint-disable-next-line no-underscore-dangle
      __NEXT_DATA__?: NextDataProps;
    };

    const getNextData = () => {
      /* eslint-disable no-underscore-dangle */
      const nextData = (this.props as PropsWithNextData).__NEXT_DATA__;
      /* eslint-enable no-underscore-dangle */
      return {
        page: nextData?.page ?? '',
        dynamicIds: nextData?.dynamicIds ?? [],
      };
    };

    // Only AMP and Lite inline CSS, so canonical renders must not pay for this work.
    const getInlineCss = () =>
      optimiseInlineCss(
        css +
          treeshakeCssModuleRules(
            getAmpLiteCss(getNextData()),
            this.props.html,
          ),
        this.props.html,
      );

    switch (true) {
      case isAmp && pageType === 'article': {
        return (
          <AmpRenderer
            bodyContent={<Main />}
            helmetLinkTags={helmetLinkTags}
            helmetMetaTags={helmetMetaTags}
            helmetScriptTags={helmetScriptTags}
            htmlAttrs={htmlAttrs}
            ids={ids}
            styles={getInlineCss()}
            title={title}
          />
        );
      }
      case isLite: {
        return (
          <LiteRenderer
            bodyContent={<Main />}
            helmetLinkTags={helmetLinkTags}
            helmetMetaTags={helmetMetaTags}
            helmetScriptTags={helmetScriptTags}
            htmlAttrs={htmlAttrs}
            styles={getInlineCss()}
            title={title}
          />
        );
      }
      default:
        return (
          <Html lang="en-GB" {...htmlAttrs} className={NO_JS_CLASSNAME}>
            <Head nonce={nonce}>
              <CanonicalToLiteRedirect nonce={nonce} />
              <ReverbTemplate nonce={nonce} />
              <script
                type="text/javascript"
                {...(nonce ? { nonce } : {})}
                dangerouslySetInnerHTML={{
                  __html: `(${removeNoJsClass.toString()})()`,
                }}
              />
              {addOperaMiniClassScript(nonce)}
              <Script strategy="beforeInteractive" nonce={nonce}>
                {`(${setSimorghEnvVars.toString()})(${JSON.stringify(clientSideEnvVariables)})`}
              </Script>
              {pageType === 'live' && (
                <script
                  src="https://www.riddle.com/embed/build-embedjs/embedV2.js"
                  defer
                  {...(nonce ? { nonce } : {})}
                />
              )}
              {isApp && <meta name="robots" content="noindex" />}
              {title}
              {helmetMetaTags}
              {helmetLinkTags}
              <ComponentTracking
                trackComponentViews={false}
                enableStaticClickTrackingOnOperaMiniOnly
                nonce={nonce}
              />
              {helmetScriptTags}
              <style
                data-emotion={ids.join(' ')}
                dangerouslySetInnerHTML={{ __html: css }}
              />
            </Head>
            <body>
              <Main />
              <NextScript nonce={nonce} />
            </body>
          </Html>
        );
    }
  }
}
