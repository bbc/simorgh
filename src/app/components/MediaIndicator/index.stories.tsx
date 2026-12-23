import readme from './README.md';
import MediaIndicator from './index';
import metadata from './metadata.json';

export default {
  title: 'Components/MediaIndicator',
  component: MediaIndicator,
  parameters: {
    metadata,
    docs: { readme },
  },
};

export const Video = () => <MediaIndicator mediaType="video" />;

export const Audio = () => <MediaIndicator mediaType="audio" />;
