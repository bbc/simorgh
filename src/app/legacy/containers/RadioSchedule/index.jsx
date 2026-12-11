import { use } from 'react';

import { RequestContext } from '#contexts/RequestContext';
import useToggle from '#hooks/useToggle';
import { ServiceContext } from '../../../contexts/ServiceContext';
import Canonical from './Canonical';

const RadioSchedule = ({
  initialData,
  lang = null,
  className = '',
  toggleName,
  eventTrackingData,
}) => {
  const { enabled } = useToggle(toggleName);
  const { isAmp } = use(RequestContext);
  const { radioSchedule } = use(ServiceContext);
  const hasRadioSchedule = radioSchedule?.hasRadioSchedule ?? null;
  const radioScheduleEnabled = !isAmp && enabled && hasRadioSchedule;

  if (!radioScheduleEnabled) {
    return null;
  }

  return (
    <Canonical
      className={className}
      radioSchedule={initialData}
      lang={lang}
      eventTrackingData={eventTrackingData}
    />
  );
};

export default RadioSchedule;
