import {
  Curation,
  VisualProminence,
  VisualStyle,
} from '#app/models/types/curationData';

interface NthCurationByStyleAndProminence {
  curations: Curation[];
  visualStyle?: VisualStyle | string;
  visualProminence: VisualProminence | string;
  position: number;
}

export default ({
  curations,
  visualStyle,
  visualProminence,
  position,
}: NthCurationByStyleAndProminence) => {
  let ordinal = 0;

  const index = curations.findIndex(curation => {
    if (
      curation.visualStyle !== visualStyle ||
      curation.visualProminence !== visualProminence
    ) {
      return false;
    }

    ordinal += 1;

    if (curation.position === position) {
      return true;
    }

    return false;
  });

  if (index !== -1) {
    return ordinal;
  }

  return 0;
};
