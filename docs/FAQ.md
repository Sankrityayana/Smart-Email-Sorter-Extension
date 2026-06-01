# FAQ

## Does the extension read all emails?

No. It reads visible Gmail or Outlook row text in the browser after the user grants site access.

## Does it send email data to a server?

No. Classification runs locally in the browser.

## Does it use AI APIs?

No. The current implementation uses deterministic weighted rules, not remote AI APIs.

## Can users disable access?

Yes. Gmail and Outlook access can be disabled from the popup or onboarding page.

## Does it apply Gmail labels or Outlook categories?

No. The current version adds visual priority badges to visible rows. It does not modify mailbox data.

## Why use Manifest V3?

Manifest V3 is the current extension platform for Chrome and Edge. It supports service workers, permission minimization, and store-compatible packaging.

## What makes the classification more precise?

The classifier uses weighted phrase and word-boundary rules, category precedence, VIP senders, and reduced penalties for low-priority words when the email has strong work or urgent signals.
