import { useState } from 'react';
import mockIdctaConfig from '#app/contexts/AccountContext/mocks';
import Comments from '.';
import readme from './README.md';
import metadata from './metadata.json';
import { createUnavailableService } from './services';
import CommentsServiceError from './services/CommentsServiceError';
import createMockCommentsService, {
  MockCommentsServiceOptions,
} from './services/mock';
import { MOCK_USER_ID } from './services/mock/fixtures';
import { CommentsService, ForumParams } from './types';

const FORUM: ForumParams = {
  assetId: 'ce4krqk1334o',
  optimoUrn: 'urn:bbc:optimo:asset:ce4krqk1334o',
  canonicalUrl: 'https://www.bbc.com/mundo/articles/ce4krqk1334o',
};

const MOCK_LATENCY_MS = 400;
const SLOW_LATENCY_MS = 6000;
const FAILED_LOADS_BEFORE_RECOVERY = 2;

const signedOutGlobals = {
  idctaConfig: { ...mockIdctaConfig, initialIsSignedIn: false },
};
const signedInGlobals = {
  idctaConfig: { ...mockIdctaConfig, initialIsSignedIn: true },
};

const createMockService = (options: MockCommentsServiceOptions = {}) =>
  createMockCommentsService({ latencyMs: MOCK_LATENCY_MS, ...options });

const createRecoveringService = (): CommentsService => {
  const service = createMockService();
  const failedLoads = { count: 0 };

  return {
    ...service,
    getComments: params => {
      if (failedLoads.count < FAILED_LOADS_BEFORE_RECOVERY) {
        failedLoads.count += 1;

        return Promise.reject(
          new CommentsServiceError({ message: 'Network failure' }),
        );
      }

      return service.getComments(params);
    },
  };
};

type CommentsStoryProps = {
  createService: () => CommentsService;
};

const CommentsStory = ({ createService }: CommentsStoryProps) => {
  const [service] = useState(createService);

  return <Comments forum={FORUM} service={service} />;
};

export default {
  title: 'Components/Comments',
  component: Comments,
  globals: {
    service: { service: 'mundo', variant: 'default' },
    ...signedOutGlobals,
  },
  parameters: { metadata, docs: { readme } },
};

export const SignedOut = () => (
  <CommentsStory
    createService={() => createMockService({ simulateIncomingComment: true })}
  />
);

export const SignedIn = () => (
  <CommentsStory
    createService={() => createMockService({ simulateIncomingComment: true })}
  />
);

SignedIn.globals = signedInGlobals;

export const NoComments = () => (
  <CommentsStory
    createService={() =>
      createMockService({ store: { comments: [], repliesByCommentId: {} } })
    }
  />
);

NoComments.globals = signedInGlobals;

export const ClosedForum = () => (
  <CommentsStory
    createService={() => createMockService({ forum: { isClosed: true } })}
  />
);

ClosedForum.globals = signedInGlobals;

export const PreModerated = () => (
  <CommentsStory
    createService={() => createMockService({ forum: { isPreModerated: true } })}
  />
);

PreModerated.globals = signedInGlobals;

export const BannedReader = () => (
  <CommentsStory
    createService={() =>
      createMockService({ userIdentity: { id: MOCK_USER_ID, isBanned: true } })
    }
  />
);

BannedReader.globals = signedInGlobals;

export const AccountError = () => (
  <CommentsStory
    createService={() => createMockService({ userIdentity: null })}
  />
);

AccountError.globals = signedInGlobals;

export const SlowRequests = () => (
  <CommentsStory
    createService={() => createMockService({ latencyMs: SLOW_LATENCY_MS })}
  />
);

SlowRequests.globals = signedInGlobals;

export const RecoversAfterLoadFailure = () => (
  <CommentsStory createService={createRecoveringService} />
);

export const Unavailable = () => (
  <CommentsStory createService={() => createUnavailableService(FORUM)} />
);
