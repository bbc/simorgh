import { use } from 'react';
import clsx from 'clsx';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { RequestContext } from '#app/contexts/RequestContext';
import { getMimeType } from '#app/utilities/imageSrcSets';
import Image from '#app/components/Image';
import styles from './index.module.scss';

interface Props {
  imageUrl: string;
  alt?: unknown;
  className?: string;
  isPodcastEpisodePage?: boolean;
}

const getSrc = ({ imageUrl, size }: { imageUrl?: string; size: number }) => {
  const src = `https://${imageUrl?.replace('$recipe', `${size}x${size}`)}`;
  return imageUrl?.endsWith('.webp') ? src : `${src}.webp`;
};

const OnDemandImage = ({
  imageUrl,
  alt: altFromProps,
  className,
  isPodcastEpisodePage = false,
}: Props) => {
  const { defaultImageAltText, dir } = use(ServiceContext);
  const { isLite } = use(RequestContext);

  if (isLite) return null;

  const alt =
    typeof altFromProps === 'string' || altFromProps instanceof String
      ? String(altFromProps)
      : defaultImageAltText;
  const src = getSrc({ imageUrl, size: 256 });
  const srcSet = [128, 256, 480, ...(isPodcastEpisodePage ? [1200] : [])]
    .map(size => `${getSrc({ imageUrl, size })} ${size}w`)
    .join(',');

  return (
    <div
      data-e2e="on-demand-image"
      dir={dir}
      className={clsx(styles.imageContainer, className)}
    >
      <Image
        src={src}
        alt={alt}
        srcSet={srcSet}
        mediaType={getMimeType(srcSet) ?? undefined}
        sizes="(min-width: 1008px) 228px, 30vw"
        aspectRatio={[1, 1]}
        width={256}
        height={256}
      />
    </div>
  );
};

export default OnDemandImage;
