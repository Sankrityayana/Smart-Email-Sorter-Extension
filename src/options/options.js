const fields = {
  autoClassify: document.getElementById("autoClassify"),
  vipSenders: document.getElementById("vipSenders"),
  criticalKeywords: document.getElementById("criticalKeywords"),
  highKeywords: document.getElementById("highKeywords"),
  lowKeywords: document.getElementById("lowKeywords")
};

const saveButton = document.getElementById("saveButton");
const resetButton = document.getElementById("resetButton");
const onboardingButton = document.getElementById("onboardingButton");
const privacyButton = document.getElementById("privacyButton");
const message = document.getElementById("message");

document.addEventListener("DOMContentLoaded", init);
saveButton.addEventListener("click", saveAll);
resetButton.addEventListener("click", restoreDefaults);
onboardingButton.addEventListener("click", () => chrome.tabs.create({ url: chrome.runtime.getURL("src/onboarding/onboarding.html") }));
privacyButton.addEventListener("click", () => chrome.tabs.create({ url: chrome.runtime.getURL("docs/privacy-policy.html") }));

async function init() {
  const response = await sendMessage({ type: "GET_STATE" });
  if (!response.ok) {
    setMessage(response.error);
    return;
  }

  renderSettings(window.SmartEmailSorter.mergeSettings(response.state.settings));
}

function renderSettings(settings) {
  fields.autoClassify.checked = Boolean(settings.autoClassify);
  fields.vipSenders.value = settings.vipSenders.join("\n");
  fields.criticalKeywords.value = settings.criticalKeywords.join("\n");
  fields.highKeywords.value = settings.highKeywords.join("\n");
  fields.lowKeywords.value = settings.lowKeywords.join("\n");
}

async function saveAll() {
  setMessage("Saving settings...");
  const settingsResponse = await sendMessage({
    type: "SAVE_SETTINGS",
    settings: {
      autoClassify: fields.autoClassify.checked,
      vipSenders: parseList(fields.vipSenders.value),
      criticalKeywords: parseList(fields.criticalKeywords.value),
      highKeywords: parseList(fields.highKeywords.value),
      lowKeywords: parseList(fields.lowKeywords.value)
    }
  });

  if (!settingsResponse.ok) {
    setMessage(settingsResponse.error);
    return false;
  }

  setMessage("Settings saved.");
  return true;
}

function restoreDefaults() {
  renderSettings(window.SmartEmailSorter.DEFAULT_SETTINGS);
  setMessage("Default settings restored. Save to apply them.");
}

function parseList(value) {
  return value.split(/\r?\n|,/).map((item) => item.trim()).filter(Boolean);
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
