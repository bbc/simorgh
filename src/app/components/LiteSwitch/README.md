# Description

Renders a link that switches the user between the lite (text-only) and full versions of the current page.

When viewing the lite version, the link points back to the canonical page and reads "Full Version" (or the service's translated equivalent). When viewing the full version, the link points to the `.lite` variant of the canonical page and reads "Text-only Site".

This component takes no props. It reads `canonicalLink` and `isLite` from `RequestContext`, and the `liteSite.switch` translations from `ServiceContext`.
