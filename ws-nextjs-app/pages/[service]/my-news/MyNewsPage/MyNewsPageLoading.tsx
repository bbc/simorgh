import Heading from '#app/components/Heading';
import useMyBBCLabelTranslations from '#app/hooks/useMyBBCLabelTranslations';
import MyNewsSpinner from '#app/components/MyNewsSpinner';
import styles from './styles';

const MyNewsPageLoading = () => {
  const translations = useMyBBCLabelTranslations();
  const loadingText = translations?.myNews?.loading;

  return (
    <>
      <Heading id="content" tabIndex={-1} level={1} css={styles.heading}>
        {translations?.myNews?.title}
      </Heading>
      <MyNewsSpinner label={loadingText} testId="my-news-page-spinner" />
    </>
  );
};

export default MyNewsPageLoading;
