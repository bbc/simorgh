import { PageTypes, Services } from '#app/models/types/global';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';

export const STICKY_NAVIGATION_EXPERIMENT = 'newswb_ws_sticky_navigation';
export const STICKY_NAVIGATION_TREATMENT = 'sticky_navigation_variant';
export const NAVIGATION_TRACKING_COMPONENT = 'navigation';

// Supported page types must also provide a sticky navigation anchor
export const STICKY_NAV_PAGE_TYPES: readonly PageTypes[] = [ARTICLE_PAGE];

// The two-tier bar is roughly 88px tall. Requiring at least this much
// viewport height keeps it under about a fifth of the screen, and has the
// side effect of switching the feature off beyond roughly 200% zoom, where a
// fixed bar would cover too much of the content it overlays.
export const STICKY_MIN_VIEWPORT_HEIGHT = 450;

// Once the sticky navigation is showing, the user has to scroll back up this
// much further past its entry point before it disappears again. Without this
// gap, scrolling up just enough to reveal the bar and then moving the mouse
// towards it can hide it out from under the cursor.
export const STICKY_NAV_EXIT_BUFFER_PX = 500;

// Require a deliberate downward scroll before hiding the bar so small,
// accidental direction changes do not make it jump in and out of view.
export const STICKY_NAV_HIDE_SCROLL_DISTANCE_PX = 24;

// How long the bar takes to slide in and out. Shared between the JavaScript
// animation lifecycle and the CSS transition declared on `stickyContainer`,
// so the two can never drift out of step.
export const STICKY_TRANSITION_DURATION_MS = 400;

export const FOCUSABLE_ITEMS_SELECTOR = 'a[href], button:not([disabled])';

// Everything inside the bar that can take focus. As well as the links and
// buttons above, this covers the scrollable rows themselves: they are
// overflow containers, which browsers make keyboard-focusable in their own
// right so they can be scrolled with the arrow keys, so they take focus even
// though they are neither a link nor a button.
export const STICKY_NAV_TAB_STOP_SELECTOR = `${FOCUSABLE_ITEMS_SELECTOR}, [data-e2e^="scrollable-nav"]`;

// Where the bar may start appearing: the first element a page marks with
// `data-sticky-nav-anchor` inside `main`. Without one the bar never pins.
// Only article body paragraphs set it today.
export const STICKY_NAV_ARTICLE_START_SELECTOR =
  'main [data-sticky-nav-anchor]';

// Only used to decide when to activate the experiment, which happens once the
// reader scrolls past the first figure image. It isn't scoped to articles, so
// any other supported page type with a figure in `main` would activate there
// rather than at the anchor.
export const STICKY_NAV_ARTICLE_IMAGE_SELECTOR = 'main figure img';

const SERVICES_WITH_NEW_NAV: Services[] = [
  'afaanoromoo',
  'afrique',
  'amharic',
  'arabic',
  'azeri',
  'bengali',
  'burmese',
  'dari',
  'gahuza',
  'gujarati',
  'hausa',
  'hindi',
  'igbo',
  'indonesia',
  'japanese',
  'korean',
  'kyrgyz',
  'magyarul',
  'marathi',
  'mundo',
  'nepali',
  'pashto',
  'persian',
  'pidgin',
  'polska',
  'portuguese',
  'punjabi',
  'romania',
  'russian',
  'serbian',
  'sinhala',
  'somali',
  'swahili',
  'tamil',
  'telugu',
  'thai',
  'tigrinya',
  'turkce',
  'ukchina',
  'ukrainian',
  'urdu',
  'uzbek',
  'vietnamese',
  'yoruba',
  'zhongwen',
] as const;

export default SERVICES_WITH_NEW_NAV;
