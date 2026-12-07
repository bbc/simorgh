As the team evaluating BBC Hindi AMA participation, I want to measure views of the gated form-access component and sign-in/register CTA interactions, so that we can understand how many audience members try to access the form without collecting unnecessary personal data.

Use existing Simorgh analytics conventions to record when the AMA form-access component is viewed, including when a signed-out audience member sees the sign-in gate, and when they activate a sign-in or registration CTA in approved UX. Agree event names, trigger conditions, counting semantics (component views or distinct users) and permitted properties before implementation. Do not collect BBC Account identifiers, credentials, question text or form responses; respect applicable consent requirements.

✅ Acceptance Criteria (BDD)
Form-access component views are recorded

GIVEN WS-3534: [2] Implement Hindi AMA form sign-in gating
Done
  is implemented and analytics tracking is approved with event names and properties

WHEN an audience member views the AMA form-access component, including the signed-out sign-in gate

THEN the approved component-view event is recorded using existing Simorgh conventions

Approved CTA events are recorded

GIVEN analytics tracking is approved

WHEN an audience member activates a sign-in or registration CTA

THEN the approved CTA event is recorded using existing Simorgh conventions

Ensure all FormScreen has analytics enabled 
 GIVEN analytics tracking is approved
WHEN an audience member sees the form and submits the form 
THEN the approved view and click events are recorded using existing Simorgh conventions

Unnecessary account or form data is not collected

GIVEN an AMA form-view or authentication CTA event is emitted

WHEN its event payload is inspected

THEN it contains no credentials, BBC Account identifiers, question text or form responses

Tracking is tested

GIVEN tracking has been approved and implemented

WHEN automated tests run

THEN they verify component-view, CTA and approved component-error triggers, consent handling and that prohibited fields are absent

Approved component errors are observable

GIVEN component error tracking has been approved

WHEN the AMA form-access component fails to render or initialise

THEN the approved error event is recorded using existing Simorgh conventions

AND its payload contains only approved diagnostic properties and no credentials, BBC Account identifiers, question text or form responses