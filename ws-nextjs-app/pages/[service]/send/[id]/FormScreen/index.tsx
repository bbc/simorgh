import { useEffect, useRef, use } from 'react';
import Heading from '#app/components/Heading';
import { LiveRegionContextProvider } from '#app/components/LiveRegion/LiveRegionContext';
import LiveRegion from '#app/components/LiveRegion';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useViewTracker from '#app/hooks/useViewTracker';
import clsx from 'clsx';
import { UGC_COMPONENT_NAMES } from '../analytics.const';
import { useFormContext } from '../FormContext';
import { Section } from '../types';
import FormField from '../FormField';
import styles from './index.module.scss';
import Submit from '../SubmitButton';
import fallbackTranslations from '../fallbackTranslations';
import ErrorSummaryBox from '../MessageBox/ErrorSummaryBox';

type Props = {
  title: string;
  description: string;
  sections: Section[];
  privacyNotice: string;
};

export default function FormScreen({
  title,
  description,
  sections,
  privacyNotice,
}: Props) {
  const { handleSubmit, submitted, validationErrors, attemptedSubmitCount } =
    useFormContext();

  const formViewTracker = useViewTracker({
    componentName: UGC_COMPONENT_NAMES.FORM_SCREEN,
  });

  const {
    translations: {
      ugc: {
        dataPolicyHeading = fallbackTranslations.dataPolicyHeading,
        validationRequired = fallbackTranslations.validationRequired,
      } = {},
    },
  } = use(ServiceContext);

  const ref = useRef<HTMLDivElement>(null);

  const hasAttemptedSubmit = attemptedSubmitCount > 0;
  const hasValidationErrors = validationErrors.length > 0;

  useEffect(() => {
    if (hasValidationErrors && hasAttemptedSubmit) {
      document.title = `${validationRequired}: ${title}`;
      ref.current?.focus();
    } else {
      document.title = title;
    }
  }, [
    title,
    hasValidationErrors,
    hasAttemptedSubmit,
    // refocuses on error summary box after every submission attempt
    attemptedSubmitCount,
    validationRequired,
  ]);

  const fields = sections?.flatMap(section => section.fields ?? []) ?? [];

  const labelMap: Record<string, string> = {};
  fields?.forEach(({ id, label }) => {
    labelMap[id] = label;
  });

  const formSections = sections?.map(
    ({ sectionText, fields: sectionFields = [] }) => {
      const sectionKey =
        sectionText?.title ??
        sectionFields.map(({ id }) => id).join('-') ??
        'section';

      return (
        <fieldset key={sectionKey} className={styles.fieldset}>
          {(sectionText?.title || sectionText?.description) && (
            <legend className={styles.legend}>
              {sectionText?.title && (
                <Heading level={2} size="doublePica">
                  {sectionText.title}
                </Heading>
              )}
              {sectionText?.description && (
                <div
                  // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: sectionText.description }}
                  className={clsx(
                    styles.description,
                    styles.fieldsetDescription,
                  )}
                />
              )}
            </legend>
          )}
          {sectionFields.map(({ id, label, htmlType }) => (
            <FormField key={id} id={id} label={label} htmlType={htmlType} />
          ))}
        </fieldset>
      );
    },
  );

  return (
    <>
      <Heading
        {...formViewTracker}
        level={1}
        id="content"
        tabIndex={-1}
        className={styles.heading}
        size="trafalgar"
      >
        {title}
      </Heading>
      {description && (
        <div
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: description }}
          className={clsx(styles.description, styles.formDescription)}
        />
      )}
      <form onSubmit={handleSubmit} noValidate>
        <LiveRegionContextProvider>
          {hasAttemptedSubmit && hasValidationErrors && (
            <ErrorSummaryBox ref={ref} labelMap={labelMap} />
          )}
          {formSections}

          {privacyNotice && (
            <div className={styles.privacyContainer}>
              <strong className={styles.privacyHeading}>
                {dataPolicyHeading}
              </strong>
              <div
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: privacyNotice }}
                className={styles.privacyNotice}
              />
            </div>
          )}

          {!submitted && <Submit />}
          <LiveRegion />
        </LiveRegionContextProvider>
      </form>
    </>
  );
}
