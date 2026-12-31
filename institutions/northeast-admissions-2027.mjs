// Official 2026–27 observations; admission criteria and prices must be rechecked for the next intake.
const nitReporting='https://www.nitnagaland.ac.in/templates/g5_helium/PDF/AcademicSec/Physical%20Reporting%20JOSAA-CSAB2026.pdf';
const nitEven='https://www.nitnagaland.ac.in/templates/g5_helium/PDF/AcademicSec/Cir_1060_07-12-2026_Semester%20fees%20Paymnet%20for%20Jan-%20Jun2027.pdf';
const nitBranches='https://www.nitnagaland.ac.in/index.php/academics/admission/btech/btech-csab26';
const mitBrochure='https://www.manipuruniv.ac.in/upload/MITinformationBrouchure20262027.pdf';
const nitAcademicOneTime=14700,nitRefundableInstitute=3500,nitSemesterAcademic=72750,nitSemesterTuition=62500;
const nitHostelOneTime=4000,nitRefundableHostel=3000,nitSemesterHostel=32000,nitSemesterDiningAdvance=21000;
const nitAcademicCash=nitAcademicOneTime+2*nitSemesterAcademic;
const nitHostelCash=nitHostelOneTime+2*nitSemesterHostel;
const nitCosts=Object.freeze({
 annualTuition:2*nitSemesterTuition,firstYearAcademicCash:nitAcademicCash,
 refundableInstitute:nitRefundableInstitute,firstYearNonrefundableAcademic:nitAcademicCash-nitRefundableInstitute,
 firstYearHostelCash:nitHostelCash,refundableHostel:nitRefundableHostel,annualDiningAdvance:2*nitSemesterDiningAdvance,
 standardFirstYearCombinedCash:nitAcademicCash+nitHostelCash,
 fullTuitionRemissionFirstYearCombinedCash:nitAcademicCash+nitHostelCash-2*nitSemesterTuition
});
const nitNote='For 2026–27, the official odd/even semester schedules show ₹62,500 tuition plus other recurring academic charges in each semester, and ₹14,700 one-time institute charges including ₹3,500 refundable deposits. Standard first-year academic cash ₹160,200; displayed amount ₹156,700 excludes those refundable deposits. Hostel cash ₹68,000 includes ₹3,000 refundable hostel deposit and ₹42,000 dining advances, adjusted monthly by actual consumption. Combined standard cash ₹228,200; ₹103,200 with full tuition remission if eligible (SC/ST or qualifying family income below ₹1 lakh). Published two-thirds tuition remission for eligible ₹1–5 lakh family income gives approximately ₹144,867 combined first-year cash; confirm rounding and income proof with the institute. Income certificate dated on or after 1 April 2026 from a competent officer at least Tehsildar for this admission cycle; PwD is not assumed to automatically qualify for full remission. Check scholarship credits and actual institute payment due; books, equipment, travel and personal expenses are not included. The official 2026 admission used JEE Main/JoSAA/CSAB; confirm 2027 branches, eligibility and seat availability, with no current rank cutoff inferred.';
const nitProgrammes=[
 ['eee','Electrical and Electronics Engineering'],['ece','Electronics and Communication Engineering'],
 ['cse','Computer Science and Engineering'],['ce','Civil Engineering'],['me','Mechanical Engineering'],
 ['eie','Electronics and Instrumentation Engineering']
];
export const NAGALAND_ADMISSIONS=Object.freeze(nitProgrammes.map(([id,name])=>({
 id:'nit-nagaland-2026-btech-'+id,institution:'National Institute of Technology Nagaland, Chümoukedima',
 state:'Nagaland',country:'India',program:'B.Tech '+name,streams:['engineering'],
 year:'2026–27 historical fee schedule; confirm next intake',route:'2026 JEE Main / JoSAA / CSAB; no rank cutoff inferred',
 source:nitReporting+'#page=3',requirements:[],amount:nitCosts.firstYearNonrefundableAcademic,
 kind:'Standard first-year nonrefundable academic fees (2026–27; hostel and deposits separate)',
 components:nitCosts,additionalSources:[{url:nitBranches,label:'Official 2026 branch and admissions list'},{url:nitEven+'#page=2',label:'Even semester 2027 official fee circular'},{url:nitReporting+'#page=4',label:'Reporting charges and tuition remission annexure'}],
 note:nitNote
})));

