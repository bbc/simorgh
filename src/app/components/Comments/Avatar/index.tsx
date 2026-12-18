import clsx from 'clsx';
import { SyntheticEvent, useState } from 'react';
import { getAvatarLetter } from '../helpers';
import styles from './index.module.scss';

const MINIMUM_IMAGE_SIZE_PX = 20;
const VALID_IMAGE_URL = /^((https?)(:\/\/|(%3A%2F%2F)))|^data:image\//i;

type AvatarProps = {
  name?: string | null;
  imageUrl?: string | null;
  isCurrentUser?: boolean;
};

const Avatar = ({ name, imageUrl, isCurrentUser = false }: AvatarProps) => {
  const [isImageHidden, setIsImageHidden] = useState(false);
  const validImageUrl =
    imageUrl && VALID_IMAGE_URL.test(imageUrl) ? imageUrl : undefined;

  const hidePlaceholderImage = ({
    currentTarget,
  }: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = currentTarget;

    if (
      naturalWidth <= MINIMUM_IMAGE_SIZE_PX ||
      naturalHeight <= MINIMUM_IMAGE_SIZE_PX
    ) {
      setIsImageHidden(true);
    }
  };

  return (
    <span
      className={clsx(styles.avatar, isCurrentUser && styles.currentUser)}
      aria-hidden="true"
    >
      {getAvatarLetter(name)}
      {validImageUrl && !isImageHidden && (
        <img
          className={styles.image}
          src={validImageUrl}
          alt=""
          onLoad={hidePlaceholderImage}
          onError={() => setIsImageHidden(true)}
        />
      )}
    </span>
  );
};

export default Avatar;
