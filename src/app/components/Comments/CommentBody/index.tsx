import { use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import styles from './index.module.scss';

type CommentBodyProps = {
  html: string;
};

const CommentBody = ({ html }: CommentBodyProps) => {
  const { lang, dir } = use(ServiceContext);

  return (
    <div
      className={styles.body}
      lang={lang}
      dir={dir}
      // The API returns sanitised HTML for comment text
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default CommentBody;
