# Comments

Lets readers read, post, reply to and react to comments on an article. It follows the UX of the comments module in the `web` repo (`packages/website/containers/comments`).

Nothing is fetched until the reader asks: the article page shows a "View comments" button and the header, comment box, threads, replies, sorting and new comment checks only render once it is pressed.

> **Before this is enabled outside local development** the module must be integrated with the BBC moderation system and signed off by MAP Participation (see the `web` comments documentation). The `comments` toggle is off in test and live, and no real backend is wired up yet, see [Services](#services).

## Props

| Prop      | Type                                                            | Required | Description                                                                     |
| --------- | --------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------- |
| `forum`   | `{ assetId: string; optimoUrn: string; canonicalUrl?: string }` | yes      | Identifies the article the discussion belongs to.                               |
| `service` | `CommentsService`                                               | no       | Replaces the service from `createCommentsService`. Used by tests and Storybook. |

## How it gets onto an article page

`src/app/pages/ArticlePage/ArticleComments` decides whether to render the module, directly below the article body. All of these must be true:

- the `comments` toggle is enabled (local only for now),
- the article metadata has `includeComments` set,
- the article metadata has `locators.optimoUrn`,
- the page is canonical (not AMP, Lite or App).

It renders an empty `#comments` anchor first, and only loads and mounts `Comments` (`next/dynamic`, `ssr: false`) once that anchor is near the viewport, so articles that nobody scrolls to never pay for the comments code or requests.

## Participation

| Mode        | When                                                                  | What the reader can do                                          |
| ----------- | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| `readOnly`  | IDCTA is unavailable, the forum is closed, or the account check fails | Read and sort. A closed forum or failed account check says why. |
| `signedOut` | IDCTA is available but the reader is not signed in                    | Read. Prompted to sign in or register.                          |
| `ready`     | Signed in and the identity check succeeded                            | Post, reply and react.                                          |

Signed in readers who are banned are told so and cannot post.

## Services

`CommentsService` (`types.ts`) is the only seam to the backend. `createCommentsService` picks the implementation:

- **Local** (`SIMORGH_APP_ENV=local`) **and Storybook**: an in memory mock (`services/mock`) seeded with every kind of comment the UI has to handle.
- **Everywhere else**: an "unavailable" service whose methods reject with `CommentsUnavailableError`. The module then shows "Sorry, comments are temporarily unavailable" instead of the "View comments" button.

To enable comments in test or live, implement `CommentsService` and return it from `createCommentsService`:

- reads (comments, replies, counts, moderation status) come from the FABL comments module via the BFF,
- writes (comments, replies, reactions, forum creation, identity) go to the participation API,
- the `web` implementation to follow is `packages/website/containers/comments/services` in `bbc/web`,
- failures should be thrown as `CommentsServiceError` with the `errorCode` the UI understands (`DUPLICATE_SUBMISSION`, `VALIDATION_ERROR`, `PROFANITY_FOUND`, `RESOURCE_CLOSED`, `NOT_AUTHORISED_ERROR` when posting; `DUPLICATE_REACTION`, `NOT_AUTHORISED_ERROR` when reacting),
- no API keys belong in this repository.

The response shapes in `types.ts` are inferred from the `web` module and have not been checked against the live APIs.

## Trying it locally

1. Run `yarn dev` and open `http://www.local.bbc.com:7081/mundo/articles/ce4krqk1334o`. Its metadata has `includeComments` set and the toggle is on locally.
2. Scroll to the bottom of the article and press "View comments".

Full participation also needs a signed in IDCTA session (the account toggle, a service in `hindi|mundo|portuguese`, and access to the test network). Without that you will see the read only and signed out experiences. Storybook (`Components/Comments`) covers signed in and signed out without an account, plus these states: no comments, closed forum, pre moderated, banned reader, account error, slow requests, a load failure that recovers, and unavailable.

To see the comments in place on an article page, run `yarn storybook` and open `Pages/Article Page`, then "Article Page With Comments" (signed out) or "Article Page With Comments Signed In". Scroll to the end of the article: the comments load as they near the viewport.

The mock service reacts to what you type, so every outcome can be tried:

| Text contains                            | Result                                         |
| ---------------------------------------- | ---------------------------------------------- |
| `profanity`                              | Rejected as containing profanity               |
| `fail`                                   | Accepted, then reported as failing moderation  |
| `pending` (or any text if pre moderated) | Accepted, then reported as awaiting moderation |
| the same text as your previous post      | Rejected as a duplicate                        |

The mock also simulates another reader's comment arriving about 15 seconds after the comments are shown, which makes the "New comments" button appear.

## Behaviour worth knowing

- Comments render the HTML the service returns with `dangerouslySetInnerHTML`, so they rely on the backend sanitising user generated content.
- The interface text is English only (`translations.ts`, `lang="en-GB"`), as in `web`. `useCommentsTranslations` is the seam for adding service translations.
- The module section heading is an `h2`. Comments are `h3` and replies `h4`, whereas `web` uses `aria-level="2"` for both.
- Focus moves to the comments heading when the comments first appear, and to the first new comment or reply after loading more of them. Changes to the sort order and new comments being available are announced through a live region.
- Only one request runs at a time. A request that takes more than 5 seconds shows a warning, and one that takes more than 30 seconds fails.
- Plain elements with the shared typography mixins are used instead of `Heading` and `Text`.
- Distress messages are shown as plain text.

## Not yet included

Features of the `web` module that are not ported: the notable comments tab, jumping to a comment or thread view from a link (`PrevNextReplies`, `BackToFullDiscussion`, `ViewThread`), fake comments, Optimizely events, Reverb stats, the read only mode toggle, the children's theme, service specific translations, the header anchor link and the real backend. The sticky "New comments" button can be covered by the fixed navigation while it is showing.
