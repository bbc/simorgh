# OnDemandImage

Square artwork for on-demand audio pages. Uses the service's default image alt
text when `alt` is omitted or null; an empty string is preserved. Lite renders
neither the image nor its container.

| Prop                 | Type           | Description                                    |
| -------------------- | -------------- | ---------------------------------------------- |
| imageUrl             | string         | Scheme-less image URL containing `$recipe`.    |
| alt                  | string or null | Image alt text; null uses the service default. |
| className            | string         | Additional class on the outer `div`.           |
| isPodcastEpisodePage | boolean        | Adds a 1200w source; defaults to false.        |

The component retains eager loading, square 256px dimensions and 128w, 256w and
480w WebP sources. Existing WebP suffixes are not duplicated.

The standalone container is hidden up to and including 359px (22.4375rem).
