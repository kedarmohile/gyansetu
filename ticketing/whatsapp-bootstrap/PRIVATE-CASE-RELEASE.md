# Draft private receipt, status and answer authorization boundary

This module is a server-only workflow contract and synthetic test increment. It is **not connected to the live callback, deployed, or suitable for public activation**. Do not interpret a phone match, form submission, a typed ticket number, or an API acceptance response as independent identity proof, authorization, or delivery.

## Supported draft lifecycle
1. A signed inbound WhatsApp event is verified by the existing webhook and scoped to the actual configured production account and number. Derive event identity, sender and timestamp from verified provider metadata; never grant access based on message text.
2. The private store reads a single current grant for that exact ticket and sender. Grants require an independently verified consenting adult, an explicit verification method, expiry within 24 hours, a revocable grant version and exact registered sender. A typed ticket number or confirmed WhatsApp number alone is insufficient. No case is read before grant authorization succeeds.
3. A fresh, matching service window is required. A form submission without an eligible inbound conversation stays pending; business-initiated templates require a separate approved opt-in/template route, not implemented here.
4. Generate a localized receipt/status from allowed labels or use an exact approved answer revision. Never copy raw intake, confidential review notes, or verification evidence into the outbox. Human review and generated answers must be reviewed/approved per the eventual private workflow before release.
5. Queue in a private transaction with unique event and logical message keys. Receipt once per ticket/sender; answer once per approved version; status once per distinct signed request. The same transaction records the claim and rechecks authorization, consent, opt-out, grant/case/answer revision, body and window. Suppressed/ambiguous sends require reconciliation; do not auto-resend.
6. A private transport must consume the claim and independently enforce exact sender/account/phone ID, service window and single-recipient messaging. An accepted API response is not delivery; authenticated and account-matched provider status events record delivered/read/failed separately.
7. Unverified requests receive generic public navigation only (not served by this module). Release private responses through one exclusive dispatch path so one signed inbound event cannot produce duplicate public and private sends.

## Durable adapter requirements (not implemented or activated)
Provide an owner-restricted, transactional store, not a browser-accessible Sheet or in-memory Map:
- Grants: opaque grant ID, ticket ID, normalized bound sender, grant version, independent verification method, verified-adult flag, consent confirmation/time, verified time, expiry, revocation. Only trusted owner/authorization service may create, update, or revoke a grant. Exclude retired grant records from the active-grant lookup, but retain audit history according to approved retention.
- Cases: exact ticket ID, bound sender, monotonic case revision, consent active, allowed status, and optional owner-approved answer version, case revision and approval timestamp. Source data remains in the restricted owner store.
- Outbox: durable unique signed event key and logical once key, authenticated account/number identity, exact sender, ticket ID, action, locale, inbound expiry, grant/case/answer revisions, minimal approved body, state and unique provider ID. Store the minimum necessary content and do not log or publish it. Body is cleared upon a completed attempt or suppression.
- Transaction: serializable concurrent authorization reads and writes; atomic commit/rollback on failure and unique event/once/provider indexes; no network side effects inside the transaction; never automatically retry an ambiguous attempt. Reconcile stale SENDING claims deliberately.
- Read permissions: do not share the private grants/cases/outbox or their data in GitHub/public dashboards/sign-up forms. Operational logs contain only aggregate states/counts. Keep retention and access review explicit.

## Acceptance still needed
- Owner-bound durable storage adapter + independent grant issuance/revocation; verify against concurrency/partial writes, existing ledger and opt-out semantics.
- Explicit adult consent and verified-case handoff; support multiple adults/children without implicit sharing.
- Live test recipient receipt/status/answer followed by provider delivery evidence, opt-out/revocation, and duplicate prevention.
- Confirm form-submission-only receipt behavior: pending until an eligible request/approved template, no unsolicited messages.
- Real production onboarding and separate rollback reviewed; no account deletion or activation in this change.
- This module deliberately does not handle credentials, callback verification, live transport, independent OTP delivery, or grant issuance. Unit fixture serializes requests in memory; it does not demonstrate durable production storage.

## Disk-backed acceptance evidence
The synthetic `private-case-store.integration.test.mjs` uses Node 24 SQLite with file-backed persistence, rollback and unique event/once/provider keys. It verifies receipt state across close/reopen, suppression on revocation, atomic rollback, and no repeat after an ambiguous attempt. The fixture is **test-only**; its file store is not suitable for ephemeral serverless production, and it implements neither real identity verification nor production data access. Run `node --test private-case-workflow.test.mjs private-case-store.integration.test.mjs` from this directory. Production work remains gated on an owner-restricted durable store and live consent/dispatch acceptance.

## Independent confirmation and closure contract

The draft now has a separate `confirmPrivateResolution` transaction. The trusted dispatcher must derive an explicit learner/adult-guardian confirmation event and the exact answer event from a previously authorized conversation, not a client-created flag, free text identifier or ticket number. This is not a public endpoint and must not be enabled without a genuine verified grant issuer and one exclusive signed dispatch path.

- Queue records a digest of the approved body in the private outbox. Provider acceptance does not count as delivered. A verified, account-matched delivery event records the first delivered timestamp.
- Closure rechecks the exact adult grant, active consent, ticket, sender, account, current case revision, current answer version and digest; receipt, acceptance, changed answer, opt-out, revoked/expired grant, or a confirmation not strictly later than observed delivery holds the case open.
- The persistent adapter must implement `getResolution(eventKey)` and `closeCase(ticketId, expectedRevision, evidence)` inside the existing serializable transaction. Atomically persist a unique closure event and unique ticket/revision evidence, update only that exact case revision to closed and increment its revision. Never put user text or answer bodies in the closure evidence. On error, roll back together; on an exact repeated event, return duplicate without sending.
- Cross-action event replay is rejected. A future trusted dispatcher must consume this closure event exclusively, never also route it to a public or private reply.
- Local tests include disk-backed persistence through restart, atomic rollback, provider acceptance vs actual confirmed delivery, approval change and wrong sender; these are synthetic fixtures, **not actual production receipt or closure evidence**. No private-case production storage or automated messaging has been activated.
