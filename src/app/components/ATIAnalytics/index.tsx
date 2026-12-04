import { use } from 'react';

import { ReverbParamsContext } from '#app/contexts/ReverbParamsContext';
import { RequestContext } from '#contexts/RequestContext';
import AmpGeo from '../../legacy/components/AmpGeo';
import AmpATIAnalytics from './amp';
import CanonicalATIAnalytics from './canonical';

const ATIAnalytics = () => {
  const { isAmp } = use(RequestContext);
  const { reverbParams, resonanceParams } = use(ReverbParamsContext);

  return isAmp ? (
    <>
      <AmpGeo />
      <AmpATIAnalytics reverbParams={reverbParams} />
    </>
  ) : (
    <CanonicalATIAnalytics
      reverbParams={reverbParams}
      resonanceParams={resonanceParams}
    />
  );
};

export default ATIAnalytics;
