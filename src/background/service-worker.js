importScripts("../shared/classifier.js");

const GMAIL_ORIGINS = ["https://mail.google.com/*"];
const OUTLOOK_ORIGINS = ["https://outlook.live.com/*", "https://outlook.office.com/*"];
const CONTENT_SCRIPT_ID = "smart-email-sorter-content";
const CONTENT_SCRIPT_MATCHES = [...GMAIL_ORIGINS, ...OUTLOOK_ORIGINS];

const DEFAULT_SYNC_STATE = {
  gmailEnabled: false,
  outlookEnabled: false,
  settings: globalThis.SmartEmailSorter.DEFAULT_SETTINGS
};

chrome.runtime.onInstalled.addListener(async (details) => {
  const existing = await chrome.storage.sync.get(DEFAULT_SYNC_STATE);
  await chrome.storage.sync.set({
    ...DEFAULT_SYNC_STATE,
    ...existing,
    settings: globalThis.SmartEmailSorter.mergeSettings(existing.settings)
  });
  await registerContentScriptsForGrantedHosts();
  if (details.reason === "install") {
    await chrome.tabs.create({ url: chrome.runtime.getURL("src/onboarding/onboarding.html") });
  }
});

chrome.runtime.onStartup.addListener(registerContentScriptsForGrantedHosts);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender)
    .then(sendResponse)
    .catch((error) => sendResponse({ ok: false, error: error.message }));
  return true;
});

async function handleMessage(message, sender) {
  switch (message?.type) {
    case "GET_STATE":
      return { ok: true, state: await getState() };
    case "SYNC_GRANTED_PERMISSIONS":
      return syncGrantedPermissions();
    case "RUN_SORTER_ON_ACTIVE_TAB":
      return runSorterOnActiveTab();
    case "GET_SETTINGS":
      return { ok: true, settings: (await getState()).settings };
    case "SAVE_SETTINGS":
      return saveSettings(message.settings);
    case "CLASSIFY_MESSAGE":
      return {
        ok: true,
        result: globalThis.SmartEmailSorter.scoreMessage(message.message, (await getState()).settings)
      };
    case "CONTENT_READY":
      return { ok: true, settings: (await getState()).settings, tabId: sender.tab?.id };
    default:
      return { ok: false, error: "Unknown message type." };
  }
}

async function getState() {
  const syncState = await chrome.storage.sync.get(DEFAULT_SYNC_STATE);
  return {
    ...DEFAULT_SYNC_STATE,
    ...syncState,
    settings: globalThis.SmartEmailSorter.mergeSettings(syncState.settings)
  };
}

async function saveSettings(settings) {
  const nextSettings = globalThis.SmartEmailSorter.mergeSettings(settings);
  await chrome.storage.sync.set({ settings: nextSettings });
  await broadcastSettings(nextSettings);
  return { ok: true, settings: nextSettings };
}

async function registerContentScriptsForGrantedHosts() {
  const granted = await chrome.permissions.getAll();
  const allowedMatches = CONTENT_SCRIPT_MATCHES.filter((origin) => granted.origins?.includes(origin));
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [CONTENT_SCRIPT_ID] });

  if (!allowedMatches.length) {
    if (registered.length) {
      await chrome.scripting.unregisterContentScripts({ ids: [CONTENT_SCRIPT_ID] });
    }
    return;
  }

  if (registered.length) {
    await chrome.scripting.updateContentScripts([
      {
        id: CONTENT_SCRIPT_ID,
        matches: allowedMatches,
        js: ["src/shared/classifier.js", "src/content/mailContent.js"],
        runAt: "document_idle"
      }
    ]);
    return;
  }

  await chrome.scripting.registerContentScripts([
    {
      id: CONTENT_SCRIPT_ID,
      matches: allowedMatches,
      js: ["src/shared/classifier.js", "src/content/mailContent.js"],
      runAt: "document_idle"
    }
  ]);
}

async function syncGrantedPermissions() {
  const granted = await chrome.permissions.getAll();
  const gmailEnabled = GMAIL_ORIGINS.every((origin) => granted.origins?.includes(origin));
  const outlookEnabled = OUTLOOK_ORIGINS.every((origin) => granted.origins?.includes(origin));
  await chrome.storage.sync.set({ gmailEnabled, outlookEnabled });
  await registerContentScriptsForGrantedHosts();
  return { ok: true, state: await getState() };
}

async function runSorterOnActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !isMailUrl(tab.url || "")) {
    return { ok: false, error: "Open Gmail or Outlook, then run the sorter." };
  }

  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type: "RUN_CLASSIFICATION" });
    return response || { ok: true };
  } catch {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["src/shared/classifier.js", "src/content/mailContent.js"]
    });
    const response = await chrome.tabs.sendMessage(tab.id, { type: "RUN_CLASSIFICATION" });
    return response || { ok: true };
  }
}

async function broadcastSettings(settings) {
  const tabs = await chrome.tabs.query({ url: CONTENT_SCRIPT_MATCHES });
  await Promise.allSettled(
    tabs.map((tab) => chrome.tabs.sendMessage(tab.id, { type: "SETTINGS_UPDATED", settings }))
  );
}

function isMailUrl(url) {
  return /^https:\/\/mail\.google\.com\//.test(url)
    || /^https:\/\/outlook\.live\.com\//.test(url)
    || /^https:\/\/outlook\.office\.com\//.test(url);
}
