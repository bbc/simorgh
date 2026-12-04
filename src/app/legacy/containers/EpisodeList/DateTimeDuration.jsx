import clsx from 'clsx';

import styles from './DateTimeDuration.module.scss';
import { withEpisodeContext } from './helpers';

const DateTimeDuration = ({
  as: Component = 'span',
  hasBorder = false,
  dir,
  className,
  ref,
  ...props
}) => (
  <Component
    {...props}
    dir={dir}
    ref={ref}
    className={clsx(
      styles.dateTimeDuration,
      hasBorder && styles.hasBorder,
      className,
    )}
  />
);

export default withEpisodeContext(DateTimeDuration);
