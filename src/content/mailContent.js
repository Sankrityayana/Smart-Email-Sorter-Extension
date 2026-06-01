(function smartEmailSorterContent() {
  if (window.__smartEmailSorterLoaded) return;
  window.__smartEmailSorterLoaded = true;

  const BADGE_CLASS = "smart-email-sorter-badge";
  const STYLE_ID = "smart-email-sorter-style";
  let settings = window.SmartEmailSorter.mergeSettings();
  let observer = null;
  let classifyTimer = null;

  chrome.runtime.sendMessage({ type: "CONTENT_READY" }, (response) => {
    if (response?.settings) settings = window.SmartEmailSorter.mergeSettings(response.settings);
    if (settings.autoClassify) classifyVisibleMessages();
    startObserver();
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "RUN_CLASSIFICATION") {
      sendResponse(classifyVisibleMessages());
      return false;
    }

    if (message?.type === "SETTINGS_UPDATED") {
      settings = window.SmartEmailSorter.mergeSettings(message.settings);
      sendResponse(classifyVisibleMessages());
      return false;
    }

    return false;
  });

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver((mutations) => {
      if (!settings.autoClassify) return;
      if (mutations.every(isOwnMutation)) return;
      window.clearTimeout(classifyTimer);
      classifyTimer = window.setTimeout(classifyVisibleMessages, 700);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function classifyVisibleMessages() {
    injectStyles();
    const provider = getProvider();
    const rows = findMessageRows(provider);
    const counts = { critical: 0, high: 0, normal: 0, low: 0, total: 0 };

    rows.forEach((row) => {
      const message = parseRow(row, provider);
      if (!message.subject && !message.sender && !message.snippet) return;
      const result = window.SmartEmailSorter.scoreMessage(message, settings);
      applyBadge(row, result, message);
      counts[result.priority] += 1;
      counts.total += 1;
    });

    return { ok: true, provider, counts };
  }

  function getProvider() {
    if (location.hostname === "mail.google.com") return "gmail";
    return "outlook";
  }

  function findMessageRows(provider) {
    const selectors = provider === "gmail"
      ? [
          "tr[role='row'][jscontroller]",
          "div[role='main'] div[role='link'][tabindex]",
          "div[role='main'] div[role='listitem']"
        ]
      : [
          "div[role='option'][aria-posinset]",
          "div[role='listbox'] div[role='option']",
          "div[data-convid]",
          "div[aria-label*='Message list'] div[role='option']"
        ];

    const seen = new Set();
    return selectors
      .flatMap((selector) => Array.from(document.querySelectorAll(selector)))
      .filter((row) => {
        if (seen.has(row)) return false;
        seen.add(row);
        const text = getRowText(row);
        return text.length > 8 && row.offsetParent !== null;
      })
      .slice(0, 80);
  }

  function parseRow(row, provider) {
    const text = getRowText(row);
    const aria = row.getAttribute("aria-label") || "";
    const isUnread = provider === "gmail"
      ? row.querySelector("[aria-label*='Unread'], [aria-label*='unread']") !== null || /\bunread\b/i.test(aria)
      : /\bunread\b/i.test(aria);
    const hasAttachment = row.querySelector("[aria-label*='Attachment'], [title*='Attachment'], [data-icon-name='Attach']") !== null
      || /\battachment\b/i.test(aria);
    const structured = provider === "gmail" ? parseGmailRow(row) : parseOutlookRow(row);
    const parts = text.split(/\s{2,}|[\n\r]+/).map((part) => part.trim()).filter(Boolean);

    return {
      sender: structured.sender || parts[0] || "",
      subject: structured.subject || parts[1] || parts[0] || "",
      snippet: structured.snippet || parts.slice(2).join(" "),
      hasAttachment,
      isUnread,
      isDirect: /\bto me\b|\byou\b/i.test(text)
    };
  }

  function applyBadge(row, result, message) {
    const sourceHash = makeSourceHash(message);
    if (row.dataset.smartEmailSorterPriority === result.priority
      && row.dataset.smartEmailSorterSource === sourceHash) {
      return;
    }

    let badge = row.querySelector(`.${BADGE_CLASS}`);
    if (!badge) {
      badge = document.createElement("span");
      badge.className = BADGE_CLASS;
      const target = findBadgeTarget(row);
      target.appendChild(badge);
    }

    badge.textContent = result.label;
    badge.title = `${result.description}. Score ${result.score}: ${result.reasons.join(", ")}`;
    badge.dataset.priority = result.priority;
    badge.style.setProperty("--ses-priority-color", result.color);
    badge.style.setProperty("--ses-priority-bg", result.background);
    row.dataset.smartEmailSorterPriority = result.priority;
    row.dataset.smartEmailSorterSource = sourceHash;
  }

  function findBadgeTarget(row) {
    const existing = row.querySelector("[data-smart-email-sorter-target='true']");
    if (existing) return existing;

    const target = document.createElement("span");
    target.dataset.smartEmailSorterTarget = "true";
    target.className = "smart-email-sorter-target";
    target.setAttribute("aria-hidden", "true");
    const parent = row.tagName === "TR"
      ? row.querySelector("td:last-child") || row.lastElementChild || row
      : row;
    parent.appendChild(target);
    return target;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .smart-email-sorter-target {
        display: inline-flex !important;
        align-items: center !important;
        margin-left: 8px !important;
        vertical-align: middle !important;
      }

      .smart-email-sorter-badge {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        min-width: 52px !important;
        height: 20px !important;
        padding: 0 7px !important;
        border: 1px solid color-mix(in srgb, var(--ses-priority-color) 35%, transparent) !important;
        border-radius: 999px !important;
        background: var(--ses-priority-bg) !important;
        color: var(--ses-priority-color) !important;
        font: 600 11px/1 Arial, sans-serif !important;
        letter-spacing: 0 !important;
        white-space: nowrap !important;
        box-sizing: border-box !important;
        pointer-events: none !important;
      }
    `;
    document.documentElement.appendChild(style);
  }

  function compactText(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }

  function parseGmailRow(row) {
    const sender = getFirstText(row, [
      ".yP",
      ".zF",
      "[email]",
      "[data-hovercard-id]",
      "span[name]"
    ]);
    const subject = getFirstText(row, [
      ".bog",
      "span[id^=':'] .bog",
      "[data-thread-id] .bog"
    ]);
    const snippet = getFirstText(row, [
      ".y2",
      ".y6",
      "span[data-thread-id]"
    ]);
    return { sender, subject, snippet };
  }

  function parseOutlookRow(row) {
    const sender = getFirstText(row, [
      "[data-testid='message-sender']",
      "[data-testid='sender']",
      "[aria-label*='From']",
      "[title*='@']",
      "span[title*='@']"
    ]);
    const subject = getFirstText(row, [
      "[data-testid='message-subject']",
      "[data-testid='subject']",
      "[aria-label*='Subject']"
    ]);
    const snippet = getFirstText(row, [
      "[data-testid='message-preview']",
      "[data-testid='preview']",
      "[aria-label*='Preview']"
    ]);
    return { sender, subject, snippet };
  }

  function getFirstText(root, selectors) {
    for (const selector of selectors) {
      const element = root.querySelector(selector);
      if (!element || element.closest(`.${BADGE_CLASS}, .smart-email-sorter-target`)) continue;
      const text = compactText(element.getAttribute("email")
        || element.getAttribute("name")
        || element.getAttribute("title")
        || element.getAttribute("aria-label")
        || element.textContent
        || "");
      if (text) return text;
    }
    return "";
  }

  function getRowText(row) {
    const clone = row.cloneNode(true);
    clone.querySelectorAll(`.${BADGE_CLASS}, .smart-email-sorter-target, [data-smart-email-sorter-target='true']`)
      .forEach((node) => node.remove());
    return compactText(clone.innerText || clone.textContent || "");
  }

  function makeSourceHash(message) {
    return compactText([
      message.sender,
      message.subject,
      message.snippet,
      message.hasAttachment ? "attachment" : "",
      message.isUnread ? "unread" : "",
      message.isDirect ? "direct" : ""
    ].join(" ")).slice(0, 300);
  }

  function isOwnMutation(mutation) {
    const target = mutation.target;
    const addedNodes = Array.from(mutation.addedNodes || []);
    const removedNodes = Array.from(mutation.removedNodes || []);
    const changedNodes = [...addedNodes, ...removedNodes];
    if (!changedNodes.length) return isSmartEmailSorterNode(target);

    return isSmartEmailSorterNode(target)
      || changedNodes.every(isSmartEmailSorterNode);
  }

  function isSmartEmailSorterNode(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return true;
    return node.classList?.contains(BADGE_CLASS)
      || node.classList?.contains("smart-email-sorter-target")
      || node.dataset?.smartEmailSorterTarget === "true";
  }
})();
