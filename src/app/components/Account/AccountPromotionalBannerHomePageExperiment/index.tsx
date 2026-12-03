import { use } from 'react';
import Experiment, { VariationOf } from '#app/components/Experiment';
import AccountPromotionalBanner from '#app/components/Account/AccountPromotionalBanner';
import useAccountPromoBannerEligibility from '#app/components/Account/AccountPromotionalBanner/useAccountPromoBannerEligibility';
import { ServiceContext } from '#app/contexts/ServiceContext';

const EXPERIMENT_SERVICE = 'hindi';

type Variation =
  VariationOf<'newswb_ws_homepage_account_promo_banner_copy_rerun'>;

const experimentVariantCopy: Partial<
  Record<Variation, { title: string; description: string }>
> = {
  variant_3: {
    title: 'बीबीसी न्यूज़ हिन्दी के आर्टिकल्स को एक जगह सेव कीजिए',
    description:
      '‘माई न्यूज़’ को इस्तेमाल करने के लिए फ्री में साइन इन या रजिस्टर करें',
  },
};

const getVariantCopy = (variation: Variation | null) =>
  variation ? experimentVariantCopy[variation] : undefined;

const AccountPromotionalBannerHomePageExperiment = () => {
  const { service } = use(ServiceContext);
  const isEligible = useAccountPromoBannerEligibility({
    excludeSignedInUsers: false,
  });

  if (!isEligible || service !== EXPERIMENT_SERVICE) {
    return <AccountPromotionalBanner />;
  }

  return (
    <Experiment name="newswb_ws_homepage_account_promo_banner_copy_rerun">
      {variation => <AccountPromotionalBanner {...getVariantCopy(variation)} />}
    </Experiment>
  );
};

export default AccountPromotionalBannerHomePageExperiment;
