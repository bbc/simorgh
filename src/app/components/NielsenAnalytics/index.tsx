import { use } from 'react';

import { RequestContext } from '#contexts/RequestContext';
import useToggle from '#hooks/useToggle';
import AmpNielsenAnalytics from './Amp';

const NielsenAnalytics = () => {
  const { service, isAmp, pathname } = use(RequestContext);

  const { enabled } = useToggle('nielsenAnalytics');

  if (!enabled || !isAmp) {
    return null;
  }

  let apid;
  if (service === 'news') {
    apid = '474C2B0B-0C04-4182-BCFB-FC9469A48C9B';
  }
  if (service === 'sport') {
    apid = 'DC4AFDB2-B352-4D51-81EF-38BE41114F22';
  }
  if (!apid) {
    return null;
  }

  const assetid = pathname.split('.')[0];
  const capitalise = (word: string) => {
    return `${word[0].toUpperCase()}${word.substr(1)}`;
  };
  let section = `BBC ${capitalise(service)}`;
  const sectionSplit = assetid.split('/');
  const lastSection = sectionSplit[sectionSplit.length - 1];
  if (lastSection.includes('-')) {
    // CPS
    const lastSectionSplit = lastSection.split('-');
    section = `${section} ${capitalise(lastSectionSplit[0])}`;
  }

  return <AmpNielsenAnalytics apid={apid} section={section} />;
};

export default NielsenAnalytics;
