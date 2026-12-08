import Cookie from 'js-cookie';
import nodeLogger from '#lib/logger.node';
import { CKNS_MVT_COOKIE_NAME } from '#app/lib/utilities/getOrCreateCknsMvtCookie';
import onClient from '#lib/utilities/onClient';

const logger = nodeLogger(__filename);
const STORAGE_KEY = 'contextual_live_promo_homepage_enrolled_user';

export const hasEnrolled = () => {
  if (!onClient()) return false;
  const userId = Cookie.get(CKNS_MVT_COOKIE_NAME);
  if (!userId) return false;

  try {
    return window.localStorage.getItem(STORAGE_KEY) === userId;
  } catch (error) {
    logger.error('optimizely_enrollment_storage_error', { error });
    return false;
  }
};

export const recordEnrollment = () => {
  if (!onClient()) return;
  const userId = Cookie.get(CKNS_MVT_COOKIE_NAME);
  if (!userId) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, userId);
  } catch (error) {
    logger.error('optimizely_enrollment_storage_error', { error });
  }
};
