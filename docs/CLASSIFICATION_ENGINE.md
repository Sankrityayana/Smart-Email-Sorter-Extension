# Classification Engine

## Purpose

The classification engine assigns a priority label to visible email row data. It is designed to be deterministic, local, configurable, and privacy-preserving.

## Input Fields

The classifier can use:

- Sender
- Subject
- Snippet
- Unread state
- Attachment state
- Direct-message signal
- User-defined VIP senders
- User-defined keyword lists

## Priority Levels

### Critical

Used for messages that likely need immediate attention.

Examples:

- Security alerts.
- Payment failures.
- Account locks.
- Action-required messages.
- Urgent messages.
- Deadline-sensitive messages.

### High

Used for important work messages that should be reviewed soon.

Examples:

- Approval requests.
- Review requests.
- Contracts.
- Proposals.
- Client or customer context.
- Meetings or interviews.

### Normal

Used for routine messages with no strong urgent, work, or low-priority signal.

Examples:

- Receipts.
- Confirmations.
- Regular updates.

### Low

Used for informational or promotional messages.

Examples:

- Newsletters.
- Promotions.
- Webinars.
- Discounts.
- Unsubscribe/mailing-list messages.

## Precision Improvements

The classifier uses weighted word and phrase rules instead of broad substring matching. This prevents false positives such as:

- `sale` incorrectly matching `Salesforce`.
- newsletter-related terms downgrading a direct urgent work email.
- automated sender signals downgrading real security or payment alerts.

## Rule Precedence

Priority is decided using combined weighted signals:

- Critical signals override most other categories.
- High work signals override low-priority marketing terms when the message is actionable.
- Low-priority signals apply strongly only when there is no direct, VIP, critical, or high-priority signal.
- Automated/no-reply sender signals reduce priority unless the message contains security, account, payment, or action-required indicators.

## Configuration

Users can edit:

- VIP senders
- Critical keywords
- High-priority keywords
- Low-priority keywords

Settings are stored in browser extension storage.
