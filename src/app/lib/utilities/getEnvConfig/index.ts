import { Environments } from '#app/models/types/global';
import onClient from '../onClient';

export type EnvConfig = ReturnType<typeof getProcessEnvAppVariables>;

// Any environment variables added here will be available to the client and server.
//
// These are getters because each `process.env` read on the server is a native
// call, not a property lookup. Callers need one or two variables and run many
// times per render, so they must not pay to read the whole list.
const processEnvAppVariables = {
  get SIMORGH_APP_ENV() {
    return process.env.SIMORGH_APP_ENV as Environments;
  },
  get SIMORGH_ATI_BASE_URL() {
    return process.env.SIMORGH_ATI_BASE_URL;
  },
  get SIMORGH_BASE_URL() {
    return process.env.SIMORGH_BASE_URL;
  },
  get SIMORGH_CONFIG_CACHE_ITEMS() {
    return process.env.SIMORGH_CONFIG_CACHE_ITEMS;
  },
  get SIMORGH_CONFIG_CACHE_MAX_AGE_SECONDS() {
    return process.env.SIMORGH_CONFIG_CACHE_MAX_AGE_SECONDS;
  },
  get SIMORGH_CONFIG_TIMEOUT_SECONDS() {
    return process.env.SIMORGH_CONFIG_TIMEOUT_SECONDS;
  },
  get SIMORGH_CONFIG_URL() {
    return process.env.SIMORGH_CONFIG_URL;
  },
  get SIMORGH_CSP_REPORTING_ENDPOINT() {
    return process.env.SIMORGH_CSP_REPORTING_ENDPOINT;
  },
  get SIMORGH_ICHEF_BASE_URL() {
    return process.env.SIMORGH_ICHEF_BASE_URL;
  },
  get SIMORGH_INCLUDES_BASE_URL() {
    return process.env.SIMORGH_INCLUDES_BASE_URL;
  },
  get SIMORGH_INCLUDES_BASE_AMP_URL() {
    return process.env.SIMORGH_INCLUDES_BASE_AMP_URL;
  },
  get SIMORGH_MOST_READ_CDN_URL() {
    return process.env.SIMORGH_MOST_READ_CDN_URL;
  },
  get WEB_CDN_URL() {
    return process.env.WEB_CDN_URL;
  },
  get SIMORGH_OPTIMIZELY_SDK_KEY() {
    return process.env.SIMORGH_OPTIMIZELY_SDK_KEY;
  },
  get SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN() {
    return process.env.SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN;
  },
  get SIMORGH_PUBLIC_STATIC_ASSETS_PATH() {
    return process.env.SIMORGH_PUBLIC_STATIC_ASSETS_PATH;
  },
  get SIMORGH_REVERB_SOURCE() {
    return process.env.SIMORGH_REVERB_SOURCE;
  },
  get SIMORGH_WEBVITALS_REPORTING_ENDPOINT() {
    return process.env.SIMORGH_WEBVITALS_REPORTING_ENDPOINT;
  },
  get SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE() {
    return process.env.SIMORGH_WEBVITALS_DEFAULT_SAMPLING_RATE;
  },
  get SIMORGH_UAS_PUBLIC_API_KEY() {
    return process.env.SIMORGH_UAS_PUBLIC_API_KEY;
  },
};

// Reads every variable. Use only where the full set is consumed, e.g. to
// serialise it for the client. Otherwise use getEnvConfig.
export const getProcessEnvAppVariables = () => ({ ...processEnvAppVariables });

export function getEnvConfig(): EnvConfig {
  // Return window object on client and when window.SIMORGH_ENV_VARS is set
  if (onClient() && window?.SIMORGH_ENV_VARS) {
    return window.SIMORGH_ENV_VARS;
  }

  // Return server side environment variables
  return processEnvAppVariables;
}

declare global {
  interface Window {
    SIMORGH_ENV_VARS: EnvConfig;
  }
}
