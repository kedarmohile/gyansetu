# GyanSetu P0 — consolidated release gates

## Baseline
The WhatsApp test-recipient reply has been observed working. Keep the working deployment intact. Test mode is not public production. Never deploy a diagnostic-only source bundle over the functioning endpoint.

## Gate 1: lifecycle (test recipient)
Run `node --test guidance-engine.test.mjs knowledge/engine.test.mjs ticketing/whatsapp-bootstrap/release-acceptance.test.mjs` from the repository root. The synthetic suite does not call Meta or Google and does not prove live operation.

| Scenario | Required evidence |
| --- | --- |
| Contact before form | Marathi form link, no unsolicited ticket |
| Valid form | One durable ticket ID and private registry row, same number normalized |
| Existing contact | Match phone; do not reveal private case data without separate verification |
| Routine query | Actionable next step, source, honest delivery state |
| Unknown query | Clarify or research before escalating |
| Genuine exception | Private pending brief, one redacted Markdown file and owner-only alert |
| Delivery | Accepted vs delivered separately; duplicate event does not resend |
| Failure | Retry safely or reconcile ambiguous outcome, preserve case |
| Opt out | Persist and suppress future replies |
| Closure | Confirm with applicant, record closure; do not mark resolved merely because a draft exists |

Use a designated adult test account and synthetic questions only. No student records in GitHub or public logs. A phone match is routing, not independent case authorization.

## Gate 2: public launch
- Remove mandatory reference copying; request adult WhatsApp number with country code on the form and use the same number for subsequent contact.
- Validate private form, authoritative ticket creation, triage, Markdown generation, and owner queue together.
- Connect receipt/status and follow-up after consent, independent case verification where needed, and provider messaging eligibility. Keep test recipient restriction until validated.
- Confirm public number onboarding, approved templates if required and any message costs before enabling public delivery. Do not migrate or disconnect an existing WhatsApp Business number without a reviewed migration/coexistence plan.
- Production deployment must include the entire reviewed runtime and a documented rollback. No public case data: public dashboard only aggregate metrics.
- Owner digest only for cases actually requiring human judgment; operator failures remain visible separately.

## Gate 3: guidance depth (channel-by-channel)
Channel 1: after 10th/12th, science/commerce/arts/vocational choices, subject prerequisites, marks ranges as options rather than promises, admissions, entrance exams, local institutions, scholarship/funding routes, job outcomes, simple next steps in Marathi/Hindi/English.
Then professions, higher education/funding, agriculture, business/export, skills/employment, English/AI, and adult/parent/teacher support. Each pathway needs a dated authoritative source, eligibility caveats, expiry/revalidation, and a practical ordered plan. Avoid invented dates, fees or guarantees.
WeMakeScholars is a referral resource unless a formal integration and data-sharing arrangement is verified. No applicant data forwarded without consent.

## Change control
Group coherent changes into reviewed, tested batches. Record real live acceptance separately from mock tests. No repeated credential changes unless a specific diagnostic identifies a need. Keep the public number and private Sheet owner unchanged until the cutover is verified.
