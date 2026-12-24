# Footer List

Renders a semantic list of footer links. Place it on the footer's dark
background.

| Prop               | Purpose                                                               |
| ------------------ | --------------------------------------------------------------------- |
| `elements`         | Link elements to render in order. Defaults to an empty array.         |
| `trustProjectLink` | Optional `{ text, href }` link that appears first and spans the list. |
| `extraLinks`       | Use one column through layout group 2 for the extra links list.       |

```tsx
<List elements={[<Link text="About the BBC" href="/about" />]} />
```

For RTL services, use the same API under the page's existing `dir="rtl"`.
Grid and multi-column layout follow the inherited direction.

The explicit `list` role keeps the unbulleted list identifiable to assistive
technology. Browsers without full Grid support retain the multi-column layout.
Conditional classes are composed with `clsx`.
