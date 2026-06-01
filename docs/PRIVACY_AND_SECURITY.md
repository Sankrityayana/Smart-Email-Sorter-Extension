# Privacy and Security

## Privacy Principles

Smart Email Sorter is designed to minimize access and avoid external processing.

The extension does not:

- Send email content to a remote server.
- Sell user data.
- Use email content for advertising.
- Load remote scripts.
- Request broad host permissions at install time.
- Use OAuth tokens.

## Local Processing

The classifier runs locally in the browser. It reads visible inbox row text only after the user grants Gmail or Outlook access.

Visible row text may include:

- Sender
- Subject
- Snippet
- Unread indicators
- Attachment indicators

## Permission Minimization

Install permissions:

- `activeTab`
- `scripting`
- `storage`

Optional provider permissions:

- Gmail
- Outlook.com
- Outlook Office Web

Provider access is requested only after the user clicks an enable button.

## User Control

Users can:

- Enable Gmail access.
- Disable Gmail access.
- Enable Outlook access.
- Disable Outlook access.
- Change classification settings.
- Turn automatic classification on or off.

## Store Privacy Support

The project includes:

- Privacy policy HTML.
- Privacy policy Markdown.
- Store listing copy.
- Permission justifications.
- Store dashboard field data.

These files are in the `docs/` folder.
