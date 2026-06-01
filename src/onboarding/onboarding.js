const providerConfig = {
  gmail: {
    label: "Gmail",
    button: document.getElementById("gmailButton"),
    status: document.getElementById("gmailStatus"),
    stateKey: "gmailEnabled",
    origins: ["https://mail.google.com/*"]
  },
  outlook: {
    label: "Outlook",
    button: document.getElementById("outlookButton"),
    status: document.getElementById("outlookStatus"),
    stateKey: "outlookEnabled",
    origins: ["https://outlook.live.com/*", "https://outlook.office.com/*"]
  }
};

const message = document.getElementById("message");
const settingsButton = document.getElementById("settingsButton");
const privacyButton = document.getElementById("privacyButton");

document.addEventListener("DOMContentLoaded", init);
settingsButton.addEventListener("click", () => chrome.runtime.openOptionsPage());
privacyButton.addEventListener("click", () => chrome.tabs.create({ url: chrome.runtime.getURL("docs/privacy-policy.html") }));

Object.entries(providerConfig).forEach(([provider, config]) => {
  config.button.addEventListener("click", () => toggleProviderAccess(provider));
});

async function init() {
  const response = await sendMessage({ type: "SYNC_GRANTED_PERMISSIONS" });
  if (!response.ok) {
    setMessage(response.error);
    return;
  }
  renderState(response.state);
}

async function toggleProviderAccess(provider) {
  const config = providerConfig[provider];
  setBusy(true);
  const hasAccess = await chrome.permissions.contains({ origins: config.origins });

  if (hasAccess) {
    setMessage(`Removing ${config.label} access...`);
    await chrome.permissions.remove({ origins: config.origins });
  } else {
    setMessage(`Requesting ${config.label} access...`);
    const granted = await chrome.permissions.request({ origins: config.origins });
    if (!granted) {
      setBusy(false);
      setMessage("Permission was not granted.");
      return;
    }
  }

  const response = await sendMessage({ type: "SYNC_GRANTED_PERMISSIONS" });
  setBusy(false);
  if (!response.ok) {
    setMessage(response.error);
    return;
  }
  renderState(response.state);
  setMessage(`${config.label} access ${hasAccess ? "disabled" : "enabled"}.`);
}

function renderState(state) {
  Object.values(providerConfig).forEach((config) => {
    const enabled = Boolean(state[config.stateKey]);
    config.status.textContent = enabled ? "Site access granted" : "Off until you allow access";
    config.button.textContent = enabled ? `Disable ${config.label}` : `Enable ${config.label}`;
  });
}

function setBusy(isBusy) {
  Object.values(providerConfig).forEach((config) => {
    config.button.disabled = isBusy;
  });
}

function setMessage(text) {
  message.textContent = text || "";
}

function sendMessage(payload) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(payload, (response) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: chrome.runtime.lastError.message });
        return;
      }
      resolve(response || { ok: false, error: "No response from extension background." });
    });
  });
}
