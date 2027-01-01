# Consolidated P0 release activation

Keep the previously working WhatsApp test deployment unchanged. Do not rotate tokens, change the webhook URL, recreate Google credentials, or register a production number in this release.

## Owner-bound script upgrade

1. Open the existing private intake-spreadsheet-bound GyanSetu Automation Engine as the project owner. Confirm the account before editing.
2. Back up the existing GyanSetuFormTriage.gs, GyanSetuMarkdown.gs and GyanSetuIntakeContext.gs (private).
3. Replace GyanSetuFormTriage.gs with the generated file in this release, and replace GyanSetuMarkdown.gs and GyanSetuIntakeContext.gs as a compatible set. Do not paste the separate runner, or duplicate existing functions. Keep the existing WhatsApp Ledger file and deployment unchanged. The new helper is shared by the three private scripts. Verify the exact deployed code in a synthetic copy before applying to the owner-bound project.
4. In Script Properties, set the optional GS_TEST_TICKET_IDS to a comma-separated list of confirmed rehearsal ticket IDs from the private dashboard. Do not publish those IDs. This excludes rehearsals from owner alerts, not dashboard totals.
5. Save and run gsP0Triage, then gsP0ExportMarkdown. Verify that existing cases are not duplicated.
6. Before enabling any owner alert, confirm the intended recipient and that the rehearsal exclusions are set. Run gsP0ConfigureAlerts only if the owner alert trigger has not already been configured. An owner digest is held until a unique unresolved case has a completed private brief with the exact expected content, filename and link, verified owner-private in the configured folder. Missing exporter, duplicate or noncanonical intake links, ambiguous records, stale or shared files are held; already marked sends are withheld.
7. Validate a fresh synthetic escalation, a known guidance case, and an unregistered WhatsApp conversation. Use only designated test contact(s) and consented data. Retain the existing test-only restrictions.
8. Independently verify the private file and actual delivery before recording success. Exclude rehearsal tickets from any public dashboard metrics.

## Release gates

- Ticket registration: live rehearsal confirmed.
- Known guidance draft: live rehearsal confirmed; delivery not established.
- Human exception: live rehearsal reached HUMAN REQUIRED and a Markdown link was recorded; independent Drive access verification remains pending.
- Notification duplicate/ready conditions: local tests passed; owner email not yet live verified.
- Phone-linked replies and receipt acknowledgment: real end-to-end validation pending.
- Production launch: not authorized by this checklist; do not expose applicant details publicly.

Rollback: restore all three previous private script versions as a compatible set. Do not delete records or change the working webhook configuration.
## Integrity acceptance (owner-only)

- On synthetic rows only, add a duplicate valid ticket ID and a distinct ticket sharing an intake row. Confirm neither ambiguous association causes a new draft, private context or brief; a noncanonical alias such as `02` must not bypass this hold.
- Test missing, duplicated, shared, tampered and stale Markdown files in a temporary owner-private fixture. No email should be sent for any invalid file; never edit real case files to perform a test.
- After synthetic review, verify real registered receipt, independently approved response, provider delivery and learner confirmation separately. Do not mark a case resolved merely because a draft or provider API acceptance exists. Do not enable unverified private messaging or new outbound templates.
- These scripts are owner-bound, not GitHub Pages or Vercel runtime code; merging does not prove that an Apps Script installation or its scheduled triggers have been updated.
