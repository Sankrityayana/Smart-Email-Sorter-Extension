# Smart Email Sorter Extension

Smart Email Sorter is a privacy-first Manifest V3 browser extension that locally classifies visible Gmail and Outlook inbox rows into priority levels.

## What It Does

The extension adds a small badge beside supported email rows:

- Critical
- High
- Normal
- Low

Classification runs locally in the browser using visible row data such as sender, subject, snippet, unread state, attachment indicators, VIP senders, and weighted keyword rules.

## Supported Mail Clients

- Gmail: `https://mail.google.com/*`
- Outlook.com: `https://outlook.live.com/*`
- Outlook Office Web: `https://outlook.office.com/*`

## Privacy-First Design

Smart Email Sorter does not send email content to a server. It does not sell user data, use email content for ads, or load remote scripts.

The extension requests mail-site access only after the user enables Gmail or Outlook from the extension UI. Users can disable provider access at any time.

## Tech Stack

- JavaScript
- Chrome Extension Manifest V3
- HTML
- CSS
- Node.js test runner
- PowerShell packaging scripts

## Project Structure

```text
manifest.json
package.json
README.md

src/background/service-worker.js
src/content/mailContent.js
src/shared/classifier.js

src/popup/
src/options/
src/onboarding/

docs/
icons/
qa/
scripts/
store-assets/
tests/
dist/
```

## Install Locally

1. Open Chrome or Edge.
2. Go to `chrome://extensions` or `edge://extensions`.
3. Enable Developer mode.
4. Click **Load unpacked**.
5. Select the project folder.
6. Open the extension setup page or popup.
7. Enable Gmail and/or Outlook access.
8. Reload Gmail/Outlook and run the sorter.

## Development Commands

Run automated tests:

```powershell
npm test
```

Validate extension structure:

```powershell
npm run validate
```

Create the runtime zip package:

```powershell
npm run package
```

Run final package verification:

```powershell
npm run final-check
```

## Final Package

The store-ready package is generated at:

```text
dist/smart-email-sorter-1.0.0.zip
```

The final check writes:

```text
dist/SHA256SUMS.txt
dist/release-report.md
```

## Documentation

Detailed documentation is available in the `docs/` folder:

- `docs/PROJECT_REPORT.md`
- `docs/ARCHITECTURE.md`
- `docs/SETUP_AND_USAGE.md`
- `docs/CLASSIFICATION_ENGINE.md`
- `docs/PRIVACY_AND_SECURITY.md`
- `docs/TESTING.md`
- `docs/RELEASE_AND_STORE_SUBMISSION.md`
- `docs/manual-qa.md`
- `docs/privacy-policy.md`
- `docs/store-listing.md`

## Current Status

The extension is complete as a local store-ready package. Publishing still requires a Chrome Web Store or Microsoft Edge Add-ons developer account.
