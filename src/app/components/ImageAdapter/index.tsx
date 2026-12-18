import { use, useState, type CSSProperties } from 'react';
import NextImage, { getImageProps } from 'next/image';
import Head from 'next/head';
import { RequestContext } from '#app/contexts/RequestContext';
import { ichefLoader, isImageAdapterSource } from './ichefLoader';
import styles from './index.module.scss';

// Original-format 240px image for browsers without srcset support, such as Opera Mini. Unlike the existing
// promo `src`, it is never WebP, so browsers without WebP support can still display it.
const FALLBACK_SRC_WIDTH = 240;

export type ImageAdapterProps = {
  src?: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  loading?: 'lazy' | 'eager' | 'priority';
  placeholder?: 'light' | 'dark' | 'none';
  className?: string;
};

const toPercentage = (value: number) => `${Math.round(value * 10000) / 100}%`;

// Canonical-only. AMP and Lite stay on the existing Image component until replacements are validated.
const ImageAdapter = ({
  src,
  alt,
  width,
  height,
  sizes,
  loading = 'eager',
  placeholder = 'light',
  className,
}: ImageAdapterProps) => {
  const { isAmp, isLite } = use(RequestContext);
  const [loadedSrc, setLoadedSrc] = useState<string>();

  if (isAmp || isLite) return null;

  const hasValidSrc = isImageAdapterSource(src);
  const showPlaceholder =
    !hasValidSrc || (placeholder !== 'none' && loadedSrc !== src);

  const wrapperClassName = [
    styles.wrapper,
    showPlaceholder && styles.placeholder,
    showPlaceholder && placeholder === 'dark' && styles.darkPlaceholder,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // Padding-based ratio matches the existing Image component for browsers without CSS aspect-ratio.
  const wrapperStyle: CSSProperties = {
    paddingBottom: toPercentage(height / width),
  };

  if (!hasValidSrc) {
    return <div className={wrapperClassName} style={wrapperStyle} />;
  }

  const isPriority = loading === 'priority';
  const isWebpTemplate = src.endsWith('.webp');
  const fallbackTemplate = isWebpTemplate ? src.slice(0, -'.webp'.length) : src;
  const webpSrcSet = isWebpTemplate
    ? getImageProps({
        src,
        alt,
        width,
        height,
        sizes,
        loader: ichefLoader,
      }).props.srcSet
    : undefined;
  const preloadSrcSet =
    isPriority && !webpSrcSet
      ? getImageProps({
          src: fallbackTemplate,
          alt,
          width,
          height,
          sizes,
          loader: ichefLoader,
        }).props.srcSet
      : webpSrcSet;

  const image = (
    <NextImage
      src={fallbackTemplate}
      overrideSrc={fallbackTemplate.replace(
        '{width}',
        String(FALLBACK_SRC_WIDTH),
      )}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loader={ichefLoader}
      loading={isPriority ? 'eager' : loading}
      {...(isPriority && { fetchPriority: 'high' as const })}
      className={styles.image}
      style={{ aspectRatio: `${width} / ${height}` }}
      onLoad={() => setLoadedSrc(src)}
    />
  );

  // Browsers without imageSrcSet support must not preload a fixed URL they cannot reuse.
  return (
    <div className={wrapperClassName} style={wrapperStyle}>
      {isPriority && (
        <Head>
          <link
            key={`image-preload-${src}`}
            rel="preload"
            as="image"
            imageSrcSet={preloadSrcSet}
            imageSizes={sizes}
            {...(isWebpTemplate && { type: 'image/webp' })}
            fetchPriority="high"
          />
        </Head>
      )}
      {webpSrcSet ? (
        <picture>
          <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
          {image}
        </picture>
      ) : (
        image
      )}
    </div>
  );
};

export default ImageAdapter;
