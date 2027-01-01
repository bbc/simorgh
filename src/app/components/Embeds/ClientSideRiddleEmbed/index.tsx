/* eslint-disable camelcase */
import clsx from 'clsx';
import { OEmbedProps } from '../types';
import styles from './index.module.scss';

export default ({ oembed }: OEmbedProps) => {
  const { url, iFrameTitle, riddleId } = oembed;

  if (!url) {
    return null;
  }

  return (
    <div
      className={clsx('riddle2-wrapper', styles.wrapper)}
      data-rid-id={riddleId}
      data-auto-scroll="true"
      data-is-fixed-height-enabled="false"
    >
      <iframe
        title={iFrameTitle}
        src={url}
        allow="autoplay"
        referrerPolicy="strict-origin"
      />
    </div>
  );
};
