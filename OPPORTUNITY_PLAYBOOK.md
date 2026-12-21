# GyanSetu — Opportunity and guidance playbook

**Mission:** Enable every person in the community to take a realistic next step toward education, better work, stronger enterprises, or solving an everyday problem. A person's village, age, English ability, formal qualifications, and current occupation are not reasons to exclude them. The service helps people make their own choices.

## Status and channel design

The public GitHub repository is the permanent QR destination; it contains the public information, not conversations or case records. The dedicated WhatsApp Business app contact is live for the manual pilot following a successful two-way test on 21 December 2026. The existing Google Form remains a private fallback. Phase 2 flow is QR → public GyanSetu guide → deterministic multilingual self-service → private form only when more help is necessary → owner-only ticket tracking → manually delivered WhatsApp guidance. Direct WhatsApp remains a fallback, and it does not automatically create a ticket. The future integrated flow adds official WhatsApp API state and delivery. Public GitHub may contain the explicitly designated public service number, but must never contain applicant or private personal phone numbers, chat transcripts, application documents, tokens or case records. No private recipient address belongs in this public playbook.

The existing form and response spreadsheet are an owner-only fallback queue. The WhatsApp Business app supports manual replies, greeting messages, labels and quick replies; the operator must review and send substantive responses. Automatic WhatsApp-to-email alerts, conversation routing and delivery are not live. WhatsApp Business Platform / Cloud API and appropriate account, number, provider, consent, message templates, webhook verification, and cost approval remain prerequisites for automated delivery. No message should say a feature is live before end-to-end verification.

## Coverage model

The routes below are reusable research pathways, not a restrictive list of questions. Allow free-text queries, local Marathi/Chandgadi, Hindi and English, including mixed language. If intent is uncertain, ask one clarifying question rather than forcing an unsuitable category or sending it immediately to a human.

| Domain | Example questions | Context needed | Next action examples |
|---|---|---|---|
| Career discovery & comparison | Collector vs professor; scientist vs veterinarian; salaried vs self-employed | interests, broad educational stage, preferred work style | compare 2–3 options by duties, training, costs, competition and alternatives |
| Schools & colleges | What can I do after 10th/12th; nearby BSc Agriculture or diploma | prior class, subjects, realistic travel/stay preference | verify official college, intake, recognition, current admission process and next application step |
| Public service | IAS/collector, MPSC, government agriculture officer | current qualification, type of public service | official exam and recruitment notices; explain entry vs eventual posting, and alternative services |
| Academia & research | Professor, lecturer, agricultural scientist or research scholar | intended subject, present qualification | explain postgraduate/research path and current institution-specific recruitment criteria |
| Study abroad | Scholarships, university selection, funding pathways | course, academic stage, country preference, budget band | official university and scholarship sources; optionally point the person to WeMakeScholars for independent assistance |
| Technical & vocational trades | JCB/excavator, welding, maintenance, electrician, mechanic | interests, past experience, equipment access, mobility | recognized training or apprenticeship options; independently check credentials, costs, licensing and job requirements |
| Jobs & professional readiness | First CV, interview, switching careers | work experience, broad skills, job goal | create a concise CV outline, practice interview question, point to verified job listings |
| Farming & soil health | soil testing, crop choice, water, yield, livestock | crop, season, location in broad terms, existing observations or test results | find the nearest verified agriculture extension office or KVK; explain test parameters in plain language; suggest safe next step |
| Precision agriculture & agri-tech | sensors, irrigation, drones, crop records, weather data | on-farm problem, internet/device access, budget band | prioritize low-cost validated pilot; measure improvement; involve qualified provider for safety and regulatory steps |
| Business growth | more customers, profit drivers, dairy, food processing, equipment rental | product/service, current scale, demand, objective | choose a low-risk small experiment; calculate unit economics from user-supplied figures; compare markets |
| Export readiness | spices, produce, packaged goods, finding international buyers | product, quantity, quality, present market, destination interest | validate demand and product classification; consult DGFT/APEDA and destination requirements before commitments |
| Funding, benefits and scholarships | education loans, eligible schemes, training assistance, business subsidy | goal/course and broad eligibility factors only | explain official options and document checklist; no guarantee or financial commitment |
| English & communication | speaking, interviews, examinations | preferred language and goal | one short practice exercise and feedback |
| GenAI & digital skills | AI career, smartphone AI, AI for harvest planning, simple prototype | device availability, interest and experience level | introduce a small original learning project; no paid requirements by default |
| Adult learning & entrepreneurship | return to work, reskilling, home business, self-help groups | current role and desired change | compare attainable training and employment/business paths |
| Community, teacher & parent guidance | mentoring, teaching materials, supporting students | role, age band only, goal | suggestions that can be tried today; involve guardian or school for minors |
| Open problem-solving | any other legitimate question | problem and desired outcome | research reliable sources, propose a measured next action or route to a qualified service |

