/* eslint-disable camelcase */
import { use } from 'react';

import { RequestContext } from '../../../contexts/RequestContext';
import { ServiceContext } from '../../../contexts/ServiceContext';
import EmbedError from '../EmbedError';

const UnsupportedEmbed = () => {
  const { isAmp, canonicalLink } = use(RequestContext);
  const { translations } = use(ServiceContext);

  if (isAmp) {
    const errorMessage =
      translations?.include?.errorMessage ??
      'Sorry, we can’t display this part of the story on this lightweight mobile page.';

    const linkText =
      translations?.include?.linkText ??
      'View the full version of the page to see all the content.';

    return (
      <EmbedError
        message={errorMessage}
        link={{
          text: linkText,
          href: canonicalLink,
        }}
      />
    );
  }

  return null;
};

export default UnsupportedEmbed;
