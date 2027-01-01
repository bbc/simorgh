import { ReactNode } from 'react';
import styles from './index.module.scss';

type PostContainerProps = {
  children: ReactNode;
};

const PostContainer = ({ children }: PostContainerProps) => (
  <div className={styles.container}>{children}</div>
);

export default PostContainer;
