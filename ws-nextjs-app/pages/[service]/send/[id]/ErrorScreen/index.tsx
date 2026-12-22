import { use, useEffect, useMemo, useRef } from 'react';

import { ServiceContext } from '#app/contexts/ServiceContext';
import useTrackErrorEffect from '#app/hooks/useTrackErrorEffect';
import { UGC_ERROR_TRACKING } from '../analytics.const';
import { useFormContext } from '../FormContext';
import fallbackTranslations from '../fallbackTranslations';
import GenericMessage from '../GenericMessage';

type Props = {
  title: string;
};

export default function ErrorScreen({ title }: Props) {
  const {
    translations: {
      ugc: {
        errorHeading = fallbackTranslations.errorHeading,
        errorDescription = fallbackTranslations.errorDescription,
      } = {},
    },
  } = use(ServiceContext);

  const { submissionError } = useFormContext();
  const formError = useMemo(
    () =>
      Object.assign(new Error(submissionError?.message), {
        code: submissionError?.code ?? UGC_ERROR_TRACKING.CODE,
        status: submissionError?.status,
      }),
    [submissionError],
  );

  useTrackErrorEffect({
    error: formError,
    feature: UGC_ERROR_TRACKING.FEATURE,
    action: UGC_ERROR_TRACKING.ACTION,
  });

  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `${errorHeading}: ${title}`;
  }, [title, errorHeading]);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <GenericMessage heading={errorHeading} ref={ref}>
      {errorDescription}
    </GenericMessage>
  );
}
