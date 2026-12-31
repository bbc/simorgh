/* eslint-disable react/no-danger */
import { ReactElement, PropsWithChildren } from 'react';
import { OptOutOfLiteRedirect } from '#utilities/CanonicalToLiteRedirect';
import NO_JS_CLASSNAME from '#app/lib/noJs.const';
import removeNoJsClass from '#app/lib/utilities/removeNoJsClass';
import { BaseRendererProps } from './types';
import ComponentTracking from './ComponentTracking';

interface Props extends BaseRendererProps {
  bodyContent: ReactElement;
  hasNoJsFallback?: boolean;
}

export default function LitePageRenderer({
  bodyContent,
  helmetMetaTags,
  helmetLinkTags,
  helmetScriptTags,
  htmlAttrs,
  title,
  styles,
  hasNoJsFallback = false,
}: PropsWithChildren<Props>) {
  return (
    <html
      lang="en-GB"
      {...htmlAttrs}
      className={hasNoJsFallback ? NO_JS_CLASSNAME : undefined}
    >
      <head>
        <meta name="robots" content="none" />
        {title}
        {helmetMetaTags}
        {helmetLinkTags}
        <style dangerouslySetInnerHTML={{ __html: styles }} />
        {hasNoJsFallback && (
          <script
            type="text/javascript"
            dangerouslySetInnerHTML={{
              __html: `(${removeNoJsClass.toString()})()`,
            }}
          />
        )}
        <OptOutOfLiteRedirect />
        {/* IMPORTANT: ComponentTracking MUST come before helmetScriptTags due to synchronous calls from helmetScriptTags to functions within ComponentTracking */}
        <ComponentTracking
          enableStaticClickTrackingOnOperaMiniOnly={false}
          trackComponentViews
        />
        {helmetScriptTags}
      </head>
      <body>{bodyContent}</body>
    </html>
  );
}
