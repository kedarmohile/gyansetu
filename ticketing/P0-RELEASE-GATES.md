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

## Launch acceptance matrix — evidence checklist

This checklist records live acceptance independently of offline or mocked tests. Use fictional requests and only consenting designated adult test accounts. Record pass/fail and date in the public checklist; keep contact details, private ticket references, credentials, delivery identifiers, private file links and screenshots containing applicant data in the restricted operational workspace.

| Gate | Acceptance check | Evidence required |
| --- | --- | --- |
| A1 | Public site home, guide, fees, public progress, privacy, terms and deletion pages; navigation and mobile/desktop accessibility | Open pages and test form/contact links |
| A2 | All three languages, grouped pathways and device/browser dictation fallback | Confirm navigation and language controls |
| A3 | Fee planning: tuition, living costs, commute, meals, exam/books/equipment, connectivity, personal/health, contingency, inflation and confirmed awards | Check editable assumptions, independent total and estimate labels; no implied guaranteed aid or invented institution-specific fees |
| A4 | Public metrics | Approved aggregate-only data, minimum group thresholds and rehearsal exclusions |
| B1 | Official test transport | Real reply received by the designated adult test recipient; independently verify acceptance and delivery |
| B2 | Language conversation | Numbered Marathi/Hindi/English selection independent of greeting, Arabic/Devanagari digits, persistence, reset, dictation fallback and opt-out |
| B3 | First contact | Correct form link; no unsolicited registered ticket |
| B4 | Form submission | One durable authoritative ticket, stable record identity, normalized adult phone and consent |
| B5 | Registered/shared number | Safe navigation; independent verification before private case disclosure, including guardian verification for minors |
| B6 | Receipt and follow-up | One consented, independently verified ticket acknowledgement within provider eligibility and actual delivery recorded |
| B7 | Known topic | Actionable localized next step and current source; no fabricated eligibility, fee, deadline or guarantee |
| B8 | Ambiguous question/current evidence unavailable | Clarify or research first, escalate only when necessary |
| B9 | Human exception | One redacted private Markdown file linked to ticket; verify authorized owner access and single exception-only notification; routine drafts trigger no alert |
| B10 | Duplicate event or callback | No duplicate ticket or outbound reply; delivery and closure remain distinct |
| B11 | Outage/uncertain send result | Honest failure state, safe retry where applicable and reconciliation before resending ambiguous outcomes |
| B12 | Opt-out, consent withdrawal and data deletion | Durable suppression, including follow-ups; independent authorization and private request handling |
| C1 | Production-number onboarding | Official eligibility, coexistence or migration plan; preserve current number/account until controlled cutover |
| C2 | Messaging operation | Approved templates where needed, documented messaging eligibility, costs and approved budget; form intake alone does not imply an open messaging window |
| C3 | Runtime integrity | Least-privilege persistent credentials, rotation plan, durable case/language/consent/delivery state, limits and reconciliation; no credential values in source or public logs |
| C4 | Controlled release | Entire reviewed runtime, verified rollback, repeated end-to-end rehearsal on intended production number, no applicant details exposed |
| C5 | Public service claims | Update manual/test labels only when the corresponding automation is genuinely live and independently verified |

Existing activation documentation records a live rehearsal of registration, guidance draft and human-required Markdown link; this is not independent proof of private file access, owner notification or applicant delivery. [Language preference work](https://github.com/kedarmohile/gyansetu/pull/8) is staged. Do not infer production readiness from a successful build, synthetic suite, or Meta submission acknowledgement.
