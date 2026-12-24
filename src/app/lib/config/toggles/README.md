# How Feature Toggles Work

Feature toggles in Simorgh are fetched on the server side (or client side).

The `getInitialData` fetch returns the toggle configurations from the BBC toggles API via the `toggleContextProvider` which passes the state of the toggles to the `useToggle` hook in Simorgh. The toggle configurations from the BBC toggles API are set as remote toggles in iSite.

Local toggle configs are global and configured for the application environment, whereas remote toggles in iSite are configured to be service specific.

Simorgh has 3 toggle config files for `test`, `local` and `live` environments. Remote toggles on iSite also take precendence over local toggles when the toggle response is fetched:

https://github.com/bbc/simorgh/blob/latest/src/app/lib/utilities/fetchToggles/index.ts#L48-L54

If a toggle is not configured in iSite or in the local toggle configs deployed with Simorgh, then the toggle value will default to false.

> [!WARNING]  
> There are some cases where a toggle **is** configured in iSite (an entry is present in iSite) but may not have values configured. The fetched response overwrites the local config file via destructuring (see [`fetchToggles()`](https://github.com/bbc/simorgh/blob/latest/src/app/lib/utilities/fetchToggles/index.ts#L83-L85) ). However if no value is configured, the local config file values will be used.
> E.g. The `adsNonce` toggle is a valid toggle on iSite with valid entries as of 28/11/2025. This toggle affects services listed as entries on iSite, but for services **not** present as entries there, the local config files will be used. This caused issues before as all config files set this value as `true`. See https://github.com/bbc/simorgh/pull/13338 for more details.

Feature toggles can be found in `src/app/lib/config/toggles`

## Viewing the toggles response

The toggles response can be viewed here (for test, live). The `Origin` header must also be set.

## Fetching toggles locally

By default, fetching toggles from iSite is not enabled on the local environment - it will just use the default values from the [localConfig file](https://github.com/bbc/simorgh/blob/latest/src/app/lib/config/toggles/localConfig.js). Note that this file is **not** service aware - it will set the same value for all services.

In cases where the toggles response needs to be tested/validated, the following commands can be run from `ws-nextjs-app`.

For toggles from **Test iSite**:

```
yarn dev:toggles:test
```

For toggles from **Live iSite**:

```
yarn dev:toggles:live
```

Both commands enable remote toggle fetching (`FETCH_TOGGLES=true`) and set the `ctx-service-env` header (via `TOGGLES_SERVICE_ENV`) so you can switch environments without a rebuild. When fetching toggles locally the response cache is bypassed, so every request re-fetches the latest toggles from the endpoint. Hot reloading continues to work with these commands.

> [!NOTE]
> These commands set the environment variables inline, so there is no need to edit `local.env`.

# Simorgh Application Toggles

| Toggle Name             | Description                                                                         | Toggle Value                                                             | Example                                                   |
| ----------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------- |
| `account`               | Enable Account functionality and IDCTA config fetching                              | Pipe-separated list of services (local env) to enable account for        | enabled: true, value: `hindi\|hausa`                      |
| `ads`                   | Display Advertisements on Front Pages                                               |                                                                          |                                                           |
| `articleLiteSiteLink`   | Display the link to the lite site on Article pages                                  |                                                                          |                                                           |
| `articlePortraitVideo`  | Display portrait video carousel on Article pages                                    |                                                                          |                                                           |
| `clientSideOjs`         | Enable client-side article onward journeys via viewport fetch                       |                                                                          |                                                           |
| `comscoreAnalytics`     | Capture Comscore Analytics                                                          |                                                                          |                                                           |
| `enableFetchingToggles` | Enable fetching toggle values from remote Toggles Config API for specified services |                                                                          |                                                           |
| `eventTracking`         | Enable event tracking across the app                                                |                                                                          |                                                           |
| `homePageRadioSchedule` | Display Radio Schedule on Home Pages                                                | The section of the front page to display the schedule component          | `Features`, `Verticals`, `Section 1`, `Interactivity`     |
| `include`               | Display Include on Story (STY) Pages                                                |                                                                          |                                                           |
| `liveRadioSchedule`     | Display Radio Schedule on Live Radio Pages                                          |                                                                          |                                                           |
| `mostRead`              | Display Most Read                                                                   |                                                                          |                                                           |
| `mostPopularMedia`      | Display Most Popular Media (Most Watched) component on Media Asset (MAP) Pages      | Number of most popular media items to display (integer between 1 and 20) | 10                                                        |
| `nextJsImageAdapter`    | Render canonical promo images with the Next.js Image adapter                        |                                                                          |                                                           |
| `nielsenAnalytics`      | Capture Nielsen Analytics in Australia on AMP pages                                 |                                                                          |                                                           |
| `preloadLeadImage`      | Display preload image tag on Story (STY) Pages                                      |                                                                          |                                                           |
| `preroll`               | Display Preroll Advertisements on Media Asset (MAP) Pages                           |                                                                          |                                                           |
| `renderMarkDown`        | Serve article URLs ending in `.md` as Markdown; disabled requests return 404        | No value; controlled by `enabled` for each service                       | enabled: true                                             |
| `scriptLink`            | Display Script Switching link for services with variants                            |                                                                          |                                                           |
| `stickyNavigation`      | Enables sticky navigation on eligible pages.                                        |                                                                          |                                                           |
| `variantCookie`         | Set variant cookie for services with variants                                       |                                                                          |                                                           |
| `adsNonce`              | Serve the nonce-based CSP tier. "enabled" switches the service on                   | Comma-separated ISO country codes. Empty value means all countries.      | enabled: true, value: 'es,mx' or enabled: true, value: '' |
| `relaxedCsp`            | Serve the relaxed CSP tier. "enabled" switches the service on                       | Comma-separated ISO country codes. Empty value means all countries.      | enabled: true, value: 'in' or enabled: true, value: ''    |

> [!NOTE]
> CSP tier precedence is `nonce` → `relaxed` → `strict`.
>
> - If both `adsNonce` and `relaxedCsp` match the request country, `nonce` is applied.
> - If neither matches, the request falls back to `strict` CSP.
> - AMP and Lite pages always use `strict` CSP.

## Article onward journey rollout

`clientSideOjs` defaults to enabled in local and test environments and disabled in live. Use per-service iSite overrides to roll out or roll back the feature.

When enabled, canonical article pages fetch onward journeys client-side as their placeholders approach the viewport. Eligible AMP articles fetch Top Stories, Features, Latest Media and generated mid-article recommendations client-side using AMP components. AMP lists may offer a show-more button when their content cannot expand automatically. Eligible Lite articles fetch their displayed journeys on page load using XMLHttpRequest, including browsers without IntersectionObserver.

When disabled or missing from the resolved toggles, these journeys retain their existing server-rendered behavior. When enabled on Lite, journeys are not shown if JavaScript or the request fails. App pages are unaffected. The existing AMP Most Read component fetches its data independently of this toggle.

The server and client use the same resolved toggle state for each page response. Changes take effect on subsequent page requests after the existing toggle and page caches refresh; they do not change pages already open in a browser.

## Default Toggle (Fallback) Values

[Local Environment](localConfig.js)

[Test Environment](testConfig.js)

[Live Environment](liveConfig.js)
