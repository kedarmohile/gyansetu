# P0 increment: private number matching and localized routing

The owner reported a successful Meta `messages` dashboard event test on 22 Dec 2026. The deployed endpoint remains signed-test-only: it acknowledges synthetic events without delivery or persistence. Do not publish yet.

## Implemented in this increment
- `routing.mjs`: pure phone normalization, schema checks, stable ticket-to-intake row join, conservative status translation, Marathi default plus Hindi/English, verified status, new-contact form link, opt-out intent, unavailable-registry fallback.
- `routing.test.mjs`: synthetic fixtures only.
- `sheets-reader.mjs`: narrow, read-only Google Sheets `values:batchGet` adapter using an injected short-lived credential; no question or private draft columns are read. It is not wired into the deployed callback. `sheets-reader.test.mjs` uses mocked API responses only.
- Run `node --test routing.test.mjs sheets-reader.test.mjs` (22 passing synthetic checks).
- The real spreadsheet headers were inspected without reading applicant rows. The form link is the current public site’s link. The contact column is optional adult contact with consent for follow-up; that is not proof of exclusive phone ownership or authorization to see case details.

## Deployment gates (not enabled)
1. Configure a Google identity with **reader** access to the existing private spreadsheet only; do not share it publicly. Runtime credentials must be set by the owner in private server-side configuration. Use Sheets read-only access and retrieve only ticket IDs, intake row indexes, statuses and adult contacts. No question text is needed. Avoid storing phone numbers in logs or public GitHub. Confirm intake rows are stable (append-only; no reordering/deletion); otherwise migrate to immutable private intake IDs before use.
2. Verify the live registry schema, status vocabulary and ticket-ID format against controlled synthetic entries. Treat missing/mismatched schema, invalid indexes, unknown status and unavailable API conservatively; never treat a failed read as a new contact.
3. For a shared family phone, the inbound verified sender only establishes control of a number. An independent case authorization step is required before disclosing case IDs/status; `verifiedTicketIds` is a trusted server-side input, never a parameter accepted from the public form or message text. Offer a safe generic response or private assistance pending verification.
4. Implement durable message-ID deduplication and outbox state, opt-out enforcement, rate limits, approved sender/account binding, delivery tracking, retry/backoff, and an actual Meta send adapter before any real replies. Mark opt-out durable before confirming it. Do not claim successful delivery from an HTTP acknowledgement. Use current Meta policy and pricing before enabling proactive messages; no paid templates or migrations without authorization.
5. Wire the existing private Receipt Queue and Pending Briefs workflow to the outbox; only genuine human-required cases should alert the owner. Do not publish personal information, private dashboard links, real test fixtures or ticket records.
6. Use synthetic test records and the Meta test number for end-to-end tests, including duplicates, outage, shared phone, opt-out and delivery failures. Keep the production number and app unpublished until approved. The router is an offline-tested component, **not** a live registry integration or automated messaging service.
