## Description

This component renders a the navigation bar which comprises of two tiers, the primary being three categories and the secondary being links to topics.

While the navigation is sticky, its links, menu button and scrollable rows stay
out of the page's normal tab order. Only links inside an explicitly opened
dropdown receive `tabindex="0"`. When the bar returns to its original position,
the temporary tabindex attributes are removed so normal navigation is restored.

## Props

| Name                      | type                        | Description                                               |
| ------------------------- | --------------------------- | --------------------------------------------------------- |
| navItems                  | Navigation[]                | Array of Navigation items to display within the component |
| propsForTopBarOJComponent | { blocks?: TopStoryItem[] } | Optional object with blocks to display TopStoryItem       |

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
