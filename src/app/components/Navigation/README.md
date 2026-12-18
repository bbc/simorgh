## Description

This component renders a the navigation bar which comprises of two tiers, the primary being three categories and the secondary being links to topics.

While the navigation is sticky, its links, menu button and scrollable rows stay
out of the page's normal tab order. Only links inside an explicitly opened
dropdown receive `tabindex="0"`. When the bar returns to its original position,
the temporary tabindex attributes are removed so normal navigation is restored.

## Props

| Name                      | type                                                          | Description                                               |
| ------------------------- | ------------------------------------------------------------- | --------------------------------------------------------- |
| navItems                  | Navigation[]                                                  | Array of Navigation items to display within the component |
| propsForTopBarOJComponent | { blocks?: TopStoryItem[]; livePage?: LivePagePromo \| null } | Optional Top Stories items and live promo for the top bar |

## How to use

Import and use the component in your page or story:

```tsx
import Navigation from './Navigation';
```

```tsx
<NavigationComponent
  navItems={navItems}
  propsForTopBarOJComponent={propsForTopBarOJComponent}
/>
```

## Sticky navigation

When the `stickyNavigation` feature toggle is enabled, the navigation is re-pinned to the top of the viewport on supported pages when the reader scrolls back up through the page. The page types it applies to are listed in `STICKY_NAV_PAGE_TYPES` in `config.ts`. It is off on Lite, when the reader prefers reduced motion, and outside viewports 300–1007px wide and at least 450px tall (short landscape screens are also excluded). See `STICKY_MEDIA_QUERIES` in `useStickyEligibility.ts`.

### How it is organised

| File                        | Responsibility                                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.tsx`                 | Renders the appropriate navigation implementation and configures navigation tracking.                                                                  |
| `index.canonical.tsx`       | Renders the standard and sticky navigation and wires up `useStickyNavigation`.                                                                         |
| `useStickyNavigation.ts`    | Feature toggle gating, scroll listeners, measurements and the animation phase (`idle`, `painting`, `offScreen`, `onScreen`). Composes the hooks below. |
| `stickyScrollDecision.ts`   | Pure rules for whether the bar is pinned and visible, plus the scroll-cause state that separates focus-driven scrolls from the reader's own.           |
| `stickyScrollInput.ts`      | Pure predicates that decide whether a key, wheel or touch gesture counts as the reader deliberately scrolling.                                         |
| `useStickyEligibility.ts`   | Whether the viewport qualifies (media queries); closes the dropdown if it stops qualifying.                                                            |
| `useStickyAccessibility.ts` | Scroll padding, keeping focused content clear of the bar, and the bar's tab stops.                                                                     |

### The anchor

The bar only starts appearing at the first element marked with `data-sticky-nav-anchor` inside `main` (`STICKY_NAV_ARTICLE_START_SELECTOR`). Without one it never pins. Article body paragraphs set it through `isArticleBody`.

### Invariants to preserve

- **The focus-navigation latch has no timer.** VoiceOver can scroll long after the last focus event, so only deliberate input releases it. Missing an input leaves the bar hidden; a timer could sweep it away from someone using it.
- **Keep both visibility records.** `previous.isVisible` is the last decision, and `isOnScreen` is the bar's current rendered animation phase (`onScreen`), not a measured position. The gap between them lets a late focus report rescue a bar that was just told to hide (Safari).
- **The bar never slides away when it reconnects.** When reconnecting with the canonical navigation, the bar returns directly to the document flow to avoid visual flickering. The slide-out animation is only used when downward scrolling hides the bar.
- **A bar holding focus is never made `inert` when it unpins.** It is retired from fixed positioning in place instead of sliding away. A deliberate downward scroll can still slide a pinned bar away while it holds focus.
- **The sticky bar is deliberately excluded from the Tab order while visible.** Keyboard users access the navigation in its normal document position. Only open dropdown links receive an explicit `tabindex="0"` to accommodate Safari's keyboard navigation settings. All other tab stops receive `tabindex="-1"`. Opening the dropdown moves focus to the menu button, allowing keyboard navigation within the dropdown and Escape to return focus to the button.
- **Effect and listener order matter.** The hooks are called in the order eligibility, scroll, phase, accessibility. The capture-phase `keydown` handler must run before the dropdown's own, and the bubble-phase one after controls can `preventDefault()`.
- **`useLatestRef` timing matters.** It deliberately syncs in a passive effect, so its ref can hold the previous value until the render that produced the new one has run its effects. `isOnScreen` relies on that, so anything replacing it must preserve the timing.

### Supporting another page type

1. Mark the start of the page's body with `data-sticky-nav-anchor`, inside `main`.
2. Add the page type to `STICKY_NAV_PAGE_TYPES` to make it eligible for sticky navigation.
3. Keep the two navigation trees in `index.canonical.tsx` in step, including anything rendered alongside the bar.
4. Add the page type to the tests in `index.canonical.test.tsx`. Verify that sticky navigation works on the newly supported page type and remains disabled on unsupported pages.