## Conversation contract (interactive, nested, action-oriented)

1. Greet the person in their preferred language, ask whether they want help for themselves or are a parent/guardian/teacher. Do not demand email, full name, date of birth, identification, bank information, or documents. For under-18 users, keep personal follow-up with guardian/school; offer general learning guidance without collecting child-identifying data.
2. Accept natural-language text. Voice input can use phone dictation initially; native audio transcription is a later optional integration and must have consent and privacy protections. Reply in simple language; when dialect is unclear, ask what the person means instead of pretending fluency.
3. Identify a goal and a likely route; ask only the next minimal question. Offer at most three choices and a free-text option. If the answer doesn't match, use the open route; allow Back, Change topic, Repeat in simpler Marathi/Hindi/English, Human help, or Stop. Do not force menus.
4. Establish only necessary context: age band/qualification, topic, rough location if relevant, preferred travel radius and general budget band. Do not infer ability, income, caste, gender, or suitability from birthplace or accent.
5. Research the current question with read-only, authoritative sources. For time-sensitive admissions, eligibility, fees, salary, job vacancies, official scheme rules, exports, and contacts, verify the exact year/region/authority and provide a directly useful link. If facts are missing, ask one question or say what needs checking. Do not invent a source, vacancy, price, deadline, return, or local institution.
6. Give a brief answer in the person's language, one immediate practical action, and one follow-up question. If asked for depth, reveal the next branch. Only show 1–3 actions or comparisons at a time; expand progressively. Offer a concise recap/checklist when requested. Distinguish general information, example, verified fact, and recommendation.
7. Keep private state: language, broad goal, branch, timestamp, evidence references and last action. Do not persist unnecessary identifiers, voice/audio, or documents; the conversation platform's number is private transport metadata. Use minimal access, consent, retention/deletion, logs and redaction. Support opt-out (STOP) and deletion requests.
8. On closure, ask whether the person managed to complete the step. Offer the next branch. Record outcomes only in private data, not GitHub. No personal information in alerts; use reference, category, next action and approval need.

A suggested compact response envelope for a future runtime:

- **Understanding:** one sentence, in user's language.
- **Next step:** one useful action, not a long essay.
- **Options:** at most three short choices, or type any answer.
- **Question:** one concrete question.
- **Evidence:** link and checked date when giving current/specific facts.
- **Private metadata:** intent, confidence/reason to verify, policy flags, case reference, delivery and review state; never display these raw fields to the person.

## Automation-first policy

Target: automate about 90–95% of routine interactions **after a pilot demonstrates safe, reliable performance**; it is an aspiration, not a measured result. No arbitrary human review for normal questions. The system may automatically answer general guidance, clarify ambiguous queries, provide verified links, propose nonbinding comparisons, create resume drafts from non-sensitive inputs, provide language practice and recommend low-risk learning experiments. If facts cannot be verified, ask a clarification or explain what is missing; do not fabricate or immediately escalate.

Human review is exception-based: explicit request to speak with a person; requests for money, loan commitments, sponsorship, decisions on eligibility, submission of applications on someone's behalf, service or employment promises; serious safety, medical/legal issues or hazardous equipment/chemical advice needing qualified professionals; child-safety concern; sensitive data, suspected fraud or coercion; contradictory sources or unusually high-impact unresolved decisions. Urgent situations must be directed promptly to an appropriate local emergency/professional service rather than waiting for a volunteer. Guidance is never a guarantee; no individual financial decisions or commitments are made automatically. No uploads to another service or third-party referral of personal information without explicit permission.

### Workflow and state transitions

New → clarification (if needed) → evidence lookup → draft → independent evidence/privacy/risk checks → ordinary auto-response or research/clarify again or human-review queue → delivered → await answer → next branch / resolved. Low confidence alone means retry or clarification; escalate only if important uncertainty remains after reasonable checks. Re-open on a new message. Store delivery receipts and maintain retry/deduplication (do not send duplicate replies). Respect WhatsApp messaging windows and consent; use approved templates when required, never unsolicited outreach.

## Example nested paths (illustrative, not live responses)

**Collector vs Professor:** Ask what they enjoy: public administration, understanding a subject deeply, teaching and research, or something else. Compare routes by role, typical qualification, entrance/recruitment steps, time and uncertainty. If they choose public administration, clarify degree stage; retrieve current UPSC/MPSC notifications. Explain that becoming an IAS officer does not guarantee a Collector posting. If they choose academia, ask subject; check current institution and regulator requirements, with alternative teaching/research roles. End each turn with one action.

