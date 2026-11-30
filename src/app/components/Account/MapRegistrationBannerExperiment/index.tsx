import { use } from 'react';
import AccountPromotionalBanner from '#app/components/Account/AccountPromotionalBanner';
import useAccountPromoBannerEligibility from '#app/components/Account/AccountPromotionalBanner/useAccountPromoBannerEligibility';
import Experiment, { ExperimentType } from '#app/components/Experiment';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { MetadataTaggings } from '#app/models/types/metadata';

const EDITORIAL_PICKS_BRAND =
  'http://www.bbc.co.uk/things/71cb5f8b-3151-4871-bb15-417304ae9293#id';

const VariantBanner = () => (
  <AccountPromotionalBanner
    title="बाद में पढ़ने के लिए सेव करने हेतु साइन इन करें"
    description="अपने मुफ़्त BBC अकाउंट से जब चाहें, वापस आकर पढ़ें।"
  />
);

const MapRegistrationBannerExperiment = ({
  taggings,
}: {
  taggings: MetadataTaggings;
}) => {
  const { service } = use(ServiceContext);
  const isEligible = useAccountPromoBannerEligibility();
  const isEditorialPicks = taggings.some(
    ({ predicate, value }) =>
      predicate === 'http://www.bbc.co.uk/ontologies/bbc/brand' &&
      value === EDITORIAL_PICKS_BRAND,
  );

  if (!isEligible || service !== 'hindi' || !isEditorialPicks) {
    return null;
  }

  return (
    <Experiment
      name="newswb_ws_hindi_map_save_later_promo"
      type={ExperimentType.SERVER_SIDE}
    >
      {variation =>
        variation === 'registration_banner' ? <VariantBanner /> : null
      }
    </Experiment>
  );
};

export default MapRegistrationBannerExperiment;
