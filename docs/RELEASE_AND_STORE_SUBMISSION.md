# Release and Store Submission

## Build Release Package

Run:

```powershell
npm test
npm run validate
npm run package
npm run final-check
```

## Release Output

The upload package is:

```text
dist/smart-email-sorter-1.0.0.zip
```

The release checker writes:

```text
dist/SHA256SUMS.txt
dist/release-report.md
```

## Store Assets

Draft store assets are available in:

```text
store-assets/
```

Files:

- `screenshot-1280x800.png`
- `promo-440x280.png`

## Store Listing

Use:

```text
docs/store-listing.md
docs/store-dashboard-fields.json
```

These include:

- Extension name.
- Short description.
- Detailed description.
- Category.
- Permission justifications.
- Data-use declaration.
- Asset paths.

## Privacy Policy

Use:

```text
docs/privacy-policy.md
docs/privacy-policy.html
```

For public store submission, host the privacy policy at a public URL using your website, GitHub Pages, or another public hosting provider.

## Chrome Web Store

1. Open Chrome Web Store Developer Dashboard.
2. Create a new item.
3. Upload `dist/smart-email-sorter-1.0.0.zip`.
4. Fill listing details from `docs/store-dashboard-fields.json`.
5. Add screenshots and promotional assets.
6. Add privacy policy URL.
7. Submit for review.

## Microsoft Edge Add-ons

1. Open Microsoft Partner Center for Edge Add-ons.
2. Create a new extension submission.
3. Upload `dist/smart-email-sorter-1.0.0.zip`.
4. Fill listing details from the project docs.
5. Add screenshots and privacy policy URL.
6. Submit for certification.
