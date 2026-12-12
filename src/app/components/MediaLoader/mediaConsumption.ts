import nodeLogger from '#lib/logger.node';

export const MEDIA_CONSUMPTION_STORAGE_KEY = 'simorgh_has_played_media';

const logger = nodeLogger(__filename);

export const hasPlayedMedia = () => {
  try {
    return (
      window.localStorage.getItem(MEDIA_CONSUMPTION_STORAGE_KEY) === 'true'
    );
  } catch (error) {
    logger.error('media_consumption_storage_error', error);
    return false;
  }
};

export const recordMediaConsumption = () => {
  try {
    window.localStorage.setItem(MEDIA_CONSUMPTION_STORAGE_KEY, 'true');
  } catch (error) {
    logger.error('media_consumption_storage_error', error);
  }
};
