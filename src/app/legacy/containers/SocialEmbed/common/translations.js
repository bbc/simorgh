const createTranslations = ({ translations, index }) => {
  const skipLinkText = (
    translations?.socialEmbed?.skipLink?.text ?? 'Skip %provider_name% content'
  ).concat(index > 0 ? `, ${index}` : '');

  const skipLinkEndTextVisuallyHidden = (
    translations?.socialEmbed?.skipLink?.endTextVisuallyHidden ??
    'End of %provider_name% content'
  ).concat(index > 0 ? `, ${index}` : '');

  return {
    fallback: {
      text:
        translations?.socialEmbed?.fallback?.text ?? 'Content is not available',
      linkText:
        translations?.socialEmbed?.fallback?.linkText ??
        'View content on %provider_name%',
      linkTextSuffixVisuallyHidden:
        translations?.socialEmbed?.fallback?.linkTextSuffixVisuallyHidden ??
        ', external',
      warningText: translations?.socialEmbed?.fallback?.warningText ?? null,
    },

    skipLink: {
      text: skipLinkText,
      endTextVisuallyHidden: skipLinkEndTextVisuallyHidden,
    },

    caption: {
      textPrefixVisuallyHidden:
        translations?.socialEmbed?.caption?.textPrefixVisuallyHidden ??
        'Video caption, ',
      text:
        translations?.socialEmbed?.caption?.text ??
        'Warning: Third party content may contain adverts',
      articleText:
        translations?.socialEmbed?.caption?.articleText ??
        'Warning: The BBC is not responsible for the content of external sites.',
      articleAdditionalText:
        translations?.socialEmbed?.caption?.articleAdditionalText ??
        '%provider_name% content may contain adverts',
    },
  };
};

export default createTranslations;
