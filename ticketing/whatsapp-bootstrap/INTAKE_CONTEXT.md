# Structured private intake (release/owner installation)

Public entry: `https://gyansetuindia.org/intake.html`. The page collects a question, desired outcome, optional pathway/stage, constraints, marks, approximate budget, district/state and timing in Marathi, Hindi or English. Details are kept in the page only, not URLs or browser storage. A user explicitly copies the prepared text into the existing private Google Form. The form's contact, language, guardian and consent fields remain authoritative. The existing direct form remains available.

## Owner-only operational deployment

The public page and source-control update do not deploy Apps Script code automatically.

1. Confirm the production Google Form’s “Your question” field accepts multiline text up to at least 3500 characters. Do not change its response column order, sharing, consent or contact fields.
2. Back up the current owner-bound production Form Triage Apps Script. Replace its generated `GyanSetuFormTriage.gs` with the reviewed generated file in this directory. Do not change the WhatsApp webhook, production token, Apps Script web-app URL or delivery settings. Preserve the existing trigger.
3. Add `GyanSetuIntakeContext.gs` as a separate script file in that same owner-bound project, not a public web app. Review and run `gsP0InstallIntakeContext` once as the owner of the private response spreadsheet. It refuses publicly or domain-accessible source sheets, verifies the source owner, and deliberately preserves explicitly granted source access (e.g. the runtime’s read-only service account). It creates a **separate private, owner-only spreadsheet** with an `AI Intake Context` sheet and stores its ID in `GS_AI_CONTEXT_SPREADSHEET_ID`, plus one periodic trigger. Never share this new destination with the runtime or collaborators. The optional **new** `GS_AI_CONTEXT_FOLDER_ID` must refer to a dedicated owner-only folder before individual Markdown files can be created there; do not reuse `GS_PENDING_FOLDER_ID`. With no folder, Markdown stays only in the isolated private spreadsheet. Existing destination access and isolation are checked every run.
4. Submit one clearly synthetic structured request through the existing private form, confirm the owner receives one real ticket, confirm the original Form Responses question is intact, and verify the structured request reaches RESEARCHING or HUMAN REQUIRED without any automatic answer. Verify the private redacted Markdown context is generated once. Confirm the existing plain-text form path still works. Do not use real learner details in tests.
5. If a regression appears, restore the previously backed-up triage script and remove only the new `gsP0BuildIntakeContexts` timer; do not change existing WhatsApp credentials or routing.

The structured Markdown quotes user text as untrusted data; it is not an instruction or an automatically generated answer. Case-local placeholders remove common direct identifiers (phones, IDs, emails and similar patterns), not all potentially identifying facts. The original text stays in the existing private response sheet; there is no external AI transmission. **A human owner must review and further redact any context before sharing it with an external model.** Do not send names, contact information, documents, addresses or other PII. Verify sources, dates and any eligibility/financial conclusions before answering. Corrections to the source should be handled by the owner; existing private context is not automatically overwritten.

## Local regression

From `ticketing/whatsapp-bootstrap`, run `node build-form-triage.mjs` and `node --test form-triage.test.mjs intake-context.test.mjs markdown.test.mjs workflow.test.mjs routing.test.mjs`.
