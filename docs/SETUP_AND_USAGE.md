# Setup and Usage

## Local Installation

1. Open Chrome or Edge.
2. Navigate to:

```text
chrome://extensions
```

or:

```text
edge://extensions
```

3. Enable Developer mode.
4. Click **Load unpacked**.
5. Select the project folder:

```text
D:\linkedin\Email Sorter
```

6. The onboarding page opens on first install.

## Enable Gmail

1. Open the extension popup or onboarding page.
2. Click **Enable Gmail**.
3. Accept the browser site-access prompt.
4. Open or reload Gmail.
5. Click **Sort current inbox** from the popup if automatic classification has not run yet.

## Enable Outlook

1. Open the extension popup or onboarding page.
2. Click **Enable Outlook**.
3. Accept the browser site-access prompt.
4. Open or reload Outlook.com or Outlook Office Web.
5. Click **Sort current inbox** from the popup if needed.

## Disable Provider Access

The user can revoke Gmail or Outlook access from:

- Extension popup.
- Onboarding/setup page.

After disabling access, reload the mail page to remove active content-script behavior.

## Configure Sorting Rules

Open the options page and configure:

- VIP senders.
- Critical keywords.
- High-priority keywords.
- Low-priority keywords.
- Automatic classification.

Each list supports comma-separated or line-separated entries.

## Manual QA Fixture

The project includes a local fixture page:

```text
qa/mail-fixture.html
```

Use it as a structure reference for Gmail-like and Outlook-like row layouts.
