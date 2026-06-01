# Architecture

## Overview

Smart Email Sorter is a Manifest V3 browser extension. It is structured around a background service worker, content scripts, shared classification logic, and extension UI pages.

## Main Components

### Manifest

File:

```text
manifest.json
```

Defines extension metadata, permissions, optional host permissions, popup entry point, background service worker, options page, and icons.

### Background Service Worker

File:

```text
src/background/service-worker.js
```

Responsibilities:

- Initializes default settings.
- Opens onboarding on first install.
- Synchronizes granted Gmail/Outlook host permissions.
- Dynamically registers content scripts only for granted providers.
- Runs the sorter on the active Gmail/Outlook tab when requested from the popup.
- Broadcasts updated settings to active mail tabs.

### Content Script

File:

```text
src/content/mailContent.js
```

Responsibilities:

- Detects Gmail or Outlook.
- Finds visible message rows.
- Extracts sender, subject, snippet, unread state, direct-message signals, and attachment state.
- Calls the shared classifier.
- Injects stable priority badges.
- Ignores its own injected DOM so labels do not flicker or reclassify based on badge text.

### Shared Classifier

File:

```text
src/shared/classifier.js
```

Responsibilities:

- Stores default settings.
- Normalizes user rules.
- Applies weighted classification rules.
- Returns priority, score, visual style, and explanation reasons.

### Popup UI

Files:

```text
src/popup/popup.html
src/popup/popup.css
src/popup/popup.js
```

Responsibilities:

- Enable or disable Gmail access.
- Enable or disable Outlook access.
- Run sorting on the current inbox.
- Show summary counts.
- Open settings, onboarding, and privacy pages.

### Options UI

Files:

```text
src/options/options.html
src/options/options.css
src/options/options.js
```

Responsibilities:

- Configure VIP senders.
- Configure critical, high, and low keyword lists.
- Toggle automatic classification.
- Restore default rules.
- Open provider-access management and privacy policy.

### Onboarding UI

Files:

```text
src/onboarding/onboarding.html
src/onboarding/onboarding.css
src/onboarding/onboarding.js
```

Responsibilities:

- Explain the extension.
- Let users grant or revoke Gmail/Outlook access.
- Link to settings and privacy policy.

## Data Flow

1. User grants Gmail or Outlook access.
2. Background service worker registers content scripts for the granted host.
3. Content script scans visible rows on Gmail/Outlook.
4. Content script extracts message row fields.
5. Classifier calculates priority.
6. Content script injects or updates a badge.
7. Popup receives summary counts after manual sorting.

## Permission Model

Install permissions:

- `activeTab`
- `scripting`
- `storage`

Optional host permissions:

- `https://mail.google.com/*`
- `https://outlook.live.com/*`
- `https://outlook.office.com/*`

The extension does not request broad install-time host permissions.
