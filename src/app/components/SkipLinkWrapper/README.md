## Description

Wraps content with a keyboard-accessible skip link and a visually hidden,
focusable destination after the content.

## Props

| Prop | Type | Required | Description |
| ---- | ---- | -------- | ----------- |
| `endTextId` | `string` | Yes | ID shared by the link destination and the hidden end text. |
| `text` | `string` | Yes | Localised skip-link text; `%token%` placeholders are replaced using `terms`. |
| `endTextVisuallyHidden` | `string` | Yes | Localised text announced after the wrapped content. |
| `terms` | `Record<string, string>` | No | Values used to replace `%token%` placeholders in either text. |

The skip link is visually hidden until focused or active. Its destination is
placed after the wrapped children so activating the link moves navigation past
the content.
