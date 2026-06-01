(function attachSmartEmailClassifier(global) {
  const DEFAULT_SETTINGS = {
    autoClassify: true,
    vipSenders: [],
    criticalKeywords: [
      "urgent",
      "asap",
      "immediate",
      "action required",
      "deadline",
      "blocked",
      "escalation",
      "security alert",
      "invoice overdue",
      "payment failed"
    ],
    highKeywords: [
      "review",
      "approval",
      "follow up",
      "meeting",
      "contract",
      "proposal",
      "customer",
      "client",
      "interview"
    ],
    lowKeywords: [
      "newsletter",
      "digest",
      "promotion",
      "sale",
      "webinar",
      "unsubscribe",
      "social update",
      "no-reply"
    ]
  };

  const PRIORITIES = {
    critical: {
      label: "Critical",
      description: "Needs immediate action",
      color: "#dc2626",
      background: "#fef2f2"
    },
    high: {
      label: "High",
      description: "Important and time-sensitive",
      color: "#b45309",
      background: "#fffbeb"
    },
    normal: {
      label: "Normal",
      description: "Routine message",
      color: "#2563eb",
      background: "#eff6ff"
    },
    low: {
      label: "Low",
      description: "Informational or promotional",
      color: "#15803d",
      background: "#f0fdf4"
    }
  };

  const BUILT_IN_RULES = {
    critical: [
      { pattern: /\b(security alert|suspicious sign[-\s]?in|password reset|account locked)\b/i, weight: 58, reason: "security risk" },
      { pattern: /\b(payment failed|invoice overdue|past due|overdue invoice|billing failed)\b/i, weight: 56, reason: "payment risk" },
      { pattern: /\b(action required|requires action|immediate action)\b/i, weight: 52, reason: "action required" },
      { pattern: /\b(urgent|asap|immediate|critical|blocked|escalation)\b/i, weight: 46, reason: "urgent language" },
      { pattern: /\b(deadline|due today|due tomorrow|by end of day|eod)\b/i, weight: 42, reason: "time-sensitive" },
      { pattern: /\b(final notice|service suspension|account suspension)\b/i, weight: 54, reason: "service risk" }
    ],
    high: [
      { pattern: /\b(review|approval|approve|sign off|feedback requested)\b/i, weight: 28, reason: "review request" },
      { pattern: /\b(follow up|reply requested|response requested|please respond)\b/i, weight: 24, reason: "response requested" },
      { pattern: /\b(meeting|calendar|invite|interview|agenda)\b/i, weight: 22, reason: "scheduled work" },
      { pattern: /\b(contract|proposal|quote|statement of work|sow|purchase order)\b/i, weight: 25, reason: "business document" },
      { pattern: /\b(customer|client|stakeholder|candidate|partner)\b/i, weight: 20, reason: "important contact context" },
      { pattern: /\b(assigned to you|mentioned you|shared with you)\b/i, weight: 22, reason: "direct assignment" }
    ],
    low: [
      { pattern: /\b(newsletter|digest|roundup|weekly update)\b/i, weight: 34, reason: "newsletter" },
      { pattern: /\b(promotion|promotional|offer|deal|discount|coupon)\b/i, weight: 34, reason: "promotion" },
      { pattern: /\b(webinar|event replay|whitepaper|ebook|survey)\b/i, weight: 26, reason: "marketing content" },
      { pattern: /\b(unsubscribe|manage preferences|email preferences)\b/i, weight: 32, reason: "mailing list" },
      { pattern: /\b(social update|new follower|liked your post)\b/i, weight: 28, reason: "social notification" },
      { pattern: /\bsale\b/i, weight: 24, reason: "sale notice" }
    ],
    automated: [
      { pattern: /\b(no[-\s]?reply|do[-\s]?not[-\s]?reply|donotreply|automated message)\b/i, weight: 20, reason: "automated sender" },
      { pattern: /\b(notification|alert from|receipt|confirmation)\b/i, weight: 10, reason: "system notification" }
    ]
  };

  function normalizeList(value) {
    if (Array.isArray(value)) {
      return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof value === "string") {
      return value.split(/\r?\n|,/).map((item) => item.trim()).filter(Boolean);
    }
    return [];
  }

  function mergeSettings(settings) {
    const merged = { ...DEFAULT_SETTINGS, ...(settings || {}) };
    merged.vipSenders = normalizeList(merged.vipSenders);
    merged.criticalKeywords = normalizeList(merged.criticalKeywords);
    merged.highKeywords = normalizeList(merged.highKeywords);
    merged.lowKeywords = normalizeList(merged.lowKeywords);
    return merged;
  }

  function normalizeText(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function termPattern(term) {
    const normalized = normalizeText(term);
    if (!normalized) return null;
    const escaped = escapeRegExp(normalized).replace(/\\ /g, "\\s+");
    const startsWithWord = /^[a-z0-9]/i.test(normalized);
    const endsWithWord = /[a-z0-9]$/i.test(normalized);
    return new RegExp(`${startsWithWord ? "\\b" : ""}${escaped}${endsWithWord ? "\\b" : ""}`, "i");
  }

  function findTermMatches(text, terms) {
    return terms
      .map((term) => ({ term, pattern: termPattern(term) }))
      .filter((entry) => entry.pattern && entry.pattern.test(text))
      .map((entry) => entry.term);
  }

  function scoreRules(text, rules) {
    return rules.reduce((summary, rule) => {
      if (!rule.pattern.test(text)) return summary;
      summary.score += rule.weight;
      summary.reasons.push(rule.reason);
      return summary;
    }, { score: 0, reasons: [] });
  }

  function isVipSender(sender, vipSenders) {
    const normalizedSender = normalizeText(sender);
    return vipSenders.some((vip) => {
      const normalizedVip = normalizeText(vip);
      if (!normalizedVip) return false;
      return normalizedSender === normalizedVip
        || normalizedSender.endsWith(`@${normalizedVip}`)
        || normalizedSender.includes(`<${normalizedVip}>`)
        || normalizedSender.includes(normalizedVip);
    });
  }

  function scoreMessage(message, settingsInput) {
    const settings = mergeSettings(settingsInput);
    const subject = message.subject || "";
    const sender = message.sender || "";
    const snippet = message.snippet || "";
    const text = `${subject} ${sender} ${snippet}`;
    const criticalMatches = findTermMatches(text, settings.criticalKeywords);
    const highMatches = findTermMatches(text, settings.highKeywords);
    const lowMatches = findTermMatches(text, settings.lowKeywords);
    const criticalRuleScore = scoreRules(text, BUILT_IN_RULES.critical);
    const highRuleScore = scoreRules(text, BUILT_IN_RULES.high);
    const lowRuleScore = scoreRules(text, BUILT_IN_RULES.low);
    const automatedRuleScore = scoreRules(`${sender} ${subject}`, BUILT_IN_RULES.automated);
    const vipSender = isVipSender(sender, settings.vipSenders);
    const criticalSignal = criticalRuleScore.score + criticalMatches.length * 22;
    const highSignal = highRuleScore.score + highMatches.length * 16;
    const lowSignal = lowRuleScore.score + lowMatches.length * 14;
    const automatedSignal = automatedRuleScore.score;
    let score = 0;
    const reasons = [];

    if (vipSender) {
      score += 34;
      reasons.push("VIP sender");
    }

    if (criticalSignal) {
      score += criticalSignal;
      reasons.push(...criticalRuleScore.reasons.slice(0, 2));
      if (criticalMatches.length) reasons.push(`critical keyword: ${criticalMatches.slice(0, 2).join(", ")}`);
    }

    if (highSignal) {
      score += highSignal;
      reasons.push(...highRuleScore.reasons.slice(0, 2));
      if (highMatches.length) reasons.push(`work keyword: ${highMatches.slice(0, 2).join(", ")}`);
    }

    if (message.hasAttachment) {
      score += highSignal || criticalSignal ? 8 : 4;
      reasons.push("attachment");
    }

    if (message.isUnread) {
      score += 4;
      reasons.push("unread");
    }

    if (message.isDirect) {
      score += 12;
      reasons.push("direct message");
    }

    if (lowSignal) {
      const hasActionableSignal = criticalSignal || highSignal || vipSender || message.isDirect;
      const lowPenalty = hasActionableSignal ? Math.round(lowSignal * 0.35) : lowSignal;
      score -= lowPenalty;
      reasons.push(...lowRuleScore.reasons.slice(0, 2));
      if (lowMatches.length) reasons.push(`low-priority keyword: ${lowMatches.slice(0, 2).join(", ")}`);
    }

    if (automatedSignal) {
      const automationPenalty = criticalSignal || vipSender ? Math.round(automatedSignal * 0.4) : automatedSignal;
      score -= automationPenalty;
      reasons.push("automated sender");
    }

    let priority = "normal";
    if (criticalSignal >= 52 || (criticalSignal >= 42 && (message.isDirect || vipSender || score >= 48))) {
      priority = "critical";
    } else if (score >= 68 && criticalSignal >= 30) {
      priority = "critical";
    } else if (highSignal >= 24 || score >= 28 || vipSender) {
      priority = "high";
    } else if (lowSignal >= 32 && score <= -18 && !message.isDirect && !vipSender && !criticalSignal && !highSignal) {
      priority = "low";
    }

    return {
      ...PRIORITIES[priority],
      priority,
      score,
      reasons: reasons.length ? reasons : ["default routing"]
    };
  }

  global.SmartEmailSorter = {
    DEFAULT_SETTINGS,
    PRIORITIES,
    mergeSettings,
    scoreMessage
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