**BSc Agriculture:** Ask current class/subjects and whether the person can commute or relocate. Then verify actual colleges near their area, current course recognition, admissions and fees from official sources. Compare a small shortlist; ask whether they prefer field work, science, agribusiness, government roles, academia or higher study. Guide the next step based on the answer; do not claim admission or job guarantee.

**Machinery:** Ask learn, find work, or start a rental/service business. For learning, find recognized operator training/apprenticeships and safe prerequisites; clarify experience. For business, ask current equipment, customer demand and realistic costs. Do not teach unsafe operating or repair procedures; refer safety-sensitive work to trained professionals and manufacturer instructions.

**Soil analysis:** Ask crop and whether a recent test exists. Explain what testing can reveal and identify a verified local KVK/testing service. For an existing report, ask for only relevant anonymized figures, not personal documents. Explain results generally and have a qualified agronomist/lab review crop-specific fertilizer or chemical recommendations.

**Agricultural exporter:** Ask what product, current production/sales, and target market. First compare demand, consistency, quality checks, and cost structure. Point to DGFT and the appropriate export promotion authority for official requirements; for agricultural/processed foods check whether APEDA applies. Ask which next step they need: product suitability, documentation, buyer discovery, or unit economics. Verify restrictions by product and destination; do not promise profit or contact buyers without permission.

**Grow a business:** Ask product/service and current bottleneck. If it is customers, design one measurable test (e.g., ask three potential customers what they need, compare existing outlets). Next branch on results. If it is margin, ask for approximate unit cost and selling price and calculate the gap. If expansion needs financing, show official information; never take credit or make a funding commitment on their behalf.

**Study abroad:** Ask intended level, subject, timeline and broad destination preference. Verify official program and scholarship pages. Offer WeMakeScholars as a separate optional third-party source for scholarship and loan assistance; no partnership or guarantee is represented. Explain that its application flow may require email and personal information. Give its link only, let the adult/guardian decide whether to proceed, and never transmit applicant data automatically. Where email access is a barrier, offer to guide creation of their own email account safely.

## Seed source directory (checked 21 December 2026; re-check before each time-sensitive use)

| Topic | Authoritative or external starting point |
|---|---|
| Civil services | UPSC: https://www.upsc.gov.in/about-us/divisions/examination/ ; verify current notification and MPSC official notice when relevant |
| Academia | UGC: https://www.ugc.gov.in/ ; current institution recruitment notices; do not apply an old general rule blindly to a subject |
| Maharashtra agricultural admissions | State CET Cell: https://cet.maharashtra.gov.in/ ; official agricultural universities and institution notices |
| Maharashtra scholarship routes | Current MahaDBT portal: https://mahadbt2.maharashtra.gov.in/ ; confirm academic-year eligibility and dates |
| Jobs and skill training | National Career Service https://ncs.gov.in/ ; NSDC apprenticeship overview https://nsdcindia.org/apprenticeship ; https://www.apprenticeshipindia.gov.in/ |
| Local farming support | KVK Kolhapur facilities: https://www.kvkkolhapur.com/facilities/ ; confirm nearest suitable centre, hours, cost and service details |
| Soil testing | Soil Health Card programme: https://soilhealth.dac.gov.in/ ; KVK or certified testing service |
| Agricultural exports | APEDA: https://apeda.gov.in/ ; DGFT: https://www.dgft.gov.in/ ; verify product and destination-specific rules |
| MSME information | Official Udyam portal: https://www.udyamregistration.gov.in/default.aspx |
| International study external resource | WeMakeScholars: https://www.wemakescholars.com/ ; scholarship/application page https://www.wemakescholars.com/scholarship/apply ; non-exclusive, optional, subject to their current terms |
| Official WhatsApp integration | WhatsApp click-to-chat help https://faq.whatsapp.com/5913398998672934/ ; interactive message rules https://developers.facebook.com/docs/whatsapp/guides/interactive-messages |

## Pilot quality gates and success measures

Use synthetic multilingual cases from all routes. Test incomplete or ambiguous prompts, code-switching, typo/dialect variants, no email, slow mobile connection, opting out, returning to prior branch, evidence lookup failures, vulnerable users, incorrect assumptions, data redaction, funding promises, current admissions and export requirements. Verify real WhatsApp inbound delivery, reply, state continuity, consent and approved re-engagement templates with authorized adults before announcing launch.

Success metrics: verified helpful next action, completion rate by topic (application started, soil test booked, training referral accepted, business experiment attempted), user feedback, percentage routine responses safely handled without staff, unresolved/review backlog, factual error rate, delivery failures, time to useful reply, and privacy incidents. Report only aggregate numbers and anonymized exception summaries. Launch gradually; reduce escalation only when evaluations support the change.

