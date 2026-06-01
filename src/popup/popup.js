const providerConfig = {
  gmail: {
    button: document.getElementById("gmailButton"),
    status: document.getElementById("gmailStatus"),
    stateKey: "gmailEnabled",
    origins: ["https://mail.google.com/*"]
  },
  outlook: {
    button: document.getElementById("outlookButton"),
    status: document.getElementById("outlookStatus"),
    stateKey: "outlookEnabled",
    origins: ["https://outlook.live.com/*", "https://outlook.office.com/*"]
  }
};

const statusText = document.getElementById("statusText");
const message = document.getElementById("message");
const runButton = document.getElementById("runButton");
const optionsButton = document.getElementById("optionsButton");
const onboardingButton = document.getElementById("onboardingButton");
const privacyButton = document.getElementById("privacyButton");

document.addEventListener("DOMContentLoaded", init);
runButton.addEventListener("click", runSorter);
optionsButton.addEventListener("click", () => chrome.runtime.openOptionsPage());
onboardingButton.addEventListener("click", () => chrome.tabs.create({ url: chrome.runtime.getURL("src/onboarding/onboarding.html") }));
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
    setMessage(`Removing ${provider === "gmail" ? "Gmail" : "Outlook"} access...`);
    await chrome.permissions.remove({ origins: config.origins });
  } else {
    setMessage(`Requesting ${provider === "gmail" ? "Gmail" : "Outlook"} permission...`);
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
  setMessage(`${provider === "gmail" ? "Gmail" : "Outlook"} access ${hasAccess ? "disabled" : "enabled"}.`);
}

async function runSorter() {
  setBusy(true);
  setMessage("Sorting visible messages...");
  const response = await sendMessage({ type: "RUN_SORTER_ON_ACTIVE_TAB" });
  setBusy(false);

  if (!response.ok) {
    setMessage(response.error);
    return;
  }

  renderCounts(response.counts || {});
  setMessage(`Sorted ${response.counts?.total || 0} visible messages.`);
}

function renderState(state) {
  const enabledCount = Number(Boolean(state.gmailEnabled)) + Number(Boolean(state.outlookEnabled));
  statusText.textContent = enabledCount ? `${enabledCount} provider${enabledCount > 1 ? "s" : ""} enabled` : "Enable access to start";

  Object.values(providerConfig).forEach((config) => {
    const enabled = Boolean(state[config.stateKey]);
    config.status.textContent = enabled ? "Site access granted" : "Off until you allow access";
    config.button.textContent = enabled ? "Disable" : "Enable";
    config.button.disabled = false;
  });
}

function renderCounts(counts) {
  document.getElementById("criticalCount").textContent = counts.critical || 0;
  document.getElementById("highCount").textContent = counts.high || 0;
  document.getElementById("normalCount").textContent = counts.normal || 0;
  document.getElementById("lowCount").textContent = counts.low || 0;
}

function setMessage(text) {
  message.textContent = text || "";
}

function setBusy(isBusy) {
  runButton.disabled = isBusy;
  Object.values(providerConfig).forEach((config) => {
    config.button.disabled = isBusy;
  });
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
