import derivePageType from '#utilities/derivePageType';
import isLiteSupported from '#utilities/isLiteSupported';
import transformAnchorTags from '#utilities/transformAnchorTags';

export default transformAnchorTags({
  extension: 'lite',
  isEligiblePath: pathname => isLiteSupported(derivePageType(pathname)),
});
