// Reviewed 2026-12-29. Fixed 2027-28 indicative tuition observations only.
// Preserve separate quotas. Fees may change under the regulator; no scholarship assumed.
// Academic rules published in November 2026, linked by current programme pages.
// Score rules are conservatively marked prior-cycle and partial where other conditions apply.
const fees='https://www.ppsu.ac.in/admissions/fee-structure';
const criteria='https://www.ppsu.ac.in/docs/eligibility-criteria-2026-27.pdf';
const apply='https://www.ppsu.ac.in/admissions/how-to-apply';
const scholarship='https://www.ppsu.ac.in/admissions/scholarships';
const programmeURLs={
 "70": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-civil-engineering",
 "71": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-mechanical-engineering",
 "72": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-chemical-engineering",
 "73": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-electronics-and-communication",
 "74": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-civil-engineering-sustainable-energy",
 "75": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-mechanical-engineering-sustainable-energy",
 "76": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-electrical-engineering-sustainable-energy",
 "78": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-through-diploma-to-degree-d2d",
 "79": "https://www.ppsu.ac.in/programmes/school-of-engineering/m-tech-research-chemical-engineering",
 "80": "https://www.ppsu.ac.in/programmes/school-of-engineering/m-tech-research-civil-engineering",
 "82": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-computer-engineering",
 "83": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-computer-science-and-engineering",
 "84": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-cse-ai-and-ml",
 "85": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-cse-cyber-security",
 "86": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-cse-data-science",
 "87": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-information-technology",
 "88": "https://www.ppsu.ac.in/programmes/school-of-engineering/b-tech-information-technology-and-engineering",
 "89": "https://www.ppsu.ac.in/programmes/school-of-engineering/m-tech-research-computer-engineering",
 "116": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-chemical-engineering",
 "117": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-civil-engineering",
 "118": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-civil-technology",
 "119": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-computer-engineering",
 "120": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-electrical-engineering",
 "121": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-information-technology",
 "122": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-mechanical-engineering",
 "123": "https://www.ppsu.ac.in/programmes/institute-of-diploma-studies/diploma-in-mechanical-engineering-industry-integrated",
 "124": "https://www.ppsu.ac.in/programmes/institute-of-computer-science-and-applications/b-sc-it-hons",
 "125": "https://www.ppsu.ac.in/programmes/institute-of-computer-science-and-applications/bca-hons",
 "126": "https://www.ppsu.ac.in/programmes/institute-of-computer-science-and-applications/b-sc-computer-science-in-ai",
 "127": "https://www.ppsu.ac.in/programmes/institute-of-computer-science-and-applications/b-sc-it-hons-at-vesu",
 "128": "https://www.ppsu.ac.in/programmes/institute-of-computer-science-and-applications/bca-hons-at-vesu",
 "129": "https://www.ppsu.ac.in/programmes/institute-of-computer-science-and-applications/m-sc-computer-science-ml-data-science",
 "130": "https://www.ppsu.ac.in/programmes/institute-of-computer-science-and-applications/mca",
 "131": "https://www.ppsu.ac.in/programmes/ayurvedic-college-hospital/bams-ayurveda",
 "133": "https://www.ppsu.ac.in/programmes/homeopathic-medical-college-and-hospital/bhms-homoeopathy",
 "140": "https://www.ppsu.ac.in/programmes/school-of-physiotherapy/bpt-physiotherapy",
 "148": "https://www.ppsu.ac.in/programmes/school-of-nursing/gnm-nursing",
 "149": "https://www.ppsu.ac.in/programmes/school-of-nursing/m-sc-nursing",
 "150": "https://www.ppsu.ac.in/programmes/school-of-nursing/post-basic-b-sc-nursing",
 "151": "https://www.ppsu.ac.in/programmes/school-of-nursing/b-sc-nursing",
 "153": "https://www.ppsu.ac.in/programmes/school-of-pharmacy/b-pharm",
 "154": "https://www.ppsu.ac.in/programmes/cce/diploma-in-front-desk-and-medical-billing",
 "155": "https://www.ppsu.ac.in/programmes/cce/diploma-in-medical-radiology-and-imaging-technology",
 "156": "https://www.ppsu.ac.in/programmes/cce/diploma-in-operation-theatre-technician",
 "157": "https://www.ppsu.ac.in/programmes/cce/pg-diploma-in-medical-laboratory-technology-pg-dmlt",
 "158": "https://www.ppsu.ac.in/programmes/cce/mph-master-of-public-health",
 "170": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/b-com-wealth-management-computerised-accounting",
 "171": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/b-sc-hons-aviation-hospitality-and-tourism-management",
 "172": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/mba-dual-specialisation",
 "173": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/mba-logistics-and-supply-chain-management",
 "174": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/acca-uk-with-b-com-hons",
 "175": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/ba-hons-liberal-arts",
 "176": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/bba-hons-family-business-and-entrepreneurship",
 "177": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/bba-hons-global-business-management",
 "178": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/bba-hons-business-analytics-marketing-hr-finance",
 "179": "https://www.ppsu.ac.in/programmes/school-of-liberal-arts-and-management-studies/mba-business-analytics-with-sas-certification",
 "180": "https://www.ppsu.ac.in/programmes/universal-school-of-design/bachelor-of-interior-design",
 "181": "https://www.ppsu.ac.in/programmes/universal-school-of-design/b-des-fashion-and-textile-design",
 "182": "https://www.ppsu.ac.in/programmes/universal-school-of-design/b-des-product-design",
 "183": "https://www.ppsu.ac.in/programmes/universal-school-of-design/b-des-visual-and-communication-design",
 "184": "https://www.ppsu.ac.in/programmes/school-of-architecture-and-planning/m-plan-master-of-urban-planning",
 "185": "https://www.ppsu.ac.in/programmes/school-of-architecture-and-planning/b-arch-bachelor-of-architecture",
 "190": "https://www.ppsu.ac.in/programmes/school-of-sciences/b-sc-hons-biotechnology",
 "191": "https://www.ppsu.ac.in/programmes/school-of-sciences/b-sc-hons-chemistry",
 "192": "https://www.ppsu.ac.in/programmes/school-of-sciences/b-sc-hons-environmental-science",
 "193": "https://www.ppsu.ac.in/programmes/school-of-sciences/b-sc-hons-microbiology",
 "195": "https://www.ppsu.ac.in/programmes/school-of-sciences/m-sc-biotechnology",
 "196": "https://www.ppsu.ac.in/programmes/school-of-sciences/m-sc-chemistry",
 "198": "https://www.ppsu.ac.in/programmes/school-of-sciences/m-sc-microbiology",
 "199": "https://www.ppsu.ac.in/programmes/school-of-sciences/m-sc-clinical-embryology",
 "200": "https://www.ppsu.ac.in/programmes/school-of-agriculture/b-sc-hons-agriculture"
};
const money=n=>'₹'+n.toLocaleString('en-IN');
const rule=(exam,min,partial=true)=>[{exam,min,priorCycle:true,...(partial?{partial:true}:{})}];
const board=(min,partial=true)=>rule('board',min,partial);
const grad=min=>rule('gradPercent',min);
const ppsu=(id,linkId,program,streams,semester,requirements=[],note='',opts={})=>{
 const {quota,vesu=false,charges='most'}=opts;
 const cost=charges==='ayush'?[10000,30000]:charges==='diploma'?[5000,7500]:charges==='most'?[6750,12500]:null;
 return {
  id:'ppsu-2027-'+id+(quota?'-'+quota.toLowerCase():''),institution:vesu?'P P Savani University, Vesu, Surat':'P P Savani University, Surat',state:'Gujarat',country:'India',program,streams,
  year:'2027-28',route:quota==='GQ'?'Government quota · confirm seat and category':quota==='MQ'?'Management quota · confirm seat and category':'Indian student · standard published rate',
  amount:semester*2,kind:'Indicative tuition only (two semesters)',source:fees,requirements,
  ...(cost?{components:{tuitionPerSemester:semester,examFeePerSemester:cost[0],enrolmentFeeOneTime:cost[1]}}:{components:{tuitionPerSemester:semester}}),
  additionalSources:[{url:programmeURLs[linkId],label:'Official programme and entry requirements'},{url:criteria,label:'November 2026 eligibility sheet — confirm intake'},{url:apply,label:'Official application steps'},{url:scholarship,label:'Scholarships — check award and academic year'}],
  note:'University lists '+money(semester)+' per semester; two semesters shown for annual comparison. No scholarship or regional concession assumed. '+(cost?'Exam fee and one-time enrolment are separate, listed for this fee group; confirm the programme-specific bill. ':'Ask for exam and enrolment charges separately. ')+(vesu?'Check city-campus accommodation and transport separately. ':'Kosamba hostel prices of ₹95,000–₹1,50,000/year are from 2026-27 only, plus ₹10,000 deposit and ₹1,000 medical insurance; confirm current accommodation. ')+'Application, industry certificates, supplies and travel are extra. Confirm fees, seats, category and regulatory requirements before paying. '+note
 };
};
const both=(id,linkId,program,streams,gq,mq,requirements,note,opts={})=>[
 ppsu(id,linkId,program,streams,gq,requirements,note+' Government quota is not available to all applicants; management rate is listed separately.',{...opts,quota:'GQ'}),
 ppsu(id,linkId,program,streams,mq,requirements,note+' Management rate does not waive the required entrance or academic conditions.',{...opts,quota:'MQ'})
];
const engNote='Class XII science with PCM and ACPC rules; the published general category threshold is 45%, with a 40% threshold for the specified SC/ST/SEBC/EWS groups. This board score check is partial and historical, not an entrance cutoff; verify the subject group, category, counselling and current rules.';
const ayushNote='Recognised Class XII with PCB and 50% marks per published rule; NEET and annual state admission conditions still apply. No NEET rank or score is inferred. Verify seat category, counselling and professional recognition.';
const bbaNote='Recognised Class XII in any stream with 50% aggregate per the November 2026 sheet; confirm current intake.';
const mscNote='Relevant recognized bachelor degree with 50% aggregate in an accepted subject/field; verify exact qualifying degree and current selection.';
export const GUJARAT_ADMISSIONS=Object.freeze([
 ...[
  ['chemical',72,'Chemical Engineering'],['civil',70,'Civil Engineering'],['civil-energy',74,'Civil Engineering (Sustainable Energy)'],['computer',82,'Computer Engineering'],['cse',83,'Computer Science & Engineering'],['aiml',84,'CSE (AI & ML)'],['cyber',85,'CSE (Cyber Security)'],['ds',86,'CSE (Data Science)'],['electrical-energy',76,'Electrical Engineering (Sustainable Energy)'],['ece',73,'Electronics & Communication'],['it',87,'Information Technology'],['ite',88,'Information Technology & Engineering'],['mechanical',71,'Mechanical Engineering'],['mechanical-energy',75,'Mechanical Engineering (Sustainable Energy)']
 ].map(([id,linkId,p])=>ppsu('btech-'+id,linkId,'B.Tech '+p,['engineering'],51250,board(45),engNote)),
 ppsu('btech-d2d',78,'B.Tech Diploma to Degree (lateral entry)',['engineering','skills'],51250,[],'Separate diploma-to-degree entry; verify accepted diploma branch, lateral entry counselling and current eligibility. Not a Class XII route.'),
 ...[['chemical',79,'Chemical Engineering'],['civil',80,'Civil Engineering'],['computer',89,'Computer Engineering']].map(([id,linkId,p])=>ppsu('mtech-'+id,linkId,'M.Tech (Research) '+p,['engineering','research'],60000,grad(50),'Relevant engineering degree or accepted CGPA; verify research focus, supervisor and selection requirements.')),
 ...[['chemical',116,'Chemical Engineering'],['civil',117,'Civil Engineering'],['civil-tech',118,'Civil Technology'],['computer',119,'Computer Engineering'],['electrical',120,'Electrical Engineering'],['it',121,'Information Technology'],['mechanical',122,'Mechanical Engineering'],['mechanical-industry',123,'Mechanical Engineering (Industry Integrated)']].map(([id,linkId,p])=>ppsu('diploma-'+id,linkId,'Diploma in '+p,['skills','engineering'],24300,[],'Class X route; confirm required subjects, ACPC/ACPDC admission rules and hands-on workshop charges.',{charges:'diploma'})),
 ppsu('bsc-it',124,'B.Sc IT (Hons)',['sciences','engineering'],54000,[],'Confirm Class XII stream and exact aggregate threshold; strict marks wording must not be converted to an inclusive minimum.'),
 ppsu('bca',125,'BCA (Hons)',['engineering','sciences'],54000,[],'Published marks criteria differ across university materials; verify exact requirement before paying.'),
 ppsu('bsc-ai',126,'B.Sc Computer Science in AI',['sciences','engineering'],56000,[],'Verify mathematics and accepted Class XII stream and threshold.'),
 ppsu('bsc-it-vesu',127,'B.Sc IT (Hons) at Vesu',['sciences','engineering'],58000,[],'City-campus programme; ask the provider for its distinct entry requirements.',{vesu:true}),
 ppsu('bca-vesu',128,'BCA (Hons) at Vesu',['engineering','sciences'],58000,[],'City-campus programme; ask the provider for its distinct entry requirements.',{vesu:true}),
 ppsu('msc-cs',129,'M.Sc Computer Science (ML / Data Science)',['research','sciences','engineering'],58000,[],'Verify accepted computing degree and mathematics prerequisites.'),
 ppsu('mca',130,'MCA',['research','engineering'],58000,[],'Verify qualifying degree, mathematics and branch-specific admissions.'),
 ...both('bams',131,'BAMS (Ayurveda)',['medical'],195000,268000,board(50),ayushNote,{charges:'ayush'}),
 ...both('bhms',133,'BHMS (Homoeopathy)',['medical'],71000,99000,board(50),ayushNote,{charges:'ayush'}),
 ...both('bpt',140,'BPT (Physiotherapy)',['nursing'],82500,95000,[],'Recognised Class XII with PCB and English; four years plus internship. Verify the applicable counselling rules and internship charges.'),
 ...both('gnm',148,'GNM (Nursing)',['nursing','skills'],60000,70000,board(40),'English and age conditions apply; check Gujarat-specific eligibility, counselling and current residency rules.',{charges:'diploma'}),
 ...both('msc-nursing',149,'M.Sc Nursing',['nursing','research'],64000,76000,[],'Verify recognized nursing degree, registration, experience and specialisation suitability.'),
 ...both('pb-bsc-nursing',150,'Post Basic B.Sc Nursing',['nursing'],68500,70000,[],'Verify recognised GNM qualification, registration and other admission requirements.'),
 ...both('bsc-nursing',151,'B.Sc Nursing',['nursing'],70000,90000,[],'Published criteria specify PCBE and age 17; verify exact aggregate, Gujarat domicile eligibility and counselling. PCB alone is not the published subject group.'),
 ppsu('bpharm',153,'B.Pharm',['nursing'],63500,[],'Class XII science Group A or B including English; follow the regulator and ACPC rules. Verify whether fee differs by quota.'),
 ppsu('front-desk',154,'Diploma in Front Desk & Medical Billing',['skills','nursing'],10000,[],'Check entry qualification, practical placement, assessment and recognition.',{charges:'diploma'}),
 ppsu('radiology-diploma',155,'Diploma in Medical Radiology & Imaging Technology',['skills','nursing'],15500,[],'Check science prerequisites, supervised clinical practice, length and recognition.',{charges:'diploma'}),
 ppsu('ot-diploma',156,'Diploma in Operation Theatre Technician',['skills','nursing'],15500,[],'Check science prerequisites, supervised clinical practice and professional recognition.',{charges:'diploma'}),
 ppsu('pg-dmlt',157,'PG Diploma in Medical Laboratory Technology',['nursing','skills','research'],40000,[],'Confirm relevant degree, supervised laboratory experience and recognition.',{charges:'diploma'}),
 ppsu('mph',158,'Master of Public Health (MPH)',['nursing','research'],53000,[],'Check qualifying degree, fieldwork and selection requirements.'),
 ppsu('bcom',170,'B.Com (Wealth Management, Computerised Accounting)',['business'],39000,[],'Verify commerce/science entry stream and accounting prerequisites.'),
 ppsu('aviation-hospitality',171,'B.Sc (Hons) Aviation, Hospitality & Tourism Management',['hospitality','aviation','business'],60000,[],'Ground/management studies, not flight training or a pilot licence. Verify internship and placement routes.'),
 ppsu('mba',172,'MBA (Dual Specialisation)',['business','research'],70000,grad(50),'Recognised undergraduate qualification, ACPC process and selection; verify current intake.'),
 ppsu('mba-logistics',173,'MBA Logistics & Supply Chain Management',['business','research'],70000,grad(50),'Recognised undergraduate qualification and admission process.'),
 ppsu('bcom-acca',174,'ACCA (UK) with B.Com (Hons)',['business'],85000,board(45),'Science or Commerce route; tuition does not establish ACCA certification, exemptions, exam fees or membership. Confirm charges separately.'),
 ppsu('ba-liberal',175,'BA (Hons) Liberal Arts',['arts'],90000,[],'Recognised Class XII in an accepted stream; ask about subject and application requirements.'),
 ppsu('bba-family',176,'BBA (Hons) Family Business & Entrepreneurship',['business'],105000,board(50,false),bbaNote),
 ppsu('bba-global',177,'BBA (Hons) Global Business Management',['business'],105000,board(50,false),bbaNote),
 ppsu('bba-specialisms',178,'BBA (Hons) Business Analytics / Marketing / HR / Finance',['business'],110000,[],'Verify the distinct specialisation, entry criteria and separate industry certification fees.'),
 ppsu('mba-sas',179,'MBA Business Analytics with SAS certification',['business','research'],110000,[],'Verify degree threshold, entrance requirements and separate certification charges.'),
 ppsu('interior-design',180,'Bachelor of Interior Design',['architecture'],48000,board(50),'Check entrance/portfolio if required and budget for drawing and model-making materials.'),
 ...[['fashion',181,'Fashion & Textile Design'],['product',182,'Product Design'],['visual',183,'Visual & Communication Design']].map(([id,linkId,p])=>ppsu('bdes-'+id,linkId,'B.Des '+p,['architecture'],125000,board(50),'Recognised Class XII any stream and entrance exam. Budget for design software, drawing/model supplies and portfolio.')),
 ppsu('mplan',184,'M.Plan (Master of Urban Planning)',['architecture','research'],47250,grad(50),'Check accepted planning/architecture/engineering degree; studio, technical software and fieldwork materials extra.'),
 ppsu('barch',185,'B.Arch (Bachelor of Architecture)',['architecture'],57850,[],'November 2026 sheet lists PCM aggregate 50% and overall 10+2 aggregate 50%, or 10+3 diploma with Mathematics and 50%. Verify current COA/ACPC rules and aptitude test (e.g. NATA); no universal score inferred.'),
 ppsu('bsc-biotech',190,'B.Sc (Hons) Biotechnology',['sciences'],39000,board(50),'Class XII Science with PCB core subjects; confirm applicable aggregate definition and intake.'),
 ...[['chemistry',191,'Chemistry'],['environmental',192,'Environmental Science']].map(([id,linkId,p])=>ppsu('bsc-'+id,linkId,'B.Sc (Hons) '+p,['sciences'],39000,board(50),'Recognized Class XII Science with specified subjects, including Physics and Chemistry with Biology or Mathematics as applicable; verify exact combination.')),
 ppsu('bsc-microbio',193,'B.Sc (Hons) Microbiology',['sciences'],39000,[],'Verify science subject group and published marks wording; no equivalent aggregate inferred.'),
 ...[['biotech',195,'Biotechnology'],['chemistry',196,'Chemistry'],['microbio',198,'Microbiology'],['embryology',199,'Clinical Embryology']].map(([id,linkId,p])=>ppsu('msc-'+id,linkId,'M.Sc '+p,['sciences','research'],id==='embryology'?100000:58000,grad(50),mscNote)),
 ppsu('bsc-agri',200,'B.Sc (Hons) Agriculture',['agriculture','sciences'],78000,[],'Check Class XII PCB/PCBM group, nomination/counselling procedure, recognition and fieldwork costs.')
]);

