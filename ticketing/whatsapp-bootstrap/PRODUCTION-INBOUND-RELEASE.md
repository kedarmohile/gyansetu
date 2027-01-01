# Draft production inbound guidance (not activated)

This is a separate mode, disabled by default. Existing test mode continues independently. This is not a complete production release: private status verification, consented ticket/receipt delivery, owner-draft dispatch, unresolved case handling and operational capacity require separate end-to-end acceptance.

Public replies are sent only to the same number that initiated a signed, fresh, matching WABA/phone-number inbound event. The private ledger records an event and claims its exact approved reply before transmission. No unsolicited messages, templates, raw questions, voice downloads, ticket IDs, case details, bulk recipient lists, or personal data in logs. New contacts select Marathi/Hindi/English and receive the form. Registered phone matches may receive only general education guidance; identity must be independently verified before any ticket details are disclosed. A match is not verification. Human review requests are directed to the form (where private triage and Markdown export live).

## Release prerequisites
- Preserve and verify the current live test deployment, source and rollback.
- Test-only environment must remain on its existing test account and ledger until regression and real delivery evidence are complete.
- Production must use the actual independently verified production WABA and phone ID, a distinct least-privilege server-side token, and a dedicated private owner-controlled ledger deployment and secret. Verify the storage is truly separate; distinct deployment URLs alone are not enough. Keep API credentials in server secrets, never in the repository or Sheet.
- Deploy the additive language ledger version in an isolated production ledger and verify it uses the expected schema; legacy private records must not be overwritten.
- A future production deployment can activate `GS_WHATSAPP_PRODUCTION_INBOUND` only after real test-mode regression, non-destructive phone onboarding, business account messaging eligibility, privacy/consent, owner alert and independent case-authorization acceptance. Do not enable test mode and production mode together. No credential values or real identifiers in this public document.
- Use server configuration fields `GS_PROD_PHONE_NUMBER_ID`, `GS_PROD_WABA_ID`, `GS_PROD_META_ACCESS_TOKEN`, `GS_PROD_LEDGER_URL`, `GS_PROD_LEDGER_HMAC` and existing private registry configuration. These names are not credential values. Sender matching and outbound recipient validation are mandatory.
- Verify event acceptance, provider acceptance and actual delivery as separate checkpoints. Duplicate or ambiguous provider outcomes are not automatically resent. Check private ledger capacity and keep only the minimum data needed with a reviewed retention policy.
- A production mode issue can be shut off by disabling its feature flag and rolling back; no migration or account deletion is part of this change. 

Actual WhatsApp voice-note transcription, sending templates after a service window, automatic private receipt delivery and conversation-specific status remain unavailable in this patch. Local tests use exclusively synthetic messages.
