import dynamic from 'next/dynamic';

// Turbopack only preloads nested dynamic components that the page entry imports statically,
// and they fail to hydrate otherwise. Pages that render ArticlePage must import this file,
// which is listed in `sideEffects` in package.json so that the import isn't dropped.
export const SocialEmbedContainer = dynamic(
  () => import('#containers/SocialEmbed'),
);
export const Recommendations = dynamic(
  () => import('#app/components/Recommendations'),
);
export const Curation = dynamic(() => import('#app/components/Curation'));
export const EmbedImages = dynamic(
  () => import('../../components/Embeds/EmbedImages'),
);
export const EmbedHtml = dynamic(
  () => import('../../components/Embeds/EmbedHtml'),
);
export const OEmbedLoader = dynamic(
  () => import('../../components/Embeds/OEmbed'),
);
export const UnsupportedEmbed = dynamic(
  () => import('../../components/Embeds/UnsupportedEmbed'),
);
export const Uploader = dynamic(
  () => import('../../components/Embeds/Uploader'),
);
