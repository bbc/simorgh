import { use, useEffect } from 'react';

import clsx from 'clsx';
import { Helmet } from 'react-helmet';

import useLocation from '#hooks/useLocation';
import { ServiceContext } from '../../../contexts/ServiceContext';
import useOperaMiniDetection from '../../../hooks/useOperaMiniDetection';
import isLive from '../../../lib/utilities/isLive';
import { AdProps, SLOT_TYPES } from '../types';
import adStyles from '../utilities/adSlot.module.scss';
import getAdsAriaLabel from '../utilities/getAdsAriaLabel';
import styles from './index.module.scss';

const { LEADERBOARD } = SLOT_TYPES;

export const getBootstrapSrc = (queryString: string, useLegacy = false) => {
  const adsTestScript =
    'https://gn-web-assets.api.bbc.com/ngas/latest/test/dotcom-bootstrap.js';
  const adsLegacyTestScript =
    'https://gn-web-assets.api.bbc.com/ngas/latest/test/dotcom-bootstrap-legacy.js';
  const adsLiveScript =
    'https://gn-web-assets.api.bbc.com/ngas/latest/dotcom-bootstrap.js';
  const adsLegacyLiveScript =
    'https://gn-web-assets.api.bbc.com/ngas/latest/dotcom-bootstrap-legacy.js';

  const useLiveSrc =
    (isLive() && !queryString.includes('ads-test=true')) ||
    queryString.includes('ads-js-env=live');

  if (useLiveSrc) {
    return useLegacy ? adsLegacyLiveScript : adsLiveScript;
  }
  return useLegacy ? adsLegacyTestScript : adsTestScript;
};

const CanonicalAd = ({ slotType, className, nonce }: AdProps) => {
  const location = useLocation();
  const queryString = location.search;
  const { translations, dir } = use(ServiceContext);
  const label = translations?.ads?.advertisementLabel ?? 'Advertisement';
  const ariaLabel = getAdsAriaLabel({ label, dir, slotType });

  useEffect(() => {
    if (window.dotcom && location.href != null) {
      // @ts-expect-error  dotcom is added to the window object by BBC Ads script
      window.dotcom.cmd.push(() => {
        // @ts-expect-error  dotcom is added to the window object by BBC Ads script
        window.dotcom.ads.registerSlot(slotType);
      });
    }

    return () => {
      if (window.dotcom) {
        // @ts-expect-error  dotcom is added to the window object by BBC Ads script
        window.dotcom.cmd.push(() => {
          // @ts-expect-error  dotcom is added to the window object by BBC Ads script
          window.dotcom.ads.destroySlot(slotType);
        });
      }
    };
  }, [slotType, location]);

  const isOperaMini = useOperaMiniDetection();
  if (isOperaMini) {
    return null;
  }

  return (
    <>
      <Helmet>
        {/* Add Ad scripts to document head */}
        <script
          type="module"
          src={getBootstrapSrc(queryString)}
          async
          {...(nonce ? { nonce } : {})}
        />
        <script
          noModule
          src={getBootstrapSrc(queryString, true)}
          async
          {...(nonce ? { nonce } : {})}
        />
      </Helmet>

      <section
        className={clsx(
          styles.section,
          slotType === LEADERBOARD ? adStyles.leaderboard : adStyles.mpu,
          className,
        )}
        aria-label={ariaLabel}
        aria-hidden="true"
        role="region"
        data-e2e="advertisement"
      >
        <div id={`dotcom-${slotType}`} className="dotcom-ad" />
      </section>
    </>
  );
};

export default CanonicalAd;
