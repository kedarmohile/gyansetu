# GyanSetu coordinator notifications — WhatsApp + email

## Decision

Use the existing public GitHub Pages site as the QR destination:

- Public landing page: https://kedarmohile.github.io/gyansetu/
- Public source repository: https://github.com/kedarmohile/gyansetu

The QR code must open the landing page, never a GitHub Issues page, code page, spreadsheet, or private dashboard. Public GitHub is for the website and general guidance only. Applicant questions, names, phone numbers, school details, documents, tickets and case notes must never be committed to this repository.

## Target workflow

1. A person scans the QR and opens the GyanSetu public landing page.
2. They use the existing private guidance-request form (Google Form) after self-service guidance, or contact the published GyanSetu WhatsApp number.
3. A successful form submission creates the authoritative ticket in the existing owner-only Google Sheet. A browser-generated reference is provisional until the form confirms submission.
4. An installable Google Apps Script form-submit trigger sends an email alert to the designated coordinators and, once the official WhatsApp Business Platform is configured, a WhatsApp alert to the designated coordinator recipients.
5. The notification contains only the ticket ID, category, language, timestamp and a link to the private owner dashboard. It must not contain the student's full question, name, phone number, school, attachments or other sensitive content.
6. Coordinators review the private sheet and respond manually. Dot can prepare a daily summary from authorized private records; it must not publish or echo private case data into GitHub.

## Email notification

Preferred first implementation: an installable Apps Script on-form-submit trigger using MailApp/GmailApp to notify a fixed allowlist of coordinator email addresses. Use a plain-text subject such as:

`[GyanSetu] New request GS-YYYYMMDD-ROW — Career guidance`

Body: ticket ID, category, language, received timestamp, and private dashboard link only.

Use a deduplication key based on the confirmed form response row / ticket ID. Log send status, timestamp and error code in a private notification log. Do not send the applicant's content to email by default. Respect Apps Script quotas and fail closed if the ticket ID cannot be confirmed.

## WhatsApp coordinator alert

Use only the official Meta WhatsApp Business Platform Cloud API. The WhatsApp Business mobile app by itself cannot be invoked by a form-submit trigger. Do not automate WhatsApp Web, use unofficial clients, scrape chats or use personal-account automation.

Before activation, an administrator must complete the following in Meta Business Manager / WhatsApp Manager:

- Confirm ownership and eligibility of the GyanSetu WhatsApp Business Account (WABA) and sending phone number.
- Create or select a Meta developer app with WhatsApp product access.
- Add and verify the coordinator recipient number(s); obtain their explicit consent to receive operational alerts.
- Create and obtain approval for an appropriate utility template for coordinator alerts. Template requirements depend on whether the message is business-initiated and the applicable conversation window.
- Generate a production system-user token with the minimum permissions required for the selected WABA and phone-number ID.
- Confirm current Meta message pricing and any account/provider charges before sending real alerts.

Store the token, phone-number ID, WABA ID and app secret only in Apps Script Script Properties or an approved secret store. Never put secrets in GitHub, a Google Sheet cell, form fields, browser JavaScript, issue comments or logs.

Suggested alert template:

`GyanSetu request {{1}} received. Category: {{2}}. Language: {{3}}. Please review the private coordinator queue: {{4}}.`

The private dashboard link must be accessible only to authorized coordinators. Do not include student-identifying or sensitive information in a WhatsApp notification. Use a stable deduplication key and record Meta message IDs and delivery status where available. Handle API errors and rate limits without repeatedly retrying or sending duplicates. Provide a documented manual fallback.

## Authentication and future individual journey pages

### Coordinator access

The private coordinator dashboard, ticket records, notification logs and Apps Script administration must be restricted to explicitly authorized Google accounts. Use Google sign-in / OAuth identity with server-side authorization and Google passkeys (or another strong Google 2-Step Verification method) on those accounts. A passkey is an authentication method, not an application access token: the application must still validate the signed-in identity and enforce authorization on every private request. Never rely on a hidden URL, a ticket number, a browser-only check or a QR code as authentication.

Use short-lived, scoped session credentials where required; keep signing secrets server-side and rotate/revoke them safely. Do not place bearer tokens in QR codes, public URLs, GitHub, client-side JavaScript, email or WhatsApp messages. A notification may link to the private dashboard, but the recipient must sign in before seeing any case information.

### Later phase: individual participant journey pages

A future phase may provide each consenting participant (or parent/guardian for a minor) with an individual private landing page showing their own guidance journey, such as:
- goals and interests they chose to share;
- career pathways explored;
- scholarship and education opportunities considered;
- agreed next steps, milestones and deadlines;
- applications or mentoring follow-ups they explicitly ask us to track;
- progress notes and a way to request further help.

This is a later-phase product decision, not part of the current QR launch. Design it as an authenticated, per-user portal with strict server-side row-level authorization: each participant can access only their own record; coordinators see only what their role requires. For minors, use guardian/teacher-mediated access and consent rather than creating unmanaged child accounts. Keep private journey data out of public GitHub and public progress dashboards.

If opaque per-user identifiers are used internally, treat them as identifiers only, never as proof of identity or permission. Prefer Google sign-in for coordinator access; participant authentication options must be evaluated separately for usability, safeguarding and account availability in the community. Provide account recovery, consent withdrawal, correction and deletion procedures before collecting long-term journey histories. Collect only information needed to provide the service and set a clear retention period.

## Privacy and safeguarding

- Students under 18 should submit with a parent/guardian or designated teacher's help. Prefer guardian/teacher contact for follow-up.
- Collect only the minimum fields required. Do not request Aadhaar, bank credentials, passwords, full home addresses or certificates through the initial request.
- Do not send unsolicited follow-up messages. Capture and retain consent for applicant-facing WhatsApp messages separately from coordinator alerts.
- Coordinator alerts are internal operational notifications, not a substitute for human review.
- No automatic AI reply, funding commitment, scholarship guarantee, job promise or case-resolution status.
- Restrict the Sheet, Apps Script project and dashboard to named coordinators. Public repository access does not grant access to private tickets.

## Current activation status

- Public website and repository exist.
- Existing private Google Form / owner-only Sheet workflow is documented.
- The published WhatsApp number is an applicant contact channel.
- Automatic coordinator email and WhatsApp alerts are **not yet verified as active**.
- No Meta API credentials, approved template, coordinator recipient list or paid messaging approval are assumed.
- Do not activate paid WhatsApp messages or change the public contact number without explicit approval.

## Acceptance tests before launch

1. A synthetic test form response creates exactly one private ticket.
2. The form-submit trigger sends exactly one email to the coordinator allowlist.
3. Once Meta setup is complete, one approved WhatsApp template alert is delivered to each explicitly approved coordinator recipient.
4. Alerts contain no applicant personal details or question text.
5. Duplicate trigger delivery does not create duplicate notifications.
6. Missing secrets, unapproved templates, invalid recipients, quota errors and API failures are logged safely and do not expose data.
7. Public GitHub Pages, repository files, Actions logs and public progress JSON contain no ticket-level data.
8. A real submission can be manually reviewed and responded to through the existing process.

