import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const manifestPath = path.join(root, "manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const errors = [];
const bannedText = [
  "placeholder text",
  "Before publishing",
  "Pre-submission",
  "TODO"
];

function assert(condition, message) {
  if (!condition) errors.push(message);
}

function fileExists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

assert(manifest.manifest_version === 3, "manifest_version must be 3.");
assert(manifest.name && manifest.name.length <= 45, "name is required and should be 45 characters or fewer.");
assert(manifest.description && manifest.description.length <= 132, "description is required and should be 132 characters or fewer.");
assert(manifest.version === "1.0.0", "manifest version should match package version 1.0.0.");
assert(Array.isArray(manifest.permissions), "permissions must be an array.");
assert(!manifest.permissions.includes("<all_urls>"), "permissions must not include <all_urls>.");
assert(!manifest.permissions.includes("tabs"), "tabs permission is not needed.");
assert(!manifest.permissions.includes("identity"), "identity permission is not used in the store-ready build.");
assert(Array.isArray(manifest.optional_host_permissions), "optional_host_permissions must be an array.");
assert(!manifest.host_permissions, "host_permissions should not be requested at install time.");
assert(manifest.optional_host_permissions.length === 3, "only Gmail and Outlook optional hosts should be requested.");
assert(manifest.optional_host_permissions.includes("https://mail.google.com/*"), "Gmail optional host is required.");
assert(manifest.optional_host_permissions.includes("https://outlook.live.com/*"), "Outlook.com optional host is required.");
assert(manifest.optional_host_permissions.includes("https://outlook.office.com/*"), "Outlook Office optional host is required.");

const requiredFiles = [
  manifest.action?.default_popup,
  manifest.background?.service_worker,
  "src/onboarding/onboarding.html",
  "src/options/options.html",
  "src/shared/classifier.js",
  "src/content/mailContent.js",
  "docs/privacy-policy.html",
  ...Object.values(manifest.icons || {})
].filter(Boolean);

for (const relativePath of requiredFiles) {
  assert(fileExists(relativePath), `Missing referenced file: ${relativePath}`);
}

const jsFiles = [
  "src/background/service-worker.js",
  "src/content/mailContent.js",
  "src/options/options.js",
  "src/onboarding/onboarding.js",
  "src/popup/popup.js",
  "src/shared/classifier.js"
];

for (const relativePath of jsFiles) {
  const code = fs.readFileSync(path.join(root, relativePath), "utf8");
  try {
    new vm.Script(code, { filename: relativePath });
  } catch (error) {
    errors.push(`${relativePath}: ${error.message}`);
  }
}

const classifierCode = fs.readFileSync(path.join(root, "src/shared/classifier.js"), "utf8");
const context = { globalThis: {}, window: {} };
context.globalThis = context;
context.window = context;
vm.createContext(context);
vm.runInContext(classifierCode, context);
const critical = context.SmartEmailSorter.scoreMessage({
  sender: "ceo@example.com",
  subject: "Urgent approval needed",
  snippet: "deadline today",
  isUnread: true
}, {
  vipSenders: ["ceo@example.com"]
});
const low = context.SmartEmailSorter.scoreMessage({
  sender: "news@example.com",
  subject: "Newsletter sale",
  snippet: "unsubscribe"
});

assert(critical.priority === "critical", "classifier should mark urgent VIP message as critical.");
assert(low.priority === "low", "classifier should mark newsletter/unsubscribe message as low.");

const contentScript = fs.readFileSync(path.join(root, "src/content/mailContent.js"), "utf8");
assert(!contentScript.includes("http://") && !contentScript.includes("https://"), "content script must not call remote URLs.");
assert(!contentScript.includes("fetch("), "content script must not fetch remote data.");

const background = fs.readFileSync(path.join(root, "src/background/service-worker.js"), "utf8");
assert(!background.includes("launchWebAuthFlow"), "store-ready build should not contain OAuth flow code.");

for (const relativePath of [
  "README.md",
  "docs/privacy-policy.md",
  "docs/privacy-policy.html",
  "docs/store-listing.md",
  "docs/store-dashboard-fields.json",
  "docs/release-checklist.md"
]) {
  const text = fs.readFileSync(path.join(root, relativePath), "utf8");
  for (const phrase of bannedText) {
    assert(!text.includes(phrase), `${relativePath} must not contain "${phrase}".`);
  }
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log("Extension validation passed.");
