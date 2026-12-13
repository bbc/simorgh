import IMAGE from '../../../../components/Image';

const Image = ({
  src,
  altText,
  srcset = '',
  fallbackSrcset = '',
  width,
  height,
  isPortraitImage = false,
  sizes = '',
}) => {
  const ASPECT_RATIO = [16, 9];

  return (
    <IMAGE
      src={src}
      alt={altText}
      srcSet={srcset}
      fallbackSrcSet={fallbackSrcset}
      {...(sizes && { sizes })}
      aspectRatio={ASPECT_RATIO}
      width={width}
      height={height}
      lazyLoad
      {...(isPortraitImage && { placeholder: false })}
    />
  );
};

export default Image;
