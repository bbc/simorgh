# FauxHeadline

Media article pages use `FauxHeadline` to display the visible title as
`<strong>` rather than introducing a second heading. It renders fragments from
the first text block's first paragraph. If the fragment array is missing, it
renders nothing.

The component shares the media headline styles in `Heading` and reproduces the
legacy `GridItemLarge` layout: GEL margins at groups 0–3, the same responsive
grid column placement and spans, and a `margin-inline-start` offset for
browsers without CSS grid support. Browsers that support neither grid nor
logical properties (for example Opera Mini) get no offset at groups 4 and 5.
