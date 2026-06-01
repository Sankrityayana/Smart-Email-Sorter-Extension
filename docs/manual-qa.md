# Manual QA Script

Use this script before uploading a new store package.

## Local install

1. Open `chrome://extensions` or `edge://extensions`.
2. Enable Developer mode.
3. Load unpacked from `D:\linkedin\Email Sorter`.
4. Confirm the setup page opens on first install.
5. Confirm no Gmail or Outlook access is enabled by default.

## Gmail

1. Open Gmail.
2. Open the extension popup.
3. Enable Gmail access.
4. Reload Gmail.
5. Confirm visible message rows show Critical, High, Normal, or Low badges.
6. Change keyword settings and save.
7. Confirm visible badges update after running the popup action.
8. Disable Gmail access from the popup.
9. Reload Gmail and confirm badges no longer appear.

## Outlook

1. Open Outlook.com or Outlook Office web.
2. Open the extension popup.
3. Enable Outlook access.
4. Reload Outlook.
5. Confirm visible message rows show Critical, High, Normal, or Low badges.
6. Disable Outlook access from the popup.
7. Reload Outlook and confirm badges no longer appear.

## Accessibility and layout

1. Check popup at 100%, 125%, and 150% browser zoom.
2. Check onboarding and settings at desktop width and around 390 px width.
3. Confirm every button has visible text and focus indication.
4. Confirm privacy policy opens from popup, onboarding, and settings.
