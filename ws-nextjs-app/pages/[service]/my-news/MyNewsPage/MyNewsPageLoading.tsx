import Heading from '#app/components/Heading';
import useMyNewsLabelTranslations from '#app/hooks/useMyNewsLabelTranslations';
import MyNewsSpinner from '#app/components/MyNewsSpinner';
import styles from './index.module.scss';

const MyNewsPageLoading = () => {
  const translations = useMyNewsLabelTranslations();
  const loadingText = translations?.myNews?.loading;

  return (
    <>
      <Heading
        id="content"
        tabIndex={-1}
        level={1}
        className={styles.heading}
      >
        {translations?.myNews?.title}
      </Heading>
      <MyNewsSpinner label={loadingText} testId="my-news-page-spinner" />
    </>
  );
};

export default MyNewsPageLoading;
