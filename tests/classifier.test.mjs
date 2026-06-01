import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

const root = process.cwd();
const classifierCode = fs.readFileSync(path.join(root, "src/shared/classifier.js"), "utf8");

function loadClassifier() {
  const context = { globalThis: {}, window: {} };
  context.globalThis = context;
  context.window = context;
  vm.createContext(context);
  vm.runInContext(classifierCode, context);
  return context.SmartEmailSorter;
}

test("marks urgent VIP email as critical", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "founder@example.com",
    subject: "Urgent customer escalation",
    snippet: "Action required before the deadline",
    isUnread: true,
    isDirect: true,
    hasAttachment: true
  }, {
    vipSenders: ["founder@example.com"]
  });

  assert.equal(result.priority, "critical");
  assert.ok(result.score >= 55);
});

test("marks newsletters and unsubscribe messages as low", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "updates@example.com",
    subject: "Weekly newsletter",
    snippet: "Product digest and unsubscribe link"
  });

  assert.equal(result.priority, "low");
});

test("keeps security and payment alerts critical even from automated senders", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "no-reply@bank.example",
    subject: "Security alert",
    snippet: "Action required because payment failed"
  });

  assert.equal(result.priority, "critical");
});

test("does not let low-priority words overpower direct urgent work", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "manager@example.com",
    subject: "Urgent approval for newsletter campaign",
    snippet: "Action required before the deadline",
    isDirect: true
  });

  assert.equal(result.priority, "critical");
});

test("does not downgrade Salesforce approval because it contains sale", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "ops@example.com",
    subject: "Salesforce approval request",
    snippet: "Please review the contract details",
    isDirect: true
  });

  assert.equal(result.priority, "high");
});

test("keeps promotional webinars low when there is no action signal", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "marketing@example.com",
    subject: "Free webinar and product discount",
    snippet: "Unsubscribe or manage preferences"
  });

  assert.equal(result.priority, "low");
});

test("classifies normal receipts as normal instead of high", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "receipts@example.com",
    subject: "Your receipt",
    snippet: "Confirmation for your recent order"
  });

  assert.equal(result.priority, "normal");
});

test("keeps routine direct work messages at high or normal", () => {
  const classifier = loadClassifier();
  const result = classifier.scoreMessage({
    sender: "teammate@example.com",
    subject: "Proposal review",
    snippet: "Can you review this before tomorrow?",
    isDirect: true
  });

  assert.match(["high", "normal"].join(","), new RegExp(result.priority));
});

test("normalizes comma and newline settings", () => {
  const classifier = loadClassifier();
  const settings = classifier.mergeSettings({
    vipSenders: "ceo@example.com,lead@example.com\nvip.example",
    criticalKeywords: "urgent,blocked",
    highKeywords: "review\napproval",
    lowKeywords: "newsletter,unsubscribe"
  });

  assert.deepEqual(Array.from(settings.vipSenders), ["ceo@example.com", "lead@example.com", "vip.example"]);
  assert.deepEqual(Array.from(settings.criticalKeywords), ["urgent", "blocked"]);
  assert.deepEqual(Array.from(settings.highKeywords), ["review", "approval"]);
  assert.deepEqual(Array.from(settings.lowKeywords), ["newsletter", "unsubscribe"]);
});
