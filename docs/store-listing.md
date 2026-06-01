# Store Listing Draft

## Name

Smart Email Sorter

## Short description

Adds local priority badges to Gmail and Outlook inboxes after you grant site access.

## Detailed description

Smart Email Sorter helps you scan busy inboxes faster by adding local priority badges to visible Gmail and Outlook message rows.

The extension classifies messages into Critical, High, Normal, and Low using sender, subject, snippet, unread state, attachment indicators, VIP senders, and configurable keyword rules. Processing happens in your browser. Email row text is not sent to a server.

Features:

- Local priority badges for Gmail and Outlook web inboxes.
- User-granted site access for each provider.
- Reversible provider access from the popup or setup page.
- Custom VIP senders and keyword rules.
- No remote email-content processing.

## Category

Productivity

## Permission justifications

### activeTab

Used when the user clicks the popup action to run sorting on the currently open Gmail or Outlook tab.

### scripting

Used to inject the local classifier and badge renderer into Gmail or Outlook after the user grants provider access.

### storage

Used to save provider access state, auto-classify preference, VIP senders, and keyword rules.

### Optional host permissions

- `https://mail.google.com/*`: Required only when the user enables Gmail sorting.
- `https://outlook.live.com/*`: Required only when the user enables Outlook.com sorting.
- `https://outlook.office.com/*`: Required only when the user enables Outlook Office web sorting.

## Data use declaration

The extension reads visible email row text only to classify messages locally. It does not sell data, use data for advertising, or send email content to a remote server.

## Publisher submission fields

- Use `store-assets/screenshot-1280x800.png` and `store-assets/promo-440x280.png` as draft listing assets, then replace or supplement them with real Gmail/Outlook screenshots after manual QA.
- Add a real homepage/support URL in the store dashboard if available.
