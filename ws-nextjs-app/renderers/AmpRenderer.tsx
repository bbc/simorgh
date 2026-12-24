/* eslint-disable react/no-danger */
import { Children, isValidElement, ReactElement } from 'react';
import {
  AMP_SCRIPT,
  AMP_NO_SCRIPT,
  AMP_JS,
  AMP_ANALYTICS_JS,
} from '#app/lib/amp/boilerplate';
import { AMP_GEO_SCRIPT } from '#app/components/AmpGeo';
import generateCSPHash from '#app/components/MostRead/utilities/generateCSPHash';
import { BaseRendererProps } from './types';

interface Props extends BaseRendererProps {
  bodyContent?: ReactElement;
  data?: Record<string, unknown>;
}

export default function AmpRenderer({
  bodyContent,
  helmetMetaTags,
  helmetLinkTags,
  helmetScriptTags,
  htmlAttrs,
  ids,
  styles,
  title,
}: Props) {
  const hashes = Children.toArray(helmetScriptTags).flatMap(tag => {
    if (
      !isValidElement<{
        target?: string;
        dangerouslySetInnerHTML?: { __html?: string };
      }>(tag) ||
      tag.type !== 'script' ||
      tag.props.target !== 'amp-script'
    ) {
      return [];
    }

    // eslint-disable-next-line no-underscore-dangle
    const script = tag.props.dangerouslySetInnerHTML?.__html;
    if (typeof script !== 'string') {
      throw new Error('AMP script must have inline content');
    }

    const hash = generateCSPHash({
      script,
      sha: 'sha384',
      encoding: 'utf8',
      base: 'base64',
    });
    if (!hash) throw new Error('Unable to generate AMP script hash');
    return [hash];
  });

  const isScriptSrcMeta = (tag: React.ReactNode) =>
    isValidElement<{ name?: string }>(tag) &&
    tag.type === 'meta' &&
    tag.props.name === 'amp-script-src';
  const existingHashes = Children.toArray(helmetMetaTags).flatMap(tag => {
    if (
      isScriptSrcMeta(tag) &&
      isValidElement<{ content?: string }>(tag) &&
      typeof tag.props.content === 'string'
    ) {
      return tag.props.content.split(/\s+/).filter(Boolean);
    }
    return [];
  });
  const metaTags = hashes.length
    ? Children.toArray(helmetMetaTags).filter(tag => !isScriptSrcMeta(tag))
    : helmetMetaTags;

  return (
    <html lang="en-GB" {...htmlAttrs}>
      <head>
        {title}
        {metaTags}
        {hashes.length > 0 && (
          <meta
            name="amp-script-src"
            content={[...new Set([...existingHashes, ...hashes])].join(' ')}
          />
        )}
        {helmetLinkTags}
        {helmetScriptTags}
        <style
          amp-custom=""
          data-emotion-css={ids?.join(' ')}
          dangerouslySetInnerHTML={{ __html: styles }}
        />
        <style amp-boilerplate="">{AMP_SCRIPT}</style>
        <noscript>
          <style amp-boilerplate="">{AMP_NO_SCRIPT}</style>
        </noscript>
        {AMP_JS}
        {AMP_GEO_SCRIPT}
        {AMP_ANALYTICS_JS}
      </head>
      <body className="amp-geo-pending">{bodyContent}</body>
    </html>
  );
}
