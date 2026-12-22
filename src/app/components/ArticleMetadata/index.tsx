import { use } from 'react';

import Metadata from '#app/components/Metadata';
import { MetadataProps } from '#app/components/Metadata/types';
import getMarkdownAlternateUrl from '#app/utilities/getMarkdownAlternateUrl';
import { RequestContext } from '#contexts/RequestContext';
import { ServiceContext } from '#contexts/ServiceContext';
import useToggle from '#hooks/useToggle';
import getBrandedImage from '#lib/utilities/getBrandedImage';

interface ArticleMetadataProps
  extends Pick<
    MetadataProps,
    | 'title'
    | 'twitterHandle'
    | 'aboutTags'
    | 'mentionsTags'
    | 'lang'
    | 'description'
    | 'imageAltText'
    | 'hasAmpPage'
  > {
  articleId?: string | null;
  author: string;
  firstPublished?: string | false | null;
  lastPublished?: string | false | null;
  section?: string | null;
  imageLocator?: string | null;
}

const ArticleMetadata = ({
  articleId = '',
  title,
  author,
  twitterHandle = null,
  firstPublished,
  lastPublished,
  section = '',
  aboutTags,
  mentionsTags,
  lang,
  description,
  imageLocator = '',
  imageAltText = '',
  hasAmpPage = true,
}: ArticleMetadataProps) => {
  const { service } = use(ServiceContext);
  const { canonicalLink, platform } = use(RequestContext);
  const { enabled: renderMarkdown } = useToggle('renderMarkDown');
  const canRenderMarkdownAlternate =
    renderMarkdown === true && platform === 'canonical';
  const brandedImage = imageLocator
    ? getBrandedImage({ locator: imageLocator, service, width: 1200 })
    : null;

  return (
    articleId && (
      <Metadata
        title={title}
        lang={lang}
        twitterHandle={twitterHandle}
        description={description}
        openGraphType="article"
        aboutTags={aboutTags}
        mentionsTags={mentionsTags}
        image={brandedImage}
        imageAltText={imageAltText}
        hasAmpPage={hasAmpPage}
      >
        {canRenderMarkdownAlternate && (
          <link
            rel="alternate"
            type="text/markdown"
            href={getMarkdownAlternateUrl(canonicalLink)}
          />
        )}
        <meta name="article:author" content={author} />
        {lastPublished && (
          <meta name="article:modified_time" content={lastPublished} />
        )}
        {firstPublished && (
          <meta name="article:published_time" content={firstPublished} />
        )}
        {section && <meta name="article:section" content={section} />}
      </Metadata>
    )
  );
};

export default ArticleMetadata;
