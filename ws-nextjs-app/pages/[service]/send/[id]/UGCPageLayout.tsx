import { use, type CSSProperties } from 'react';
import clsx from 'clsx';
import ATIAnalytics from '#app/components/ATIAnalytics';
import Metadata from '#app/components/Metadata';
import { AccountContext } from '#app/contexts/AccountContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import styles from './UGCPageLayout.module.scss';
import { buildImageBackground, fallbackBackground } from './background';
import { PageProps } from './types';
import { FormContext, FormContextProvider } from './FormContext';
import FormScreen from './FormScreen';
import SuccessScreen from './SuccessScreen';
import ErrorScreen from './ErrorScreen';
import UploadingScreen from './UploadingScreen';
import GenericMessage from './GenericMessage';
import fallbackTranslations from './fallbackTranslations';
import ClosedScreen from './ClosedScreen';
import SignInRequiredScreen from './SignInRequiredScreen';

const UGCPageLayout = ({ initialScreen = 'form', pageData }: PageProps) => {
  const {
    lang,
    translations: {
      ugc: {
        closedHeading = fallbackTranslations.closedHeading,
        noJsHeading = fallbackTranslations.noJsHeading,
        noJsDescription = fallbackTranslations.noJsDescription,
      } = {},
    },
  } = use(ServiceContext);
  const { isSignedIn } = use(AccountContext);

  const {
    title,
    description,
    sections,
    privacyNotice,
    campaignStatus,
    closingTime,
    settings,
  } = pageData;

  const { pageBackgroundTemplateUrl } = settings;

  const hasBackgroundImage = Boolean(pageBackgroundTemplateUrl);

  const background: { fallback: string; imageSet?: string } =
    pageBackgroundTemplateUrl
      ? buildImageBackground(pageBackgroundTemplateUrl)
      : { fallback: fallbackBackground };
  const backgroundStyle: CSSProperties & {
    '--ugc-background': string;
    '--ugc-background-image-set'?: string;
  } = {
    '--ugc-background': background.fallback,
    ...(background.imageSet && {
      '--ugc-background-image-set': background.imageSet,
    }),
  };

  const fields = sections?.flatMap(section => section.fields ?? []) ?? [];

  const isOpenCampaign = campaignStatus === 'open';
  const showSignIn = isOpenCampaign && settings.signinRequired && !isSignedIn;
  const showForm = isOpenCampaign && !showSignIn;

  const metadataTitle = isOpenCampaign ? title : `${closedHeading}: ${title}`;

  return (
    <>
      <Metadata
        title={metadataTitle}
        lang={lang}
        description={description}
        openGraphType="website"
        hasAmpPage={false}
      />
      <ATIAnalytics />
      <div
        data-testid="ugc-page-background"
        className={clsx(
          styles.background,
          hasBackgroundImage && styles.backgroundFixed,
        )}
        style={backgroundStyle}
      />
      <div className={styles.grid}>
        <div className={styles.primaryColumn}>
          <main role="main" className={styles.mainContent}>
            <noscript>
              <GenericMessage heading={noJsHeading}>
                {noJsDescription}
              </GenericMessage>
            </noscript>
            <div className={styles.screenContainer}>
              {showSignIn && <SignInRequiredScreen />}
              {showForm && (
                <FormContextProvider
                  initialScreen={initialScreen}
                  fields={fields}
                  signinRequired={settings.signinRequired}
                >
                  <FormContext.Consumer>
                    {({ screen }) => {
                      switch (screen) {
                        case 'form':
                          return (
                            <FormScreen
                              title={title}
                              description={description}
                              privacyNotice={privacyNotice?.default}
                              sections={sections}
                            />
                          );
                        case 'uploading':
                          return <UploadingScreen title={title} />;
                        case 'success':
                          return (
                            <SuccessScreen
                              title={title}
                              replyEmailAddress={settings.replyEmailAddress}
                              retentionPeriod={settings.retentionPeriodDays}
                            />
                          );
                        case 'error':
                        default:
                          return <ErrorScreen title={title} />;
                      }
                    }}
                  </FormContext.Consumer>
                </FormContextProvider>
              )}
              {!isOpenCampaign && (
                <ClosedScreen title={title} closingTime={closingTime} />
              )}
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default UGCPageLayout;
