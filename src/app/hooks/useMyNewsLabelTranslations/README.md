# Brasil My BBC label experiment

The server-side experiment `newswb_ws_brasil_my_bbc_label` uses `control`
and `my_bbc_label` variations. On canonical Brasil pages, the variant changes
the existing My News navigation label, page heading and Follow and Save tooltip
links. The navigation destination and control copy are unchanged. Copy is
subject to Editorial / UX approval.

The existing tracking hooks send these Optimizely events for assigned users:

- `brasil-my-news-masthead-views`: the masthead navigation row containing the
  My News link was reported as intersecting for one second by the shared view
  tracker. Its 50% observer notification threshold does not enforce a minimum
  visible-area ratio.
- `brasil-my-news-masthead-clicks`: the My News navigation link was clicked.

The corresponding Piano events carry the existing service and account-state
tracking context. The click event includes repeated clicks; neither event alone
is the requested unique-user CTR. A click can occur before the one-second view
event, so simply dividing event counts, or using all experiment activations as
the denominator, does not establish that CTR. Data / Analytics must agree the
exposure definition and validate deduplication and attribution of exposed
clickers. The baseline, sample size, traffic exposure and decision rule also
remain to be agreed. Do not use page views as the primary CTR metric.

The navigation experiment does not run on AMP, Lite or app pages. Assignment
and upstream experiment-header configuration must be verified in the target
environment before launch.
