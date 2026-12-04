import { use } from 'react';

import { mediaIcons } from '#app/components/icons/shared';
import PromoContext from '../PromoContext';
import { MediaIndicatorAlignment, MediaIndicatorWrapper } from './index.styles';

const MediaIndicator = ({ className = '' }) => {
  const { mediaType } = use(PromoContext);
  if (!mediaType) return null;
  return (
    <MediaIndicatorWrapper
      aria-hidden
      {...(className ? { className } : undefined)}
    >
      <MediaIndicatorAlignment>{mediaIcons[mediaType]}</MediaIndicatorAlignment>
    </MediaIndicatorWrapper>
  );
};

export default MediaIndicator;
