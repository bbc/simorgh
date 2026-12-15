import type {
  LiveRadioBlock,
  LiveRadioHeadingBlock,
  LiveRadioParagraphBlock,
  LiveRadioTipoBlock,
  LiveRadioVersionBlock,
} from '#app/models/types/media';
import filterForBlockType from '#lib/utilities/blockHandlers';
import type { ConfigBuilderProps, ConfigBuilderReturnProps } from '../types';
import AUDIO_UI_CONFIG from './constants';

const getAresPlaylistDetails = (liveRadioBlocks: LiveRadioBlock['model']) => {
  const headingBlock: LiveRadioHeadingBlock =
    filterForBlockType(liveRadioBlocks, 'heading') ?? {};

  const paragraphBlock: LiveRadioParagraphBlock =
    filterForBlockType(liveRadioBlocks, 'paragraph') ?? {};

  const liveRadioMetadataBlock: LiveRadioVersionBlock =
    filterForBlockType(liveRadioBlocks, 'version') ?? {};

  return {
    title: headingBlock?.text ?? '',
    summary: paragraphBlock?.text ?? '',
    serviceID: liveRadioMetadataBlock?.externalId,
  };
};

const getTipoPlaylistDetails = (model?: LiveRadioTipoBlock['model']) => ({
  title: model?.overtypedTitle ?? model?.title ?? '',
  summary: model?.synopses?.short ?? '',
  serviceID: model?.version?.serviceId,
});

export default ({
  blocks,
  basePlayerConfig,
}: ConfigBuilderProps): ConfigBuilderReturnProps => {
  const { model }: LiveRadioBlock | LiveRadioTipoBlock =
    filterForBlockType(blocks, 'liveRadio') ?? {};

  const { title, summary, serviceID } = Array.isArray(model)
    ? getAresPlaylistDetails(model)
    : getTipoPlaylistDetails(model);

  return {
    playerConfig: {
      ...basePlayerConfig,
      autoplay: false,
      playlistObject: {
        title,
        items: [
          {
            kind: 'radioProgramme',
            live: true,
            serviceID,
          },
        ],
        liveRewind: true,
        simulcast: true,
        summary,
      },
      ui: {
        ...basePlayerConfig.ui,
        ...AUDIO_UI_CONFIG,
      },
      superResponsive: false,
    },
    mediaType: 'liveRadio',
    showAds: false,
  };
};