const mitBranches=[['ce','Civil Engineering'],['cse','Computer Science and Engineering'],['ece','Electronics and Communication Engineering'],['ee','Electrical Engineering'],['me','Mechanical Engineering']];
const mitPG=[['ce-structural','Civil Engineering (Structural Engineering)'],['ce-geotechnical','Civil Engineering (Geotechnical Engineering)'],['ce-water','Civil Engineering (Water Resources Engineering)'],['ce-transport','Civil Engineering (Transportation Engineering)'],['ce-environmental','Civil Engineering (Environmental Engineering)'],['ece-vlsi','Electronics and Communication Engineering (Microelectronics and VLSI)'],['ece-signal','Electronics and Communication Engineering (Communication and Signal Processing)'],['cse','Computer Science and Engineering']];
const mitHostelCash=9000+8400;
const mitUGCosts=Object.freeze({annualTuition:28000,firstYearAcademicCash:35850+27400,refundableInstitute:3500,firstYearHostelCash:mitHostelCash,refundableHostel:600,annualMessAdvance:6000,firstYearCombinedCash:35850+27400+mitHostelCash});
const mitPGCosts=Object.freeze({annualTuition:30000,firstYearAcademicCash:39450+29500,refundableInstitute:5000,firstYearHostelCash:mitHostelCash,refundableHostel:600,annualMessAdvance:6000,firstYearCombinedCash:39450+29500+mitHostelCash});
const mitBase={institution:'Manipur Institute of Technology, Manipur University, Canchipur',state:'Manipur',country:'India',streams:['engineering'],year:'2026–27 historical fee schedule; confirm next intake'};
const mitHostelNote='Hostel is subject to availability; first-year hostel cash ₹17,400 includes ₹600 refundable hostel caution and ₹6,000 total mess advance, not full annual food cost. Books, transport, devices, additional living costs and application fee are separate. Confirm all 2027 terms and seat availability; no current admission cutoff inferred.';
const mitUGNote='Published 2026–27 standard first-year academic cash ₹63,250 including ₹3,500 refundable institute deposits; displayed ₹59,750 excludes them. Combined first-year academic and hostel cash ₹80,650. ';
const mitDirectNote='2026 direct-entry Class XII standard PCM route: 45% minimum aggregate; specified reserved categories 40%. Other published subject options for CSE/ECE/EE and allied vocational routes are not evaluated by this PCM filter. Positive JEE Main 2026 score is preferred; committee determines cutoff and remaining vacancies may use test in Physics and Mathematics. Historical application charge was ₹300 UR/OBC/EWS or ₹200 SC/ST/PwD, not included. ';
const mitLateralNote='Separate lateral-entry route into second year, not direct-entry Class XII. Published qualifying routes include an engineering diploma with 45% (40% for specified reserved categories), B.Sc. with that threshold and Mathematics at Class XII, and allied B.Voc./D.Voc. Verify recognized qualification and entrance/selection conditions. No direct-entry marks filter or admission rank is asserted. ';
const mitPGNote='2026 postgraduate rule: appropriate qualifying engineering degree with 6.5 CGPA, 60% marks or first class; GATE or institute selection test for vacancies. Verify specialization-specific prerequisite degree and next intake rules. The qualifying-degree mark is not a Class XII score and is not mapped to that filter. Academic cash ₹68,950 includes ₹5,000 refundable institute deposits; displayed ₹63,950 leaves them out. Combined academic and hostel cash ₹86,350. ';
function manUG([id,name],lateral=false){
 return {...mitBase,id:'mit-manipur-2026-btech-'+id+(lateral?'-lateral':''),program:'B.Tech '+name+(lateral?' (lateral entry)':''),
 route:lateral?'2026 diploma / B.Sc. / vocational lateral-entry route':'2026 JEE Main preference / institute vacancy test · PCM route',
 source:mitBrochure+(lateral?'#page=20':'#page=19'),requirements:lateral?[]:[{exam:'pcm',min:45,priorCycle:true}],
 amount:mitUGCosts.firstYearAcademicCash-mitUGCosts.refundableInstitute,
 kind:lateral?'First lateral-entry year nonrefundable academic fees (2026–27; hostel and deposits separate)':'First-year nonrefundable academic fees (2026–27; hostel and deposits separate)',
 components:mitUGCosts,additionalSources:[{url:mitBrochure+(lateral?'#page=17':'#page=15'),label:'Official admission eligibility'},{url:mitBrochure+'#page=16',label:'Official branches and selection'},{url:mitBrochure+'#page=21',label:'Separate hostel fees'}],
 note:(lateral?mitLateralNote:mitDirectNote)+(lateral?mitUGNote.replaceAll('first-year','first lateral-entry year'):mitUGNote)+mitHostelNote};
}
function manPG([id,name]){
 return {...mitBase,id:'mit-manipur-2026-mtech-'+id,program:'M.Tech '+name,route:'2026 GATE / institute test for vacancies',source:mitBrochure+'#page=21',requirements:[],
 amount:mitPGCosts.firstYearAcademicCash-mitPGCosts.refundableInstitute,kind:'First-year nonrefundable academic fees (2026–27; hostel and deposits separate)',components:mitPGCosts,
 additionalSources:[{url:mitBrochure+'#page=17',label:'Official postgraduate criteria and specializations'},{url:mitBrochure+'#page=18',label:'Official postgraduate selection'}],note:mitPGNote+mitHostelNote};
}
export const MANIPUR_ADMISSIONS=Object.freeze([...mitBranches.map(b=>manUG(b)),...mitBranches.map(b=>manUG(b,true)),...mitPG.map(manPG)]);
export const NORTHEAST_ADMISSIONS=Object.freeze([...NAGALAND_ADMISSIONS,...MANIPUR_ADMISSIONS]);
