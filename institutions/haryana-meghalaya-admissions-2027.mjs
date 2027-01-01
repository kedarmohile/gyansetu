// Reviewed 2026-12-31. AY 2027-28 fee table, not a promise of future-year charges.
// Programme pages still labelled 2026 supply prior-cycle criteria only. Subject-specific
// averages cannot be compared with the explorer's overall board percentage: leave such
// numeric rules empty rather than mistakenly excluding a student.
const mru='https://manavrachna.edu.in/mru/academics/';
const mruFee='https://manavrachna.edu.in/mru/admissions/fee-structure';
const mruProcess='https://manavrachna.edu.in/admissions/online-admission-process';
const mrnat='https://manavrachna.edu.in/admissions/mrnat';
const prior=(exam,min,partial=false)=>[{exam,min,priorCycle:true,...(partial?{partial:true}:{})}];
const currentBoard=min=>[{exam:'board',min,partial:true}];
const btechNote='Check the prescribed subject-group and five-subject averages; do not use overall Class XII percentage as a substitute. Confirm the 2027 selection route and all individual subjects.';
const cseNote='Published programme criteria: 60% in the prescribed Physics, Mathematics, English and permitted fourth-subject aggregate, plus 60% across specified five subjects. '+btechNote;
const meNote='Published programme criteria: at least 55% in English, Physics, Chemistry and Mathematics and at least 55% across five subjects. '+btechNote;
const bbaNote='Published programme criteria: 50% across five qualifying subjects including English. Use that precise subject set to check directly, not an arbitrary overall board percentage; confirm 2027 criteria and selection.';
const bcaNote='Published programme criteria: 50% across English and the four highest remaining subjects; any stream. Confirm the 2027 rule directly.';
const route='MRNAT / qualifying examination / other accepted test; verify programme-specific selection';
function m(id,program,streams,fees,page,requirements,note,selection=route){
 const [installmentOne,installmentTwo]=fees;
 return {id:'mru-faridabad-2027-'+id,institution:'Manav Rachna University, Faridabad',country:'India',state:'Haryana',program,streams,year:'2027-28 fee schedule; confirm selection criteria',route:selection,source:mruFee,amount:installmentOne+installmentTwo,kind:'Published annual institutional charges (2027-28, two instalments)',requirements,components:{firstInstallment:installmentOne,secondInstallment:installmentTwo},additionalSources:[{url:mru+page,label:'Official programme details; confirm 2027 criteria'},{url:mruProcess,label:'Official application process'},{url:mrnat,label:'MRNAT 2027, official sample paper and dates'}],note:'The published instalments include the listed tuition, development, university and applicable resource/partner charges. Do not extrapolate the first year across the whole degree. Hostel, meals, transport, books, equipment and additional payment demands require separate confirmation. '+note};
}
const nluFee='https://nlumeg.ac.in/content?q=fees-structure';
const nluAdmission='https://nlumeg.ac.in/content?q=undergradaute-admissions';
function nlu(id,program,streams,domicile){
 const amount=domicile?50000:189500;
 return {id:'nlu-meghalaya-'+id+'-'+(domicile?'domicile':'non-domicile'),institution:'National Law University Meghalaya, Shillong',country:'India',state:'Meghalaya',program,streams,year:domicile?'2026 onward domicile fee schedule; 2026-27 entry route, confirm next intake':'Published fee schedule reviewed 2026-12-31; 2026-27 entry route, confirm next intake',route:domicile?'Meghalaya domicile · 2026 MEG UAT (prior cycle)':'Non-domicile · 2026 CLAT university counselling (prior cycle)',source:nluFee,amount,kind:'Published annual academic charges (hostel and refundable deposit separate)',requirements:[],components:{annualAcademicFee:amount,annualHostelFee:88000,refundableCautionFee:25000,publishedTotalWithHostelAndCaution:amount+113000},additionalSources:[{url:nluAdmission,label:'Official undergraduate admission conditions'},{url:'https://nlumeg.ac.in/assets/docs/prospectus2026.pdf#page=6',label:'2026 transition and domicile rules'},{url:'https://nlumegadm.samarth.edu.in/',label:'University admission portal'}],note:'Fully residential programme: the official table separately lists ₹88,000 annual hostel and ₹25,000 refundable caution charge. The displayed academic amount is not the overall cash requirement. '+(domicile?'Domicile schedule applies from 2026 onwards; Meghalaya domicile certificate required.':'Non-domicile Indian schedule. In 2026, applicants used CLAT scores and university-run counselling; do not assume the same arrangement for 2027.')+' Recheck the current entry notification, personal interview, fees and seat availability.'};
}
export const HARYANA_MEGHALAYA_ADMISSIONS=Object.freeze([
 m('cse','B.Tech Computer Science and Engineering',['engineering'],[185900,119900],'btech-computer-science-engineering',[],cseNote),
 m('cse-aiml','B.Tech CSE (AI and Machine Learning)',['engineering'],[223250,126750],'btech-cse-hons-with-specialization-in-ai-ml',[],cseNote),
 m('cse-cyber','B.Tech CSE (Cyber Security and Threat Intelligence)',['engineering'],[213900,119900],'undergraduate',[],'Confirm precise cyber-security specialization and entry rules.'),
 m('cse-ai-cloud','B.Tech CSE (AI and Cloud Computing)',['engineering'],[223250,126750],'undergraduate',[],'Confirm the exact specialization, partner terms and selection requirements.'),
 m('cse-kalvium','B.Tech CSE (Software Product Engineering, Kalvium)',['engineering'],[251250,151750],'btech-cse-ai-software-product-engineering-kalvium',[],cseNote+' The programme page specifies KNET and in-person interview.','KNET and interview · confirm 2027 intake'),
 m('bca-fintech','BCA (AI and FinTech)',['engineering','sciences'],[152000,68000],'bca-in-fintech',[],bcaNote),
 m('bca-cloud','BCA (AI and Cloud Applications)',['engineering','sciences'],[152000,68000],'bca-with-cloud-computing',[],bcaNote),
 m('ece','B.Tech Electronics and Communication Engineering',['engineering'],[133700,78700],'undergraduate',[],'Confirm regular ECE offering, available seats, subject-group marks and selection rules.'),
 m('ece-vlsi','B.Tech ECE (VLSI Design and Verification)',['engineering'],[167000,89500],'btech-electronics-and-communication-engineering-with-specialization-in-vlsi',[],'Published programme page specifies 55% in prescribed four subjects and 60% in five subjects. '+btechNote),
 m('me','B.Tech Mechanical Engineering',['engineering'],[133700,78700],'undergraduate',[],'Confirm regular Mechanical Engineering programme availability and academic selection.'),
 m('me-smart','B.Tech Mechanical Engineering (Smart Manufacturing and Automation)',['engineering'],[167000,89500],'btech-mechanical-engineering-with-specialization-in-smart-manufacturing-and-automation',[],meNote),
 m('me-ev','B.Tech Mechanical Engineering (Electric Vehicle Technology)',['engineering'],[167000,89500],'btech-in-mechanical-engineering-with-specialization-in-electrical-vehicle-technology',[],meNote),
 m('robotics','B.Tech Robotics and Artificial Intelligence',['engineering'],[167000,89500],'btech-robotics-artificial-intelligence-engineering',[],'Verify individual science and mathematics subjects, qualifying marks and selection.'),
 m('bba-finance','BBA (Finance and Accounts / Financial Markets)',['business'],[132000,92400],'bba-finance-accounts-with-specialization-in-financial-markets-tradingtaxation-invest-4-edu',[],bbaNote),
 m('bba-enterprise','BBA (Entrepreneurship and Family Business)',['business'],[132000,92400],'bba-entrepreneurship-and-family-business',[],'Confirm qualifying marks, English requirement and 2027 selection directly.'),
 m('bba-global-ops','BBA (Global Operations Management)',['business'],[132000,92400],'bba-global-operations-management',[],'Verify qualifying marks, English requirement and selection.'),
 m('bba-ai','BBA (Artificial Intelligence)',['business'],[132000,92400],'undergraduate',[],'Confirm specialization and programme-specific academic eligibility.'),
 m('bba-analytics','BBA (Business Analytics)',['business'],[153000,98400],'bba-business-analytics',[],'Verify qualifying marks and selection directly.'),
 m('bba-digital','BBA (AI and Digital Business)',['business'],[153000,98400],'undergraduate',[],'Confirm this exact named programme availability, partner terms and entry rules.'),
 m('mba-analytics','MBA (Business Analytics)',['business','research'],[237900,155900],'post-graduate',[],'Check recognized bachelor degree, accepted management test and selection; do not infer CAT cutoffs from fee evidence.'),
 m('mba-grant','MBA (Business Analytics, Grant Thornton Bharat)',['business','research'],[237900,155900],'post-graduate',[],'Confirm partner curriculum, bachelor degree requirement and accepted management test.'),
 m('mtech-cse','M.Tech Computer Engineering',['engineering','research'],[94100,51100],'post-graduate',[],'Confirm eligible degree/branch and any required GATE or institution test.'),
 m('mtech-ece','M.Tech Electronics and Communication (Embedded and VLSI)',['engineering','research'],[94100,51100],'post-graduate',[],'Confirm eligible degree/branch and any required GATE or institution test.'),
 m('mtech-me','M.Tech Mechanical Engineering',['engineering','research'],[94100,51100],'post-graduate',[],'Confirm eligible degree/branch and any required GATE or institution test.'),
 m('bed','B.Ed.',['arts','research'],[88000,61000],'bachelor-of-education-bed',[],'Published qualification permits specified bachelor/master degrees with 50%, or science/mathematics engineering qualifications with 55%; check exact alternative qualification and NCTE approval.'),
 m('itep-ba','ITEP BA B.Ed.',['arts'],[88000,61000],'itep-ba-bed',currentBoard(50),'2027-28 programme page specifies Class XII 50% aggregate with English, and mandatory NCET. Marks alone are only a partial check.','NCET 2027 mandatory'),
 m('itep-bsc','ITEP B.Sc B.Ed.',['sciences','arts'],[88000,61000],'itep-bsc-bed',currentBoard(50),'2027-28 programme page specifies Class XII 50% aggregate in science (medical or non-medical), English and mandatory NCET.','NCET 2027 mandatory'),
 m('ba-llb','BA LLB (Hons.) Integrated',['law','arts'],[154000,104000],'ba-llb-hons',[],'Verify academic marks, English and accepted law entrance examination directly.'),
 m('bba-llb','BBA LLB (Hons.) Integrated',['law','business'],[142000,97000],'bba-llb-hons',[],'Published programme criteria: 50% across five qualifying subjects with English. Check correct subject set and 2027 selection.'),
 m('llb','LLB (three years)',['law','research'],[109000,75000],'llb-course',prior('gradPercent',50),'Published programme page states recognized bachelor degree in any stream with 50% aggregate; historical rule only. Confirm current law entry and selection.'),
 m('llm','LLM (one year)',['law','research'],[117500,81500],'post-graduate',[],'Confirm recognized LLB, eligible law qualification, admission test and specializations.'),
 ...[true,false].flatMap(domicile=>[
  nlu('ba-llb','BA (Policy Science) LLB (Hons.)',['law','arts'],domicile),
  nlu('bba-llb','BBA (FinTech) LLB (Hons.)',['law','business'],domicile),
  nlu('bsc-llb','B.Sc (Data Science) LLB (Hons.)',['law','sciences'],domicile)
 ])
]);
