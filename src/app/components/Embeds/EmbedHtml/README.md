# EmbedHtml

Renders supplied HTML in a responsive wrapper on canonical and AMP pages. It
renders nothing on Lite pages or when the HTML is empty. The 2024 US election
banner also requires the `electionBanner` toggle and has no side padding.

| Prop                | Type     | Description                                                  |
| ------------------- | -------- | ------------------------------------------------------------ |
| `embeddableContent` | `string` | Trusted HTML to render. This component does not sanitise it. |

```tsx
<EmbedHtml embeddableContent="<p>Example content</p>" />
<EmbedHtml embeddableContent='<p lang="ar" dir="rtl">مثال</p>' />
```

The wrapper uses equal left and right padding so it works in both directions,
including in Opera Mini. The supplied HTML is responsible for its own language,
semantics and accessibility. `clsx` combines the wrapper classes.
