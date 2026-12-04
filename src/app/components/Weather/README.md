# Weather

A lightweight World Service forecast spike using SCSS Modules and small SVG
weather icons, with no background photography or location search.

## Forecast layout

The PS Weather-inspired layout uses a flat blue location header, a horizontally
scrollable day selector, high/low temperatures and a single hourly forecast
panel. The first day is selected immediately. Selecting another day updates the
hourly panel without fetching again, and changing location resets the selection.
Day buttons support native keyboard activation and expose their selected state.
Both forecast strips can be scrolled with touch, keyboard or a pointer.

Hourly columns show conditions, temperature, rain probability and available wind
information. Sunrise and sunset are displayed when supplied by the broker. Times
are local to the forecast location. The layout supports RTL services and dark UI
without additional image assets, animation libraries or background photography.

## Routes

- `/{service}/weather/forecast/` uses `weather.defaultLocation` in that service's
  configuration. Every configured service has a default location and a localised
  weather heading.
- `/{service}/weather/forecast/{locationId}` is a shareable location forecast,
  rendered on the server. An explicit URL always takes precedence over a saved
  preference.
- The spike's old `/{service}/weather` route redirects to the forecast route.

The browser restores a saved preference on the generic route. "Use my location"
asks for permission, resolves coordinates to a BBC location ID, and adds a
shareable URL to browser history using Next.js shallow routing. Back and Forward
select the corresponding forecast without a full reload. Restoring a saved
preference replaces the current history entry instead.

Defaults use major cities for each service's audience. New location IDs were
looked up using the locator's importance-ordered international search and the
first result in the intended country, rather than the first result worldwide.
UK-focused services retain UK cities; Punjabi uses Ludhiana for its
Gurmukhi-reading audience, and UK China uses London rather than Shanghai.
Script variants share a city's ID but use the appropriate script for the
weather heading. The route selects the service's configured default variant.

Only the location ID is saved in `bbc-weather-user-location`; precise coordinates
are sent to the locator solely for lookup and are never persisted. Preferences
from the old spike are rewritten to remove coordinates. Unavailable storage does
not prevent viewing a forecast. Superseded forecast requests are cancelled and
ignored, so they cannot overwrite a more recent location.

## Configuration and local development

Each `envConfig/*.env` file declares the public
`SIMORGH_WEATHER_LOCATOR_URL` and `SIMORGH_WEATHER_LOCATOR_API_KEY`. These are
exposed through `getEnvConfig`, not embedded in the component.

Local/test/preview use the test locator; live uses the production locator.
**The live key is currently the test key as a temporary placeholder and must be
replaced with a production-authorised key before live geolocation will work.**
Default and explicit-location forecasts do not require the locator key.

Use `yarn --cwd ws-nextjs-app dev-https` and visit
`https://www.localhost.bbc.com:7081/mundo/weather/forecast/` for local geolocation.
The HTTPS setup also points static assets at this host. The locator allows BBC
origins, not plain `localhost`, via CORS. Geolocation requires a secure context
and browser permission; permission denial, lookup failures and forecast failures
show explicit errors. Trust the local development certificate before requesting
geolocation.

Local standalone builds also copy images and fonts into their public directory;
non-local builds continue to use CDN-hosted static assets.

## Component API

`locationId` is required. Optional props are `datetimeLocale`, `className`,
`initialWeatherData`, `useSavedLocation`, and
`onLocationChange(locationId, replace)`. The page owns history changes; the
component owns fetching, cancellation, day selection and location preferences.
The server provides initial forecast data, avoiding a duplicate hydration fetch.

## Remaining spike limitations

The forecast broker currently supplies English condition descriptions and the
interaction/error copy is English. Service titles and dates are localised.
Editorially approved translations, production locator provisioning and sitemap
generation remain separate launch work.
