import dynamic from 'next/dynamic';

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
