## Description

Renders the headline text from the first nested text block as a visually hidden
level-one heading. It returns nothing when that text is missing or empty.

The heading keeps the `content` id and `tabIndex="-1"` used by the page skip
link. Its visual hiding is provided by the shared `VisuallyHiddenText`
component.
