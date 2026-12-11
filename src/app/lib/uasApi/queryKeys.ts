const uasKeys = {
  all: (userId: string) => ['uas', userId] as const,
  favourites: (userId: string) =>
    [...uasKeys.all(userId), 'favourites'] as const,
  favouritesList: (userId: string) =>
    [...uasKeys.favourites(userId), 'list'] as const,
  favouritesPage: (userId: string, startIndex: number, service?: string) =>
    [...uasKeys.favouritesList(userId), service, startIndex] as const,
  favouriteStatus: (userId: string, articleId: string) =>
    [...uasKeys.favourites(userId), 'status', articleId] as const,
  follows: (userId: string) => [...uasKeys.all(userId), 'follows'] as const,
  followsList: (userId: string) =>
    [...uasKeys.follows(userId), 'list'] as const,
  followsPage: (
    userId: string,
    startIndex: number,
    itemsPerPage: number,
    service?: string,
  ) =>
    [
      ...uasKeys.followsList(userId),
      service,
      startIndex,
      itemsPerPage,
    ] as const,
  followStatus: (userId: string, topicId: string) =>
    [...uasKeys.follows(userId), 'status', topicId] as const,
  // UAS POC — reads query keys, used by both Option 1's sync/display hooks
  // and Option 2's save-article reads sync.
  reads: (userId: string) => [...uasKeys.all(userId), 'reads'] as const,
  readsList: (userId: string) => [...uasKeys.reads(userId), 'list'] as const,
  readsPage: (
    userId: string,
    startIndex: number,
    itemsPerPage: number,
    service?: string,
  ) =>
    [...uasKeys.readsList(userId), service, startIndex, itemsPerPage] as const,
};

export default uasKeys;
