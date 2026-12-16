import OnDemandHeading from '.';

const StyledTvHeadingContainer = ({ isLite, ...props }) => (
  <OnDemandHeading {...props} headingVariant="tv" isLite={isLite} />
);

export default StyledTvHeadingContainer;
