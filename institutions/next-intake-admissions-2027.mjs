// Official forthcoming-intake fee and programme evidence, reviewed 2026-12-28.
// Each amount is a published annual fee, excluding the separately identified charges.
// Fees are not total cost of attendance; grouped programmes share the reported intake.
const VGU='https://vgu.ac.in/admission/ug-admission';
const VGUFEE='https://vgu.ac.in/admission/fee-structure';
const DES='https://admisions.despu.edu.in/assets/front/pdf/Admission%20intake%202027-28%20%281%29.pdf#page=1';
const XAV='https://sxcjpr.edu.in/pages/courses/';
const XAVREQ='https://sxcjpr.edu.in/courses-eligibility-criteria/';
const mk=(id,institution,state,program,streams,source,route,amount,note,requirements=[],additionalSources=[])=>({
 id,institution,state,country:'India',program,streams,source,route,amount,note,requirements,additionalSources,year:'2027-28',
 kind:'Published annual programme fee'
});
const vguCommon='Separate fees: application ₹2,000; enrolment ₹10,000 (non-refundable); caution ₹10,000 (refundable); semester registration ₹2,500; library and sports/cultural ₹1,000 each; alumni ₹7,500 and final degree ₹7,500. Exam fees and living costs are extra. Ask for a written semester-wise total. Published reporting date 24 July 2027; session starts August 2027. Recheck dates before travel.';
const vguEngineering='VGUCET or JEE Main route; Class XII with the specified engineering subjects and 45% minimum as stated in the university eligibility table; verify subject combination and assessment before treating this as a qualifying result.';
const vguRows=[
 ['cse','B.Tech. Computer Science and Engineering',['engineering'],200000,vguEngineering],
 ['cse-ibm','B.Tech. CSE (IBM certification)',['engineering'],215000,vguEngineering],
 ['cst-select','B.Tech. Computer Science and Technology (SELECT)',['engineering'],275000,vguEngineering],
 ['software','B.Tech. Software Engineering',['engineering'],250000,vguEngineering],
 ['cse-ai','B.Tech. CSE (Artificial Intelligence)',['engineering'],215000,vguEngineering],
 ['cloud','B.Tech. Cloud Computing',['engineering'],215000,vguEngineering],
 ['aiml','B.Tech. CSE (AI and Machine Learning)',['engineering'],215000,vguEngineering],
 ['aids','B.Tech. AI and Data Science',['engineering'],215000,vguEngineering],
 ['iot-cyber','B.Tech. IoT and Cyber Security',['engineering'],215000,vguEngineering],
 ['mechanical','B.Tech. Mechanical Engineering',['engineering'],150000,vguEngineering],
 ['civil','B.Tech. Civil Engineering',['engineering'],150000,vguEngineering],
 ['electrical','B.Tech. Electrical Engineering',['engineering'],150000,vguEngineering],
 ['lateral','B.Tech. lateral entry',['engineering'],150000,'Recognised engineering diploma, B.Sc. or B.Voc. with 45%; published provision of 40% for SC/ST. Verify eligible discipline and entry year.'],
 ['bba','BBA General',['business'],100000,'Class XII pass; some BBA double majors require an extra ₹50,000 across the programme. Verify the selection process.'],
 ['bba-digital','BBA Digital Business',['business'],225000,'Class XII pass; confirm selection process.'],
 ['bba-international','BBA International Business',['business'],105000,'Class XII pass; confirm selection process.'],
 ['integrated','Integrated B.Sc. + MBA',['business','sciences'],105000,'45% in the relevant qualifying subjects; verify combination.'],
 ['bcom','B.Com. General / Banking',['business'],85000,'Class XII pass; confirm selection process.'],
 ['bcom-finance','B.Com. International Finance',['business'],115000,'Check GCEC entrance and qualifying credential.'],
 ['bca','BCA programmes',['engineering','sciences'],130000,'Class XII pass; confirm specialisation and selection.'],
 ['bballb','BBA LL.B.',['law','business'],135000,'VGUCET / CLAT route; standard Class XII aggregate 50%, with 45% provision for SC/ST. Confirm category and entrance.',[{exam:'board',min:50}]],
 ['ballb','BA LL.B.',['law','arts'],135000,'VGUCET / CLAT route; standard Class XII aggregate 50%, with 45% provision for SC/ST. Confirm category and entrance.',[{exam:'board',min:50}]],
 ['llb','LL.B. (three years)',['law'],65000,'Graduation minimum 45% (published 42% OBC; 40% SC/ST); check category and selection.',[{exam:'gradPercent',min:45}]],
 ['bdes','B.Des. programmes',['architecture'],225000,'Class XII pass; some specialisations cost ₹50,000 more in total. Verify portfolio/selection and materials.'],
 ['barch','B.Arch.',['architecture'],160000,'Physics, Chemistry, Mathematics and the published 50% qualification threshold; NATA or JEE Paper 2 route. Verify exact subject requirements.'],
 ['forensic','B.Sc. Forensic Science',['sciences'],110000,'Relevant qualifying subjects and AIFSET; some specialisations cost ₹50,000 more in total.'],
 ['bsc','B.Sc. IT / CBZ / PCM',['sciences'],60000,'Relevant qualifying subjects; check the chosen combination.'],
 ['agriculture','B.Sc. Agriculture',['agriculture','sciences'],110000,'Relevant subjects with 45% and Rajasthan JET; confirm exact subject calculation.'],
 ['bpharm','B.Pharm.',['nursing'],150000,'Verify PCM or PCB subject combination and current pharmacy selection rules.'],
 ['bpharm-lateral','B.Pharm. lateral entry',['nursing'],130000,'D.Pharm. route; verify recognised credential and entry year.'],
 ['bpt','Bachelor of Physiotherapy',['nursing'],150000,'45% PCB; verify individual subject and applicable selection requirements.',[{exam:'pcb',min:45}]],
 ['ot','Occupational Therapy',['nursing'],80000,'45% PCB as published; verify awarding title and selection.',[{exam:'pcb',min:45}]],
 ['paramedical','Paramedical programmes',['nursing'],100000,'Science qualification; verify exact subject and programme requirements.'],
 ['ba','BA / BA (Hons.) programmes',['arts'],60000,'Compare international relations, English, psychology, history, geography, political science or economics course. Confirm subject eligibility.'],
 ['public-policy','BA (Hons.) Public Policy and Development',['arts'],60000,'Confirm qualifying credential and selection.'],
 ['journalism','BA Journalism and Mass Communication',['arts'],110000,'Class XII or equivalent; verify selection and equipment costs.'],
 ['bhmct','Bachelor of Hotel Management and Catering Technology',['hospitality'],110000,'Standard Class XII minimum 50%, published 45% for SC/ST. Ask for uniform, kitchen practice and accommodation costs.',[{exam:'board',min:50}]]
];
const desRows=[
 ['cse','B.Tech. CSE',['engineering'],300,250000],
 ['cse-aids','B.Tech. CSE (AI & Data Science)',['engineering'],60,250000],
 ['ece','B.Tech. Electronics and Communication',['engineering'],120,225000],
 ['ece-aiml','B.Tech. ECE (AI & ML)',['engineering'],60,225000],
 ['ds-cse','B.Tech. CSE (direct second year)',['engineering'],18,250000],
 ['ds-ece','B.Tech. ECE (direct second year)',['engineering'],12,225000],
 ['mtech-cse','M.Tech. CSE',['engineering','research'],24,100000],
 ['mtech-ece','M.Tech. ECE',['engineering','research'],18,100000],
 ['bsc-cs','B.Sc. Computer Science',['sciences'],60,120000],
 ['bsc','B.Sc. major programmes (biotechnology, biochemistry, microbiology, bioinformatics, mathematics, applied statistics, data science)',['sciences'],120,120000],
 ['bca','BCA',['engineering','sciences'],60,120000],
 ['mca','MCA',['engineering','sciences'],90,140000],
 ['msc-cs','M.Sc. Computer Science',['sciences','research'],30,120000],
 ['msc-ds','M.Sc. Data Science',['sciences','research'],40,160000],
 ['msc-bioinfo','M.Sc. Bioinformatics',['sciences','research'],40,120000],
 ['msc-biotech','M.Sc. Biotechnology and Bioinformatics',['sciences','research'],30,120000],
 ['msc-wildlife','M.Sc. Wildlife Conservation and Sustainable Development',['sciences','research'],30,120000],
 ['bba','BBA',['business'],180,100000],
 ['bba-international','BBA International Business',['business'],180,120000],
 ['bba-fintech','BBA FinTech',['business'],120,140000],
 ['mba','MBA (finance, HR, marketing, operations, supply chain)',['business'],120,250000],
 ['ba-psy','BA Psychology',['arts'],90,90000],
 ['bsc-psy','B.Sc. Psychology',['sciences'],90,100000],
 ['bsc-econ','B.Sc. Economics',['sciences','business'],60,60000],
 ['ba-civil','BA Civil Services and Public Policy',['arts'],60,60000],
 ['ma-psy','MA Psychology',['arts'],90,100000],
 ['ma-public-policy','MA Public Policy',['arts'],30,70000],
 ['msc-econ','M.Sc. Economics',['sciences','business'],15,70000],
 ['filmmaking','B.Sc. Filmmaking',['arts'],30,110000],
 ['bdes','B.Des. programmes',['architecture'],150,300000]
];
const xavRows=[
 ['ba','BA (Pass / Honours)',['arts'],77000,50],
 ['econ','BA Economics',['arts','business'],77000,50],
 ['english','BA English',['arts'],77000,50],
 ['politics','BA Political Science',['arts'],77000,50],
 ['psy','BA Psychology',['arts'],77000,50],
 ['bcom','B.Com.',['business'],77000,50],
 ['bba','BBA',['business'],96000,50],
 ['bca','BCA',['sciences'],89000,48],
 ['bsc','B.Sc.',['sciences'],54500,50]
];
export const NEXT_INTAKE_ADMISSIONS=Object.freeze([
 ...vguRows.map(([id,program,streams,amount,note,requirements=[]])=>mk('vgu-2027-'+id,'Vivekananda Global University, Jaipur','Rajasthan',program,streams,VGU,'2027-28 university programme route',amount,note+' '+vguCommon,requirements,[{url:VGUFEE,label:'Official 2027-28 fee schedule and additional charges'}])),
 ...desRows.map(([id,program,streams,seats,amount])=>mk('despu-2027-'+id,'DES Pune University','Maharashtra',program,streams,DES,'2027-28 announced intake',amount,'Published intake: '+seats+' seats for this programme or grouped specialisations, not remaining vacancies. ₹7,000 refundable caution and ₹4,800 exam fees excluded. No qualifying marks threshold in this intake PDF; check admission criteria and prerequisite qualifications separately.')),
 ...xavRows.map(([id,program,streams,amount,min])=>({...mk('sxcjaipur-2027-'+id,"St. Xavier’s College Jaipur",'Rajasthan',program,streams,XAV,'2027-28 fees · location-dependent qualification',amount,'Rajasthan applicant Class XII aggregate minimum '+min+'%; outside Rajasthan minimum 60%. Location-dependent requirements cannot be inferred from a current address. '+(id==='bsc'?'Science subjects required; check subject groups. ':'')+'Exam fees, university charges and accommodation are excluded; verify category and admission decision.',[{exam:'board',min,partial:true}],[{url:XAVREQ,label:'Official Rajasthan and outside-state qualifying criteria'}]),kind:'Published 2027-28 first-year tuition'}))
]);
