// Official 2026–27 fee schedules, reviewed 2026-12-31. Preserve scope and reconfirm next intake.
const root='https://nitpy.ac.in/assets/docs/academics/fees%20structure/2025/';
const btechFees=root+'B.Tech%202026%2027%20Consolidated.pdf';
const bedFees=root+'B.Sc.%20B.Ed.%2C%202026%20-%2027%20Consolidated.pdf';
const pgFees=root+'PG%20%26%20PhD%202026%20-%2027%20Consolidated.pdf';
const oddHostel='https://nitpy.ac.in/assets/docs/hostel/2026/Hostel%20Fee%20circular.pdf#page=2';
const evenHostel='https://www.nitpy.ac.in/assets/docs/hostel/2026/Hostel%20Fee%20Circular%20for%20All%20Students%20%28Even%20Semester%2C%20Academic%20Year%202026-27%29.pdf';
const evenAcademics='https://nitpy.ac.in/assets/pdf/announcement/2026/05/Fee%20circular%202026-27_even_semester.pdf';
const institute='https://nitpy.ac.in/institute';
const sharedNote='Karaikal campus only. The first-semester institute fee includes ₹5,500 refundable deposits; these are excluded from the comparable academic amount, but included in first-year cash. Hostel cash includes ₹4,000 refundable caution and the initial mess charges; confirm availability and subsequent mess adjustments. Bring a mattress, pillow and bucket for hostel stay as the institute provides basic furniture only; these items, books, travel, device costs, personal expenses and application payments are separate. Historical cohort evidence is not a 2027 quotation or an admission guarantee. Confirm eligibility, counselling and fee amounts directly before paying.';
function costs(first,second,annualTuition,waivedFirst,waivedSecond,odd,oddMess,partial=null){
 const firstYearAcademicCash=first+second,firstYearHostelCash=odd+32800;
 const fullTuitionRemissionFirstYearAcademicCash=waivedFirst+waivedSecond;
 return Object.freeze({annualTuition,firstSemesterAcademic:first,secondSemesterAcademic:second,
 firstYearAcademicCash,firstYearNonrefundableAcademic:firstYearAcademicCash-5500,refundableInstitute:5500,
 firstYearHostelCash,refundableHostel:4000,annualMessCharges:oddMess+20800,
 standardFirstYearCombinedCash:firstYearAcademicCash+firstYearHostelCash,
 fullTuitionRemissionFirstYearAcademicCash,fullTuitionRemissionFirstYearCombinedCash:fullTuitionRemissionFirstYearAcademicCash+firstYearHostelCash,
 ...(partial?{partialTuitionRemissionFirstYearAcademicCash:partial[0]+partial[1],partialTuitionRemissionFirstYearCombinedCash:partial[0]+partial[1]+firstYearHostelCash}:{})});
}
const groups={
 btech:{prefix:'B.Tech',streams:['engineering'],source:btechFees,scope:'original 2026–27 consolidated schedule',route:'2026 JEE Main / JoSAA / CSAB; no rank cutoff inferred',
 fees:costs(85200,72750,125000,22700,10250,32000,16000,[43533,31083]),evenPage:2,
 note:'Original 2026–27 domestic JoSAA/CSAB consolidated schedule: standard GEN/OBC/EWS family income above ₹5 lakh ₹85,200 + ₹72,750 academic cash (₹157,950). ₹1–5 lakh income ₹43,533 + ₹31,083; below ₹1 lakh or SC/ST/PwD ₹22,700 + ₹10,250, subject to accepted proof. Published hostel and mess first-year cash ₹64,800; combined cash ₹222,750 standard, ₹139,416 partial, ₹97,750 full remission. The later December even-semester circular expressly directs first-year B.Tech students to a separate new notice; its figures were not verified here. Use this original schedule for comparison, not as the payable balance. Check the newer first-year fee notice in Announcements before payment.',
 extra:[{url:'https://nitpy.ac.in/students/admission/btech',label:'Official B.Tech admissions'},{url:evenAcademics+'#page=4',label:'December circular directing students to updated first-year B.Tech notice'},{url:'https://www.nitpy.ac.in/announcement',label:'Official announcements: current B.Tech first-year notice'}]},
 bed:{prefix:'Integrated B.Sc. B.Ed.',streams:['sciences','arts'],source:bedFees,scope:'2026–27 schedule',route:'2026 NCET (NTA); confirm programme and counselling rules',
 fees:costs(43700,31250,40000,23700,11250,31600,15600),evenPage:2,
 note:'Standard first-year academic cash ₹74,950 (₹43,700 + ₹31,250); the published SC/ST/PwD tuition remission reduces this to ₹34,950. Hostel and mess cash ₹64,400; combined standard ₹139,350 and remission ₹99,350. The December circular confirms second-semester academic amounts. Check NCET paper combination and teacher education recognition requirements.',
 extra:[{url:evenAcademics+'#page=5',label:'Even-semester B.Sc. B.Ed. fee update'}]},
 mtech:{prefix:'M.Tech',streams:['engineering','research'],source:pgFees,scope:'2026–27 schedule',route:'2026 GATE / CCMT; qualifying engineering degree and branch-specific requirements apply; no cutoff inferred',
 fees:costs(57810,45360,70000,22810,10360,32900,16900),evenPage:1,
 note:'Standard academic first-year cash ₹103,170 (₹57,810 + ₹45,360); SC/ST/PwD tuition waiver reduces this to ₹33,170. Hostel and mess first-year cash ₹65,700; combined standard ₹168,870 and waiver ₹98,870. Verify eligible qualifying degree and programme intake; any additional self-support admission route has its own requirements and may not carry a scholarship.',
 extra:[]},
 msc:{prefix:'M.Sc',streams:['sciences','research'],source:pgFees,scope:'2026–27 schedule',route:'2026 JAM / CCMN; qualifying science degree and programme paper apply; no cutoff inferred',
 fees:costs(30310,17860,15000,22810,10360,32900,16900),evenPage:1,
 note:'Standard first-year academic cash ₹48,170 (₹30,310 + ₹17,860); SC/ST/PwD tuition waiver reduces this to ₹33,170. Hostel and mess first-year cash ₹65,700; combined standard ₹113,870 or waiver ₹98,870. Confirm the applicable JAM paper, qualifying degree and counselling.',
 extra:[]}
};
function rows(group,programmes){
 const g=groups[group];
 return programmes.map(([slug,program])=>({id:'nit-puducherry-2026-'+group+'-'+slug,institution:'National Institute of Technology Puducherry, Karaikal',state:'Puducherry',country:'India',
 program:g.prefix+' '+program,streams:g.streams,year:'2026–27 historical fee schedule; confirm next intake',route:g.route,
 source:g.source+'#page=1',requirements:[],amount:g.fees.firstYearNonrefundableAcademic,kind:'Standard first-year nonrefundable academic fees ('+g.scope+'; hostel and deposits separate)',
 components:g.fees,additionalSources:[{url:institute,label:'Official programme list and admission routes'},{url:oddHostel,label:'Odd-semester hostel and mess circular'},{url:evenHostel+'#page='+g.evenPage,label:'Even-semester hostel and mess circular'},...g.extra],
 note:g.note+' '+sharedNote}));
}
export const PUDUCHERRY_ADMISSIONS=Object.freeze([
 ...rows('btech',[['civil','Civil Engineering'],['cse','Computer Science and Engineering'],['eee','Electrical and Electronics Engineering'],['ece','Electronics and Communication Engineering'],['mechanical','Mechanical Engineering']]),
 ...rows('bed',[['chemistry','Chemistry'],['mathematics','Mathematics'],['physics','Physics']]),
 ...rows('mtech',[['cse','Computer Science and Engineering'],['vlsi','VLSI Design'],['power','Power Electronics'],['thermal','Thermal Engineering'],['structural','Structural Engineering – Resilience and Sustainability']]),
 ...rows('msc',[['chemistry','Chemistry'],['mathematics','Mathematics'],['physics','Physics']])
]);
