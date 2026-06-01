# Testing

## Automated Tests

Run:

```powershell
npm test
```

The tests cover:

- Critical classification.
- Low-priority newsletter classification.
- Security/payment alert handling.
- Direct urgent work messages.
- False-positive prevention for terms like `sale` inside `Salesforce`.
- Promotional webinar classification.
- Normal receipt classification.
- Settings normalization.
- Manifest permission constraints.
- Manifest referenced runtime files.

## Validation

Run:

```powershell
npm run validate
```

The validator checks:

- Manifest version.
- Manifest metadata.
- Narrow install permissions.
- Optional host permissions.
- Required files.
- JavaScript syntax.
- Classifier smoke tests.
- No remote fetch behavior in content scripts.
- No OAuth launch flow in the store-ready build.
- No unfinished release text in key docs.

## Packaging

Run:

```powershell
npm run package
```

This creates:

```text
dist/smart-email-sorter-1.0.0.zip
```

## Final Package Check

Run:

```powershell
npm run final-check
```

The final checker verifies:

- Required runtime files are inside the zip.
- Developer-only files are excluded.
- Privacy policy is packaged.
- Packaged privacy policy has no unfinished release text.
- SHA-256 checksum is generated.
- Release report is generated.

## Manual QA

Manual QA instructions are in:

```text
docs/manual-qa.md
```
