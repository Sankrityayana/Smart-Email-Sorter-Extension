# Internal Message Flow

The extension uses Chrome extension messaging between UI pages, the background service worker, and content scripts.

## Popup to Background

### `SYNC_GRANTED_PERMISSIONS`

Synchronizes browser-granted host permissions with extension state.

### `RUN_SORTER_ON_ACTIVE_TAB`

Runs sorting on the currently active Gmail or Outlook tab.

## Options to Background

### `GET_STATE`

Loads current settings and provider access state.

### `SAVE_SETTINGS`

Stores updated VIP senders, keyword lists, and auto-classification preference.

## Content Script to Background

### `CONTENT_READY`

Sent when the content script loads. The background returns the current classifier settings.

## Background to Content Script

### `RUN_CLASSIFICATION`

Asks the content script to classify visible rows immediately.

### `SETTINGS_UPDATED`

Broadcasts new settings to active supported mail tabs.

## Classification Return Shape

The classifier returns:

```js
{
  priority: "critical" | "high" | "normal" | "low",
  label: "Critical",
  description: "Needs immediate action",
  color: "#dc2626",
  background: "#fef2f2",
  score: 86,
  reasons: ["security risk", "action required"]
}
```
