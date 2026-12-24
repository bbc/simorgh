import { use, type PropsWithChildren } from 'react';
import clsx from 'clsx';
import { RequestContext } from '../../../contexts/RequestContext';
import useToggle from '../../../hooks/useToggle';
import styles from './index.module.scss';

type Props = {
  embeddableContent: string;
};

const EmbedHtml = ({ embeddableContent }: PropsWithChildren<Props>) => {
  const { isLite } = use(RequestContext);
  const { enabled: electionBannerEnabled }: { enabled: boolean | null } =
    useToggle('electionBanner');

  if (!embeddableContent) return null;

  if (isLite) return null;

  // TODO: Remove this logic after the US Elections
  const isUSElectionBanner = embeddableContent.includes(
    '2024-us-presidential-election-banner',
  );

  // TODO: Remove this logic after the US Elections
  if (isUSElectionBanner && !electionBannerEnabled) return null;

  return (
    <div
      className={clsx(
        styles.embedDiv,
        isUSElectionBanner && styles.electionBannerOverrides,
      )}
      suppressHydrationWarning
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: embeddableContent }}
      data-testid="embed"
    />
  );
};

export default EmbedHtml;
