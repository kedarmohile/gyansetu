import {renderFirstJob} from './first-job.mjs?v=20261225-1';
// Practical progression records. Validate employment and licensing against official
// references on the existing audit panel; these are not provider fee quotations.
export const CAREER_PROGRESSION = {
  "science": [
    "PCM/PCB/PCMB: confirm degree eligibility before changing subjects; complete laboratory journals and board practicals.",
    "Compare engineering, medicine, BSc and diploma admission routes using actual subject marks and exam rank; retain a backup offer.",
    "Budget repeat entrance exams, coaching only if needed, practical kit, travel, hostel and first semester deposit; record accepted offer and timetable."
  ],
  "commerce": [
    "Choose maths where target economics, finance or analytics courses require it; build a spreadsheet bookkeeping project.",
    "Compare BCom/BBA, CA/CMA/CS and apprenticeships; secure first supervised accounting work with sample reconciliation.",
    "Budget exam registrations, articleship commute, software training and time before stipend; keep marks, internship feedback and offer."
  ],
  "arts": [
    "Choose subjects matching law, humanities, psychology, design or social work; assemble a writing or research portfolio.",
    "Compare degree entry and internships with NGOs, local media, administration or design; preserve alternate college offer.",
    "Budget books, field visits, portfolio/entrance fees, language practice and travel; track completed samples and interview results."
  ],
  "after10": [
    "Decide FYJC science/commerce/arts vs ITI/diploma with subject and trade eligibility; collect leaving certificate and marksheet.",
    "Confirm admission, commute and scholarship before surrendering another seat; review choice after first term.",
    "Budget uniform, tools, travel, deposits and future bridge courses; track fee receipts and progression eligibility."
  ],
  "fyjc-admission": [
    "Check merit, reservation and admission round rules; rank preferred junior colleges and confirm subjects and medium.",
    "Accept allotted seat before deadline, verify documents and join practical timetable; retain waitlist alternative.",
    "Track application fee, uniform, transport, books and tuition instalments; save allotment receipt and reporting instructions."
  ],
  "after12": [
    "Compare admission route, actual entrance scores, prerequisites, accreditation and course length.",
    "Use published allotment rounds, shortlist reach/match/backup options and apply before deadlines.",
    "Budget entrance attempts, application, hostel, deposits and equipment; record offer dates, refund deadlines and loan disbursal."
  ],
  "polytechnic": [
    "Choose approved diploma branch, complete laboratories/industrial placement and maintain project portfolio.",
    "Pursue technician apprenticeship or state lateral-entry engineering process, verifying branch equivalence and vacancy.",
    "Budget PPE, drawing tools, instruments, travel, lateral-entry exam/fees; log apprenticeship stipend and hours."
  ],
  "jee": [
    "Use official syllabus and mock scores to identify specific chapter gaps; verify Main/Advanced eligibility separately.",
    "After scores, compare JoSAA/CSAB/state seats, category and round cutoffs, not predicted guaranteed admissions.",
    "Budget retake, travel, counselling fees and deposit; track rank, choice list, allotment, withdrawal and joining."
  ],
  "neet": [
    "Take official-style mocks and identify chapter errors; verify PCB and admission eligibility in current notice.",
    "Use MCC/state counselling with quota and seat type; compare government, deemed and private offers and bond terms.",
    "Budget application, counselling deposits, hostel, instruments and repeat year; retain fee matrix, allotment and refund terms."
  ],
  "mhtcet": [
    "Separate PCM/PCB group and course-specific eligibility; use timed practice and actual percentile.",
    "Use CAP merit list, preference order and applicable category; retain realistic alternative round options.",
    "Budget application, travel, document verification, seat acceptance, hostel and books; track CAP deadlines."
  ],
  "cuet": [
    "Map actual programme and subject combinations to CUET papers, including university-specific criteria.",
    "Apply to university counselling portals as required; compare subject prerequisites, scores and separate merit lists.",
    "Budget each university application, travel, seat deposits and semester costs; save scorecard and admission dates."
  ],
  "doctor": [
    "Complete recognised MBBS, clinical postings and compulsory internship; check registration requirements with NMC/state council.",
    "Apply for registered medical officer/junior resident roles or eligible PG entrance; document internship and registration before practising.",
    "Budget instruments, scrubs, hostel, exam/registration, relocation and PG preparation; compare stipend, duty hours and service bonds."
  ],
  "engineer": [
    "Complete accredited branch curriculum, lab work, project and industrial internship; choose a role-specific technical portfolio.",
    "Apply for graduate engineer trainee, apprenticeship or GATE/PG route; compare real job descriptions and outcomes.",
    "Budget laptop, software, PPE, certifications, travel and relocation; compare fixed salary, variable pay and bonds."
  ],
  "nurse": [
    "Complete recognised programme and supervised clinical postings; verify state nursing registration and destination language/licensing.",
    "Apply for staff nurse roles; overseas pathways require destination regulator and lawful employment, not just an agency offer.",
    "Budget uniforms, shoes, stethoscope, vaccination/medical, registration, exam and overseas credential assessment; track shifts and placement contract."
  ],
  "ca": [
    "Complete ICAI examination stages and practical training under current scheme; maintain articleship record and required courses.",
    "Compare audit, tax, finance, industry and practice routes after membership; verify certificate of practice if self-employed.",
    "Budget registration, courses, exam repeats, articleship transport and stipend-adjusted living costs; track training completion and membership."
  ],
  "law": [
    "Complete recognised LLB and documented internships; verify State Bar enrolment and AIBE/COP requirements for practice.",
    "Choose chamber/junior advocate, corporate legal, compliance or judiciary examination with separate eligibility.",
    "Budget bare acts, court dress, travel, enrolment, bar exam and low-income early practice; retain internship and case research samples."
  ],
  "architecture-design": [
    "Verify Council of Architecture requirements for architect route; maintain studio drawings, model and supervised project record.",
    "Use portfolio for junior architect/design roles; complete registration where title/practice requires it.",
    "Budget drafting, model supplies, laptop/CAD, printing, site travel and registration; compare internship pay and portfolio rights."
  ],
  "veterinary": [
    "Complete recognised BVSc and compulsory internship; verify veterinary council registration.",
    "Apply for clinic, livestock department, dairy or further specialisation; confirm prescribing and practice scope.",
    "Budget dissection kit, PPE, field travel, registration and practice equipment; compare salary vs clinic capital."
  ],
  "scientist": [
    "Complete relevant degree, lab safety training and reproducible research project; identify masters/PhD eligibility.",
    "Seek project assistant/JRF, industrial R&D or fellowship; build publication/data/code record with accurate authorship.",
    "Budget exam fees, relocation, software, fieldwork and fellowship delays; track funded offer, supervisor and contract duration."
  ],
  "iit": [
    "Choose programme using verified seat matrix and rank; complete labs, projects and internships rather than rely on institute brand.",
    "Compare campus placement, research, GATE, startup or graduate study using branch-specific outcomes.",
    "Budget full semester costs after remission, laptop, travel and interview relocation; record actual offer compensation breakdown."
  ],
  "computer-science": [
    "Build tested software projects with version control, documentation and internship supervision.",
    "Apply for developer, QA, support or cloud roles with role-specific screening and portfolio; avoid paid guaranteed placement.",
    "Budget laptop, internet, optional cloud/certification fees and interview travel; track deployed project and verified offer."
  ],
  "civil-engineering": [
    "Complete surveying, CAD/BIM basics, estimation and supervised site exposure with PPE.",
    "Apply for site engineer, QS, design trainee or government JE roles depending on qualification.",
    "Budget helmet, boots, drafting, transport, software and relocation; track measurement sheets and site supervisor reference."
  ],
  "mechanical-engineering": [
    "Build machining/CAD and quality-control portfolio with supervised workshop exposure.",
    "Seek maintenance, manufacturing, design trainee or apprenticeship; compare tooling and shift requirements.",
    "Budget PPE, instruments, software, workshop travel and relocation; track drawings, inspection records and employment terms."
  ],
  "electronics-engineering": [
    "Complete circuit, embedded and measurement projects with documented test results.",
    "Target test, embedded, telecom or semiconductor trainee roles; choose certifications only if job requires them.",
    "Budget multimeter, components, soldering safety equipment, ESD protection and laptop; compare lab access vs buying kit."
  ],
  "ai-data-science": [
    "Build statistics, Python/SQL and evaluated projects on permitted datasets; document limitations and privacy.",
    "Apply for data analyst, junior ML or software roles, with reproducible notebook and practical assessment.",
    "Budget refurbished laptop, internet and capped compute; avoid unnecessary GPU purchase; track project metrics and salary offers."
  ],
  "upsc": [
    "Track prelims/mains/interview attempts against current age/category/degree rules; practise timed official papers.",
    "Set a review point for state exams, policy research or other graduate work if selection does not occur.",
    "Budget living without wages, exam travel, optional evaluation and interview costs; record mock trends and attempts remaining."
  ],
  "mpsc": [
    "Choose specific post, Marathi and eligibility requirements; prepare state syllabus and stage-specific tests.",
    "After merit/verification, confirm post and posting; maintain backup local employment or related recruitment.",
    "Budget multiple stages, certificate updates and posting travel; save official notice and score record."
  ],
  "ssc": [
    "Choose post-specific tier, typing/skill and medical standards; measure timed mock accuracy.",
    "Apply only to eligible posts, verify appointment and document checks; maintain alternate job applications.",
    "Budget examination trips, typing practice and relocation; log post-wise merit and net salary."
  ],
  "bank": [
    "Practise banking exams, language and interview as needed; keep degree/certificates current.",
    "Compare probation, location, transfer, bond and role before joining; develop bank-specific compliance training.",
    "Budget test travel and bank accommodation deposit; track salary deductions and joining deadlines."
  ],
  "railway": [
    "Identify post and medical category before investing; prepare technical/CBT or aptitude/skill requirements.",
    "Follow official verification, medical and appointment process; seek apprenticeships if qualified.",
    "Budget travel, medical checks and relocation; record notice, result and appointment rather than agent assurances."
  ],
  "police": [
    "Follow post physical, written and medical standards safely; record practice times and documents.",
    "Complete selection, training and probation; compare civil service or security alternatives if ineligible.",
    "Budget running shoes, travel, certificate and relocation; no unofficial recruitment payments."
  ],
  "iti": [
    "Complete NCVT/SCVT trade training, practical records and safety competencies.",
    "Apply for apprenticeship through official portals or entry technician roles; track actual supervised competency hours.",
    "Budget tools, PPE, exam and travel; compare stipend, shift, employer certification and conversion prospects."
  ],
  "cabin-crew": [
    "Verify airline age, education, language, medical and role-specific standards; apply through official careers.",
    "Complete airline selection and mandatory training after offer; compare base, roster, probation and career ladder.",
    "Budget interview clothes, grooming, travel and relocation only; check whether airline covers training and uniform."
  ],
  "collector-professor": [
    "Separate civil service path from academic path; map eligibility and milestones for both.",
    "Choose UPSC/state service versus masters/NET/PhD and faculty recruitment; avoid assuming one qualification substitutes for another.",
    "Model exam attempts, fellowship and living costs separately; track official merit or academic evidence."
  ],
  "collector": [
    "Complete qualifying degree and civil services selection, then service allocation/training based on merit and policy.",
    "District collector is a later posting, not an entry job; track service seniority and official assignments.",
    "Budget preparation, travel, documentation and income gap; compare alternative state administrative careers."
  ],
  "professor": [
    "Complete relevant postgraduate degree and applicable NET/SET/PhD criteria; retain teaching and research evidence.",
    "Apply to institution-specific assistant professor recruitment; compare permanent, contractual and guest roles.",
    "Budget eligibility exams, conferences and relocation; track publications, teaching record and salary terms."
  ],
  "defence": [
    "Verify entry-specific nationality, age, qualification and service-specific medical/physical standards.",
    "Pass applicable exam, selection board, medical and academy training; consider non-military career backup.",
    "Budget official application/travel and preparation materials; avoid unauthorized agents and unrealistic physical programmes."
  ],
  "military": [
    "Separate officer and enlisted routes; use official recruitment entry notices and age windows.",
    "Verify training obligations, service conditions and transition qualifications; maintain education backup.",
    "Budget documents, transport and approved sports kit; track official selection milestones only."
  ],
  "net": [
    "Check subject, postgraduate marks and age rules for the chosen JRF/assistant professor category.",
    "Use score to apply for PhD/fellowship or eligible faculty jobs; NET alone does not award an appointment.",
    "Budget registration, study materials, exam travel and research application; track score validity and funding status."
  ],
  "phd": [
    "Select supervisor and research question, verify funded offer, ethics requirements and programme timeline.",
    "Build research milestones, publications and teaching/industry portfolio, then apply for postdoc/faculty/R&D roles.",
    "Budget fieldwork, software, conference travel, thesis and unfunded months; compare stipend and completion evidence."
  ],
  "iim": [
    "Verify CAT/other programme eligibility and institute-specific shortlisting; practise interviews with actual score.",
    "Compare offer, specialisation, internship and actual placement report, not advertised highest package.",
    "Budget application fees, tuition, hostel, laptop and loan interest; distinguish median CTC from monthly take-home."
  ],
  "hotel": [
    "Complete food safety, front-office/housekeeping or kitchen practicals and industry placement.",
    "Apply to hotels through official careers or apprenticeship; compare department, shift, meals and accommodation.",
    "Budget uniform, shoes, knife kit where applicable and commute; track training hours and stipend."
  ],
  "tourism": [
    "Build itineraries, language and destination knowledge; verify any guide/operator accreditation needed.",
    "Seek travel desk, guide support or operations work; build supervised customer-service record.",
    "Budget transport, device, booking software and required insurance; compare seasonality and net earnings."
  ],
  "adventure-career": [
    "Choose activity and recognised skills training; verify first aid, rescue, supervision and insurance requirements.",
    "Build supervised logged experience through reputable operators; do not lead activities beyond certification.",
    "Budget PPE, helmet/harness or activity-specific gear, renewals, travel and insurance; verify gear inspection records."
  ],
  "merchant-navy": [
    "Verify DG Shipping approved course, medical, STCW and joining eligibility before payment.",
    "Complete required supervised sea service, training record book and competency exams; seek legitimate RPSL recruitment.",
    "Budget PPE, CDC/passport, STCW, medical, exams, travel and unpaid waiting; track approved sea-time and contract."
  ],
  "chef": [
    "Build food safety and kitchen competency portfolio, including supervised prep and service.",
    "Apply for commis/apprentice roles and advance through station competencies; compare shifts and meals.",
    "Budget knives, shoes, uniform, food safety certification and travel; record actual hours, wages and waste control."
  ],
  "events": [
    "Build event budget, supplier list, accessibility and safety checklist; volunteer under supervision.",
    "Target coordinator/production assistant roles; obtain client reference and documented deliverables.",
    "Budget transport, software, communications, equipment rentals and deposits; track invoice, cancellation and profit."
  ],
  "jobs": [
    "Select role and compare eligibility to actual vacancies; prepare skill evidence and job-specific CV.",
    "Track applications, assessments, references and offers; verify company and written employment terms.",
    "Budget commute, interview clothing, relocation, probation income and certification only where requested; compare take-home."
  ],
  "resume": [
    "Collect proof of projects, training and employment dates; create truthful role-specific CV variants.",
    "Submit to verified vacancies, measure response rate and improve portfolio based on feedback.",
    "Budget printing/transport if needed, not paid CV promises; track version, applications and interview invitations."
  ],
  "interview": [
    "Create role-specific examples and practical exercises; rehearse salary, availability and skills evidence.",
    "Review interview feedback, confirm written offer and background checks; negotiate legitimate conditions.",
    "Budget travel, connectivity and clothing; compare net pay/benefits/commute; never pay a recruiter for an offer."
  ],
  "bsc-agri": [
    "Complete recognised degree, practicals, field exposure and soil/crop project.",
    "Seek extension, agri-input, research or agribusiness trainee roles; verify licensing requirements for regulated sales.",
    "Budget field boots, tools, lab travel and exam/PG fees; track field record and supervised references."
  ],
  "soil": [
    "Learn sampling and interpretation using recognised lab procedures; document field location and crop history.",
    "Work with agricultural extension or accredited testing lab; recommend only within competence.",
    "Budget sampling tools, gloves, transport, test fees and calibration; track report evidence and paid service invoices."
  ],
  "agritech": [
    "Build a field-tested prototype with permissions and documented farmer requirements.",
    "Seek incubator, farm pilot or agritech employment; compare service uptime and measured yield/cost outcomes.",
    "Budget sensor, power, connectivity, repair and field visits; track actual recurring cost per farm."
  ],
  "farming": [
    "Plan crop calendar, water and soil tests before seed purchase; compare crops using local market and input data.",
    "Maintain field records, market channel, crop insurance eligibility and contingency plan.",
    "Budget seed, fertiliser, labour, irrigation, transport, rent and crop-loss reserve; calculate seasonal net margin."
  ],
  "dairy": [
    "Confirm fodder, veterinary access, housing, water and milk procurement contract before buying animals.",
    "Build milking hygiene and herd-health records with veterinary support; compare cooperative and direct sales.",
    "Budget animals, shed, fodder, labour, medicines, breeding, power and dry periods; track actual milk revenue."
  ],
  "machinery": [
    "Choose machine based on acres/jobs and hire-vs-own break-even; verify operator training and safety.",
    "Build supervised operation/maintenance record; compare employment, custom hiring or ownership.",
    "Budget fuel, tyres, servicing, insurance, permits, repairs and downtime; track paid hours and depreciation."
  ],
  "college": [
    "Match programme eligibility, official accreditation and current admissions with actual marks/rank.",
    "Shortlist reach/match/backup institutions; contact admissions for written fee and scholarship status.",
    "Compare full course cost, hostel/commute and placement evidence; save offers, deposit/refund deadline."
  ],
  "scholarship": [
    "Check scheme-specific income, domicile, category, institution and deadlines; collect required evidence.",
    "Apply on official portal, track verification and disbursement; renew only if eligibility continues.",
    "Budget fees before reimbursement and document/travel cost; do not count unapproved award as certain funding."
  ],
  "funding": [
    "Obtain actual course offer and annual fee schedule, compare eligible bank/scheme terms.",
    "Compare collateral, margin, moratorium, interest and repayment; verify sanction before making nonrefundable deposit.",
    "Budget interest during study, living, exchange costs and contingency; model EMI with actual sanction terms."
  ],
  "abroad": [
    "Choose destination/programme and official entry scores, degree equivalence, English test and financial evidence.",
    "Apply, obtain conditional/unconditional offer, verify visa rules and work status; compare post-study options by country.",
    "Budget tuition, visa, health cover, flights, accommodation deposit, living, retests, exchange rate and job-search reserve."
  ],
  "business": [
    "Validate demand with real customer interviews and price tests; identify registration/license needs.",
    "Start with small lawful orders, accounting and invoice records; compare revenue against variable and fixed costs.",
    "Budget stock, rent, packaging, payment fees, returns and working capital; record cash conversion and break-even."
  ],
  "startup": [
    "Validate problem and paying customer with low-cost prototype; document consent and ownership.",
    "Seek pilot customers and appropriate funding; track retention and runway before scaling.",
    "Budget legal/accounting, hosting, support, security and founder living; compare actual recurring revenue and burn."
  ],
  "business-setup": [
    "Choose legal form based on liability, ownership and activity; verify official registration and local permits.",
    "Open compliant account, invoicing/accounting, tax calendar and supplier/customer contracts.",
    "Budget registration, advice, licences, insurance, deposits and recurring filings; maintain deadline register."
  ],
  "tech-startup": [
    "Build a narrow tested product with accessible design, privacy and support requirements.",
    "Run customer validation, maintain service reliability and contracts; hire only with demonstrated demand.",
    "Budget hosting, domains, tools, compliance, backups, support and runway; track paying customers and costs."
  ],
  "export": [
    "Choose product, destination, buyer and actual standards, IEC/customs and shipment documentation.",
    "Use verified buyer, safe payment terms and reputable logistics; complete pilot shipment and reconcile cost.",
    "Budget packaging, certification, inspection, freight, duties, insurance, returns and exchange; track landed margin."
  ],
  "food": [
    "Verify FSSAI requirement, local permits, hygiene, labelling and allergen rules before selling.",
    "Start small batches with shelf-life and traceability records; compare sales channels and repeat customers.",
    "Budget ingredients, gas, packaging, tests, wastage, transport, licences and returns; calculate batch margin."
  ],
  "english": [
    "Measure current speaking/listening level; practise daily with recorded role-specific conversation and free resources.",
    "Demonstrate ability through interviews or target exam, using official rubrics and feedback.",
    "Budget data, books, optional tutoring and test/retake if needed; track speaking samples and improvement."
  ],
  "digital": [
    "Learn device safety, files, email, spreadsheets, online forms and privacy with practical tasks.",
    "Build real portfolio such as invoice sheet and application; pursue local support or entry work.",
    "Budget shared/refurbished device, connectivity, repair and training only as needed; track completed tasks."
  ],
  "genai": [
    "Learn prompt evaluation, source checking, privacy, consent and cost control with non-sensitive examples.",
    "Build a verified workflow with human review and documented accuracy; apply skills to real work or portfolio.",
    "Budget capped subscription/compute, connectivity and review time; track error rates and verified outputs."
  ],
  "adult": [
    "Identify literacy/credential needs and recognised flexible education or skills programme.",
    "Build evidence of completed learning and supervised skills; connect to eligible employment or further study.",
    "Budget transport, childcare, device, lost working time and exams; track weekly attendance and credentials."
  ],
  "teacher": [
    "Verify role-specific recognised teacher qualification and relevant TET/CTET or employer criteria.",
    "Complete teaching practicum, lesson portfolio and official recruitment; distinguish eligibility from appointment.",
    "Budget training, exams, school travel, materials and renewal/development; track practicum and appointment."
  ],
  "parent": [
    "Map student preferences, actual marks and household budget; involve student in choices.",
    "Track official applications, scholarship and offers; review progress without pressuring a single career.",
    "Budget tuition, transport, equipment, digital access and emergency reserve; maintain consent-aware records."
  ],
  "career-change": [
    "Inventory transferable skills, savings and target vacancy requirements; identify cheapest bridge credential.",
    "Complete targeted portfolio, supervised experience or part-time training; test market before resigning.",
    "Budget training, income gap, commute, childcare and certification; compare signed offers and transition runway."
  ]
};
export function renderProgression({profileId,lang,h,add}){
 const row=CAREER_PROGRESSION[profileId];if(!row)return null;
 const tr=(en,mr,hi)=>lang==='mr'?mr:lang==='hi'?hi:en;
 const box=h('section',null,'progression-panel');box.id='career-progression';
 add(box,h('h3',tr('From training to a first job or sustainable income','प्रशिक्षणापासून पहिल्या नोकरीपर्यंत किंवा उत्पन्नापर्यंत','प्रशिक्षण से पहली नौकरी या टिकाऊ आय तक')));
 if(lang!=='en')box.append(h('p',tr('','सविस्तर कृती इंग्रजीत दिल्या आहेत.','विस्तृत कार्य अंग्रेज़ी में दिए गए हैं.')));
 const titles=[tr('Build qualifications and evidence','पात्रता आणि पुरावे तयार करा','योग्यता और प्रमाण बनाएँ'),tr('Get real experience and progress','प्रत्यक्ष अनुभव व प्रगती','व्यावहारिक अनुभव और प्रगति'),tr('Budget until income starts','उत्पन्न सुरू होईपर्यंत खर्च','आय शुरू होने तक खर्च')];
 const grid=h('div',null,'progression-grid');row.forEach((s,i)=>add(grid,add(h('article',null,'progression-card'),h('h4',titles[i]),h('p',s))));box.append(grid);
 const firstJob=renderFirstJob({profileId,lang,h,add});if(firstJob)box.append(firstJob);
 return box;
}
