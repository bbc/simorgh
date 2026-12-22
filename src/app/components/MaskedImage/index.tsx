import { type CSSProperties, use } from 'react';

import clsx from 'clsx';

import Image from '#app/components/Image';
import { prepareIchefImage } from '#app/utilities/imageSrcSets';
import { ServiceContext } from '#contexts/ServiceContext';
import styles from './index.module.scss';

type Props = {
  imageUrl?: string;
  imageUrlTemplate: string;
  imageWidth: number;
  altText?: string;
  showPlaceholder?: boolean;
  showVignette?: boolean;
  singleImageLayout?: boolean;
};

const MaskedImage = ({
  imageUrl,
  imageUrlTemplate,
  imageWidth,
  altText = '',
  showPlaceholder = true,
  showVignette = false,
  singleImageLayout = false,
}: Props) => {
  const { dir } = use(ServiceContext);
  const maskDirection: CSSProperties & { '--mask-direction': string } = {
    '--mask-direction': dir === 'rtl' ? '90deg' : '270deg',
  };

  const { primarySrcset, primaryMimeType, fallbackSrcset, fallbackMimeType } =
    prepareIchefImage({
      imageUrlTemplate,
      originalImageWidth: imageWidth,
    });

  return (
    <div
      className={clsx(
        styles.maskedImageWrapper,
        showVignette ? styles.vignette : styles.linearGradient,
        singleImageLayout && styles.fullHeight,
      )}
      style={maskDirection}
    >
      <Image
        alt={altText}
        src={imageUrl}
        srcSet={primarySrcset || undefined}
        fallbackSrcSet={fallbackSrcset || undefined}
        mediaType={primaryMimeType || undefined}
        fallbackMediaType={fallbackMimeType || undefined}
        sizes="(min-width: 1008px) 660px, 100vw"
        {...(singleImageLayout ? {} : { width: 800, height: 533 })}
        fetchPriority="high"
        preload
        placeholder={showPlaceholder}
      />
    </div>
  );
};

export default MaskedImage;
