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