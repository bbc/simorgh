# OnDemandImage

Square artwork for on-demand audio pages. Uses the service's default image alt
text unless `alt` is a string, including an empty or boxed string. Lite renders
neither the image nor its container.

| Prop                 | Type    | Description                                                |
| -------------------- | ------- | ---------------------------------------------------------- |
| imageUrl             | string  | Scheme-less image URL containing `$recipe`.                |
| alt                  | unknown | Explicit string alt; other values use the service default. |
| className            | string  | Additional class on the outer `div`.                       |
| isPodcastEpisodePage | boolean | Adds a 1200w source; defaults to false.                    |

The component retains eager loading, square 256px dimensions and 128w, 256w and
480w WebP sources. Existing WebP suffixes are not duplicated.

The standalone container is hidden up to and including 359px (22.4375rem).
`OnDemandAudioLayout.module.scss` owns the page-specific flex and margin override:
its element-qualified selector shows artwork from 359px inclusive, preserving
the existing cascade at that exact boundary. Logical end padding follows the
service direction. The layout uses explicit flex longhands to retain a zero-length
basis through CSS processing. It deliberately continues to pass the podcast
episode flag on every on-demand audio page.

The live consumer has no AMP route; the shared Image component's AMP rendering
is retained without adding page support.
