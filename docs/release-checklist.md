# Release Checklist

## Code

- Manifest parses as JSON.
- Manifest references point to existing files.
- JavaScript files pass syntax checks.
- `npm test` passes.
- `npm run validate` passes.
- `npm run final-check` passes after packaging.
- No broad host permissions are requested at install time.
- Provider permissions can be enabled and disabled from extension UI.
- Extension has no remote code or external scripts.

## Manual QA

- Load unpacked extension in Chrome or Edge.
- Confirm onboarding opens only on first install.
- Enable Gmail access and verify badges appear on visible Gmail rows.
- Disable Gmail access and verify the content script no longer runs after reload.
- Enable Outlook access and verify badges appear on visible Outlook rows.
- Disable Outlook access and verify the content script no longer runs after reload.
- Change VIP/keyword settings and verify badges update.
- Test popup at 100%, 125%, and 150% browser zoom.
- Test options and onboarding at desktop and narrow widths.

## Store Submission

- Host the privacy policy at a public URL for Chrome Web Store and Edge Add-ons listing.
- Capture final screenshots from the real extension UI.
- Draft assets are available in `store-assets/`.
- Use the permission justifications from `docs/store-listing.md`.
- Use the structured fields from `docs/store-dashboard-fields.json`.
- Upload the package from `dist/smart-email-sorter-1.0.0.zip`.
