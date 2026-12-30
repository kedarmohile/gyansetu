# Consolidated P0 release activation

Keep the previously working WhatsApp test deployment unchanged. Do not rotate tokens, change the webhook URL, recreate Google credentials, or register a production number in this release.

## Owner-bound script upgrade

1. Open the existing private intake-spreadsheet-bound GyanSetu Automation Engine as the project owner. Confirm the account before editing.
2. Back up the existing GyanSetuFormTriage.gs (private).
3. Replace only GyanSetuFormTriage.gs with the generated file in this release. Do not paste the separate runner, or duplicate the existing functions. Keep the existing Markdown and WhatsApp Ledger files.
4. In Script Properties, set the optional GS_TEST_TICKET_IDS to a comma-separated list of confirmed rehearsal ticket IDs from the private dashboard. Do not publish those IDs. This excludes rehearsals from owner alerts, not dashboard totals.
5. Save and run gsP0Triage, then gsP0ExportMarkdown. Verify that existing cases are not duplicated.
6. Before enabling any owner alert, confirm the intended recipient and that the rehearsal exclusions are set. Run gsP0ConfigureAlerts only if the owner alert trigger has not already been configured. An owner digest is held until a unique unresolved case has a completed private brief; already marked sends are withheld.
7. Validate a fresh synthetic escalation, a known guidance case, and an unregistered WhatsApp conversation. Use only designated test contact(s) and consented data. Retain the existing test-only restrictions.
8. Independently verify the private file and actual delivery before recording success. Exclude rehearsal tickets from any public dashboard metrics.

## Release gates

- Ticket registration: live rehearsal confirmed.
- Known guidance draft: live rehearsal confirmed; delivery not established.
- Human exception: live rehearsal reached HUMAN REQUIRED and a Markdown link was recorded; independent Drive access verification remains pending.
- Notification duplicate/ready conditions: local tests passed; owner email not yet live verified.
- Phone-linked replies and receipt acknowledgment: real end-to-end validation pending.
- Production launch: not authorized by this checklist; do not expose applicant details publicly.

Rollback: restore the previous private triage script version. Do not delete records or change the working webhook configuration.

## 27 December 2026 — private triage integrity update (not activated)

- Draft change: duplicate ticket identities, shared intake-row mappings and noncanonical row references are held rather than copied into Case Updates and Pending Briefs. Review ambiguous mappings in the private dashboard; do not blindly sort or reassign form rows.
- The owner digest checks for the uniquely named, owner-private Markdown file in the configured private folder, verifies the recorded link, current redacted contents and sharing, and holds any unverified file. Missing exporter/folder, tampered/shared files or duplicates never mark the alert as sent. Drive checks are bounded to 100 candidates and 50 qualifying alerts per invocation; a blocked queue requires owner review. Existing manual records and alert marks are unchanged.
- 37 synthetic tests passed across triage, Markdown and guidance workflows. These are not live mail/Drive or applicant-delivery acceptance.
- Activation: after reviewed release approval, update both the generated FormTriage and separate Markdown scripts together in a private synthetic sheet/folder copy first. Confirm owner-only permissions and an exception-only notification, then install the reviewed files in the actual owner-bound project. Keep the existing production ledger, webhook, Meta credentials, number and deployment unchanged. No web-app deploy is needed for these owner-bound triggers. Use the restricted dashboard for any pending duplicate or stale-file reconciliation. Do not publish case details.
