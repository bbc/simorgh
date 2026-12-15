import { use, useMemo } from 'react';

import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import {
  MY_BBC_GUEST_TITLE,
  MY_BBC_LABEL,
  MY_BBC_LABEL_EXPERIMENT_NAME,
  MY_BBC_LABEL_EXPERIMENT_SERVICE,
  MY_BBC_LABEL_EXPERIMENT_VARIANT,
} from './config';

/**
 * Returns the service translations, with the "My News" references swapped for
 * "My BBC" when the user is in the BBC News Brasil My BBC label variant.
 */
const useMyNewsLabelTranslations = () => {
  const { service, translations } = use(ServiceContext);
  const { isAmp, isApp, isLite } = use(RequestContext);
  const isEligibleRequest =
    service === MY_BBC_LABEL_EXPERIMENT_SERVICE && !isAmp && !isApp && !isLite;

  const experimentVariant = useOptimizelyVariation({
    experimentName: isEligibleRequest ? MY_BBC_LABEL_EXPERIMENT_NAME : '',
    experimentType: ExperimentType.SERVER_SIDE,
  });

  const isMyBBCLabelVariant =
    experimentVariant === MY_BBC_LABEL_EXPERIMENT_VARIANT;

  return useMemo(() => {
    if (!isMyBBCLabelVariant || !translations) return translations;

    const { myNews, actionTooltip, followTopicTooltip } = translations;

    return {
      ...translations,
      ...(myNews && {
        myNews: {
          ...myNews,
          title: MY_BBC_LABEL,
          guestTitle: MY_BBC_GUEST_TITLE,
        },
      }),
      ...(actionTooltip && {
        actionTooltip: { ...actionTooltip, myNewsLinkText: MY_BBC_LABEL },
      }),
      ...(followTopicTooltip && {
        followTopicTooltip: {
          ...followTopicTooltip,
          myNewsLinkText: MY_BBC_LABEL,
        },
      }),
    };
  }, [isMyBBCLabelVariant, translations]);
};

export default useMyNewsLabelTranslations;
