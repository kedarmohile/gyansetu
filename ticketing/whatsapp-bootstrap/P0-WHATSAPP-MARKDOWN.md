# GyanSetu P0 — private Markdown and WhatsApp test delivery

## Status and limits
The form triage script creates case records and drafts help for supported paths. The new exporter creates a private, de-identified Markdown problem brief only for a current HUMAN REQUIRED case, linked on Pending Briefs. The authenticated ledger, signed Meta callback and read-only keyless registry support one explicitly allowlisted test recipient. No production broadcast, automatic template send, private case details over shared phones, or paid resource is enabled. Synthetic tests are not a live integration test.

## 1. Enable Markdown (owner)
In the existing private intake spreadsheet, open Extensions > Apps Script. Add a new script file named GyanSetuMarkdown and paste GyanSetuMarkdown.gs, retaining the existing form triage file. Save and run gsP0InstallMarkdown as the sheet/Drive folder owner. Enter your owner-only private Pending Briefs folder ID when prompted and approve Drive access. It checks existing pending cases immediately and every ten minutes thereafter. No file appears if no cases require human input. Inspect Pending Briefs > Private file link. The generated brief intentionally omits the raw question and direct identifiers; further case facts may be manually de-identified in the private dashboard. Do not share the folder or paste identifying information into another service. gsP0StopMarkdown removes the trigger.

## 2. Enable the private ledger
Add a separate script named GyanSetuWhatsAppLedger in that same bound Apps Script project; do not override any existing doPost handler. Generate a random 32-byte hexadecimal secret locally (e.g. openssl rand -hex 32). Copy it privately to Apps Script Project Settings > Script Properties as GS_LEDGER_HMAC. Never paste it in chat, GitHub, or spreadsheet cells. Run gsP0InstallLedger as the owner; the WhatsApp Ledger tab appears. Keep the entire spreadsheet restricted. The ledger stores contact phone and a generated public-safe reply, not raw message content. Its state tracks suppressed, queued, sending, accepted, delivered, failed and ambiguous outcomes.

## 3. Connect test transport (after verifying the ledger)
Deploy the bound Apps Script as a web app executing as the owner, with access allowing the server-to-server request. This exposes a reachable endpoint, but all operations require a timestamped HMAC and there is no GET reader. If organization policy disallows anonymous web-app access, stop rather than weakening policy. Copy the deployment /exec URL and secret privately into Vercel production environment variables. Do not make the sheet or folder public. Use the Meta test number/registered test recipient only. Existing webhook signature verification and strict Sheets header probe are retained.

Vercel production-only variables:
- GS_LEDGER_URL (the Apps Script /exec URL)
- GS_LEDGER_HMAC (Secret; same value as Script Properties)
- GS_TEST_PHONE_NUMBER_ID (Meta test number ID)
- GS_TEST_WABA_ID (Meta test WABA ID)
- GS_TEST_RECIPIENT (verified allowlisted test recipient, international format)
- META_WHATSAPP_ACCESS_TOKEN (Secret, temporary Meta test token)
- GS_WHATSAPP_TEST_DELIVERY (leave unset until steps above complete, then 1 only for sandbox tests)
- Existing META_WEBHOOK_TEST_MODE, META_APP_SECRET, META_WEBHOOK_VERIFY_TOKEN, GYANSETU_SHEETS_CONFIG remain.

Redeploy after configuring. Leave the production number unpublished/unmigrated. Confirm whether Meta permits real inbound messages from the test recipient in the current app mode; a simulated dashboard webhook is not end-to-end send proof. If inbound events cannot reach an unpublished app, stop for a controlled publication decision. Verify with one opted-in test recipient, sending a message first. Confirm Marathi generic reply, ledger provider ID, and delivery callback; never claim a delivery merely because Meta accepted a request. New contact receives the site/form link; a known phone receives verification-safe navigation; no private case status is sent before independent authorization. Registry errors produce a retry message rather than incorrectly treating a known user as new. Do not send automatically for uncertain delivery. Opt-out suppresses later replies.

## 4. Next production gate
Form-submission proactive acknowledgement, private status details, automatic delivery of case answers, approved Marathi utility templates outside the 24-hour customer-service window, durable retry/reconciliation, identity verification for shared numbers, and end-to-end opt-out/consent tests must be validated before opening production. Template messages can incur charges; do not activate billing without explicit owner approval. A normal form submission alone does not open a WhatsApp service window. The public repository contains only code and public knowledge, never live tickets, phone lists, keys, or briefs.
