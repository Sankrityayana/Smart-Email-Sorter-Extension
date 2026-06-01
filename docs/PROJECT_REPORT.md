# Project Report

## Project Name

Smart Email Sorter Extension

## Objective

The goal of this project is to help users prioritize Gmail and Outlook inbox messages without sending email data to external servers. The extension reads visible inbox row information in the browser and adds local priority badges so users can focus on urgent and important messages first.

## Problem Statement

Email inboxes often mix urgent work, routine updates, automated alerts, promotional messages, newsletters, receipts, and social notifications. Users need a quick way to identify which visible messages require immediate attention.

## Solution

Smart Email Sorter classifies visible Gmail and Outlook rows into four priority levels:

- Critical
- High
- Normal
- Low

The classification engine uses weighted rules and user settings, including VIP senders and keyword lists. The extension inserts non-invasive badges into the supported mail clients after the user grants provider-specific site access.

## Key Features

- Gmail and Outlook web support.
- Local priority classification.
- Priority badges on visible inbox rows.
- User-controlled provider permissions.
- Reversible Gmail and Outlook access.
- Popup action for manual sorting.
- Auto-classification setting.
- Options page for VIP senders and keyword rules.
- Onboarding page for first-run setup.
- Privacy policy page.
- Automated tests.
- Extension validation script.
- Runtime packaging script.
- Final package integrity checker.
- Store listing and dashboard field documentation.

## Privacy Summary

The extension does not send email content to remote servers. Classification happens locally in the browser using visible row text. Gmail and Outlook site access is optional and requested only after explicit user action.

## Final Deliverable

The final runtime package is:

```text
dist/smart-email-sorter-1.0.0.zip
```

## Verification

The project includes automated checks:

```powershell
npm test
npm run validate
npm run package
npm run final-check
```

The latest implementation includes regression coverage for classification accuracy, manifest permission constraints, and store-package integrity.
