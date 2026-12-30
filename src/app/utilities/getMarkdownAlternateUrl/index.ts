const getMarkdownAlternateUrl = (canonicalUrl: string) =>
  `${canonicalUrl.replace(/^(\w+:\/\/[^/]+\/[^/]+)\/(?:watch|listen)\//, '$1/articles/')}.md`;

export default getMarkdownAlternateUrl;
