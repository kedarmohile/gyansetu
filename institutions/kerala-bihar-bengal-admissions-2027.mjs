// Official evidence reviewed 2026-12-31. Distinguish 2027, onward schedules,
// undated published fee observations, and historical-only 2026 fees.
const jecc='https://www.jecc.ac.in/Admission/Home/btech';
const makFee='https://makautwb.ac.in/page.php?id=220';
const makAdmission='https://makautwb.ac.in/page.php?id=313';
const makug='https://www.makautwb.ac.in/datas/users/0-in-house%20b.%20tech%20decentralize%20notice%202026.pdf#page=1';
const amity='https://patna.amity.edu/Admission/';
const bitAdmission='https://bitmesra.ac.in/Show_Brochure_Details/115/114';
const bitFee='https://bitmesra.ac.in/Show_Brochure_Details/105/103';
const jeccBranches=[
 ['ce','Civil Engineering'],['cse','Computer Science and Engineering'],['eee','Electrical and Electronics Engineering'],
 ['ece','Electronics and Communication Engineering'],['me','Mechanical Engineering'],['mr','Mechatronics Engineering'],
 ['ad','Artificial Intelligence and Data Science'],['cy','Computer Science and Engineering (Cyber Security)']
];
function jyothi([id,name]){
 const extraScholarship=['ce','eee','me','mr'].includes(id)?' Published additional rank bands for this branch: ₹30,000 annually for ranks 10,001–15,000; ₹15,000 for 15,001–20,000.':'';
 return {id:'jecc-2027-'+id,institution:'Jyothi Engineering College, Cheruthuruthy',country:'India',state:'Kerala',program:'B.Tech '+name,streams:['engineering'],year:'2027 admission',route:'Government quota · KEAM 2027 allotment; standard Indian PCM route',source:jecc,amount:133250,kind:'First year academic charges (2027; refundable caution excluded)',requirements:[{exam:'pcm',min:45,partial:true}],components:{semesterTuition:60250,semesterFacilitiesAndValueAddedCourses:5000,oneTimeAdmissionPTAAndSmartCard:2750,refundableCautionDeposit:10000,publishedFirstInstallment:78000,firstYearCashIncludingDeposit:143250},additionalSources:[{url:'https://cee.kerala.gov.in/',label:'Kerala Commissioner for Entrance Examinations'}],note:'Government quota requires Indian citizenship, age 17 by 31 December 2027, recognized qualifying examination and 45% in PCM or approved alternative combination; do not round. KEAM rank/allotment and authentic documents still required. First-year total is two semesters plus one-time charge, excluding refundable caution; hostel, food, books and transport separate. College publishes separate NRI charges; do not apply this figure to that route. Rank scholarships published for 2027: ₹120,000 annually through rank 5,000; ₹60,000 for ranks 5,001–10,000, not assumed in the fee calculation.'+extraScholarship+' A student can receive only one scholarship; verify eligibility, continuation and actual award.'};
}
const mk=['West Bengal','Maulana Abul Kalam Azad University of Technology (in-house), Haringhata'];
function mak(id,program,streams,odd,even,total,route,extra={}){
 return {id:'makaut-2026-onward-'+id,institution:mk[1],country:'India',state:mk[0],program,streams,year:'2026 admission onward fee schedule; confirm 2027 selection',route:route+' · 2026 selection evidence, verify next intake',source:makFee,amount:odd+even,kind:'Published annual tuition only (2026 onward)',requirements:extra.requirements||[],components:{oddSemesterTuition:odd,evenSemesterTuition:even,publishedTotalProgrammeFee:total,annualHostelRecurringCharges:19400,hostelCashAtAdmission:20250,hostelCautionMoney:10000},additionalSources:[{url:makAdmission,label:'Official selection and applications'},...(extra.source?[{url:extra.source,label:'2026 programme-specific entry notice'}]:[])],note:'Tuition-only figure covers the two listed semesters. Admission, registration, laboratory (where applicable), library, development, examination fees, caution, transport, food and accommodation are extra; open the published schedule for the itemized amounts. Total programme fee is the published figure, not a new calculation or an annual amount. Hostel table is separate and its food inclusion is not specified. '+(extra.note||'Confirm qualifying degree/subjects, exact entry requirements and availability for 2027; no numeric cutoff inferred.')};
}
const makBtech=[['cse','Computer Science and Engineering'],['it','Information Technology'],['vlsi','Electronics Engineering (VLSI Design and Technology)'],['industrial','Industrial Engineering']].map(([id,name])=>mak('btech-'+id,'B.Tech '+name,['engineering'],27800,25000,232300,'WBJEE',{
 requirements:[{exam:'pcm',min:45,priorCycle:true,partial:true}],source:makug,note:'The October 2026 vacancy notice specified Physics and Mathematics plus an approved third subject, 45% combined (40% for reserved categories). PCM is one qualifying subject combination; the 2026 criterion is historical and does not establish 2027 eligibility or a current WBJEE cutoff.'
}));
const makBsc=[
 ['math-computing','Mathematics and Computing',false],['it-ai','IT (Artificial Intelligence)',true],['food','Food Science and Technology',true],['robotics','Robotics',false],['biotech','Biotechnology',true],['forensic','Forensic Science',true]
].map(([id,name,lab])=>mak('bsc-'+id,'B.Sc. '+name,['sciences'],19400,19400,lab?180300:176300,'CET'));
const makMsc=[
 ['chem','Chemistry'],['bioinfo','Bioinformatics'],['biotech','Biotechnology'],['forensic','Forensic Science'],['microbio','Microbiology'],['stats','Applied Statistics and Analytics'],['food','Food Science and Technology']
].map(([id,name])=>mak('msc-'+id,'M.Sc. '+name,['sciences','research'],id==='food'?25000:20000,id==='food'?25000:20000,id==='food'?114800:94800,'CET'));
const makMtech=[
 ['cse','Computer Science and Engineering'],['it','Information Technology'],['software','Software Engineering'],['infosec','Information Security'],['industrial','Industrial Engineering and Management'],['bioinfo','Bioinformatics'],['microelectronics','Microelectronics and VLSI Technology'],['materials','Materials Science and Technology'],['renewable','Renewable Energy'],['ai','Artificial Intelligence'],['ds','Data Science'],['iot','Internet of Things'],['geo','Geoinformatics'],['biotech-pget','Biotechnology (PGET route)'],['biotech-dbt','Biotechnology (DBT route)']
].map(([id,name])=>mak('mtech-'+id,'M.Tech '+name,['engineering','research'],id==='biotech-dbt'?12000:18000,id==='biotech-dbt'?12000:18000,id==='biotech-dbt'?62800:86800,id==='biotech-dbt'?'DBT / GAT-B route; confirm award eligibility':'PGET; confirm qualifying degree and branch'));
function am(id,program,streams,fee,url,requirement,note){
 return {id:'amity-patna-'+id,institution:'Amity University Bihar, Patna',state:'Bihar',country:'India',program,streams,year:'Published programme fees reviewed 2026-12-31; 2027-28 admissions open, confirm fee cycle',route:'Non-sponsored · university application and programme selection',source:url,amount:2*fee,kind:'First-year academic fee, annualized from the published first-year semester fee',requirements:[{...requirement,partial:true}],components:{firstYearSemesterFee:fee},additionalSources:[{url:amity,label:'2027–28 admission application'}],note:note+' Programme page states the first-year non-sponsored semester fee but does not label the fee cycle. The official admissions portal separately confirms 2027–28 applications. Confirm written fees for your intake and subsequent years, hostel, transport and all additional charges before paying.'};
}
function bit(id,program,streams,note){
 return {id:'bit-patna-2026-'+id,institution:'Birla Institute of Technology, Patna',state:'Bihar',country:'India',program,streams,year:'2026–27 historical fee/admission observation; 2027 fee unpublished in this source',route:'Qualifying examination merit · 2026 route only',source:bitFee,requirements:[{exam:'board',min:50,priorCycle:true}],components:{historicalYearOneAcademicFee:173000,historicalYearTwoAcademicFee:191000,historicalYearThreeAcademicFee:206000,historicalYearFourAcademicFee:224000,historicalAdmissionFee:15000,historicalCautionMoney:5000,historicalTotalIncludingAdmissionAndCaution:814000},additionalSources:[{url:bitAdmission,label:'2026 official admission brochure'}],note:'The 2026 figures are historical, not used as a current annual budget match. The prior admission rule used Class XII overall marks as awarded by the board, minimum 50% (45% SC/ST/PwD). '+note+' Recheck current programme duration, eligibility and published fee before applying.'};
}
export const KERALA_BIHAR_BENGAL_ADMISSIONS=Object.freeze([
 ...jeccBranches.map(jyothi),
 ...makBtech,...makBsc,...makMsc,...makMtech,
 ...[['pharmacology','Pharmacology'],['pharmaceutics','Pharmaceutics']].map(([id,name])=>mak('mpharm-'+id,'M.Pharm '+name,['medical','research'],40000,40000,176800,'PGET; confirm applicable pharmacy exam and recognized B.Pharm')),
 mak('mca','MCA',['engineering','sciences','research'],20000,20000,94800,'JECA; verify current MCA selection route'),
 mak('mba','MBA',['business','research'],40000,40000,174800,'JEMAT'),
 mak('mba-ha','MBA (Hospital Administration)',['business','research'],40000,40000,174800,'JEMAT'),
 mak('bca','BCA',['engineering','sciences'],19400,19400,176300,'CET'),
 ...[['bba','BBA'],['bba-hospital','BBA (Hospital Management)'],['bba-analytics','BBA (Business Analytics)']].map(([id,name])=>mak(id,name,['business'],19400,19400,176300,'CET')),
 am('bba','BBA',['business'],88000,'https://www.amity.edu/course-details.aspx?cfn=MtSUW++ytBQ%3D&fd=s2eqoSkC5lc%3D',{exam:'board',min:50},'Published course requires 50% in the qualifying Class XII examination.'),
 am('btech-cse','B.Tech Computer Science and Engineering',['engineering'],96000,'https://www.amity.edu/course-details.aspx?cfn=mpqw9hFNlAo%3D&fd=s2eqoSkC5lc%3D',{exam:'pcm',min:55},'Published course requires at least 55% aggregate in Physics, Chemistry and Mathematics.'),
 am('llb','LL.B (Hons.)',['law'],68500,'https://amity.edu/course-details.aspx?cfn=p9GkR5tqlw3xdDUGObdaNw%3D%3D&fd=s2eqoSkC5lc%3D',{exam:'gradPercent',min:50},'Published programme requires graduation with at least 50%; confirm recognized degree and selection.'),
 am('bca-hons','BCA (Honours / Honours with Research)',['engineering','sciences'],57000,'https://amity.edu/course-details.aspx?cfn=%2FHxPaMPL5qA09U7YK0Vxcg%3D%3D&fd=s2eqoSkC5lc%3D',{exam:'board',min:50},'Published programme requires 50% in Class XII with an approved mathematics/computing subject; confirm the exact subject and recognition.'),
 bit('bba','BBA',['business'],'English is required.'),
 bit('bca','BCA',['engineering','sciences'],'English plus an approved mathematics, computing or biology subject required.')
]);
