import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

test("uses Manifest V3 with narrow install permissions", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions.sort(), ["activeTab", "scripting", "storage"].sort());
  assert.equal(manifest.host_permissions, undefined);
  assert.equal(manifest.permissions.includes("identity"), false);
  assert.equal(manifest.permissions.includes("tabs"), false);
});

test("requests email providers only as optional host permissions", () => {
  assert.deepEqual(manifest.optional_host_permissions.sort(), [
    "https://mail.google.com/*",
    "https://outlook.live.com/*",
    "https://outlook.office.com/*"
  ].sort());
});

test("manifest referenced runtime files exist", () => {
  const files = [
    manifest.action.default_popup,
    manifest.background.service_worker,
    manifest.options_page,
    ...Object.values(manifest.icons)
  ];

  for (const file of files) {
    assert.equal(fs.existsSync(path.join(root, file)), true, `${file} should exist`);
  }
});
