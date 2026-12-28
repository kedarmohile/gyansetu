// Reviewed 2026-12-28. Official 2027-28 academic charges only;
// no merit or domicile discount is silently applied.
const money=n=>'₹'+n.toLocaleString('en-IN');
const board=min=>[{exam:'board',min}];
const grad=min=>[{exam:'gradPercent',min}];
const suasFees='https://suas.ac.in/fee-structure/';
const suasCriteria='https://suas.ac.in/eligibility-criteria/';
const mbaPolicy='https://www.suas.ac.in/wp-content/uploads/2026/10/MBA-Admission-Policy-2027%E2%80%9328-%E2%80%93-Candidate-Admission-Policy-Guidelines.pdf#page=2';
const suas=(slug,program,streams,amount,requirements,note,mba=false)=>({
 id:'suas-2027-'+slug,institution:'Symbiosis University of Applied Sciences, Indore',state:'Madhya Pradesh',country:'India',program,streams,
 year:'2027-28',route:'Indian student · published academic rate',amount,kind:'Published academic fee for AY 2027-28',source:suasFees,requirements,
 additionalSources:[{url:suasCriteria,label:'Official entry criteria'},...(mba?[{url:mbaPolicy,label:'Approved MBA admission policy 2027-28'}]:[])],
 note:'Academic fee payable in two instalments; university caution money, hostel and hostel caution money are separate. Include travel, food and equipment in a full budget. No scholarship assumed. '+note
});
const mbaRequirements=[{exam:'board',min:60,partial:true},{exam:'gradPercent',min:60,partial:true},{exam:'cat',min:60,partial:true}];
const mbaNote='Current policy requires 60% in both Class XII and a recognised bachelor degree, plus a qualifying entrance result (CAT overall 60th percentile, not raw marks). Other listed exams have their own accepted score scale. Essays, interview and portfolio determine merit; free-ship consideration needs 80% both in XII and degree plus other conditions. Admission closure 20 May 2027 per the policy; check round dates.';
const bbaNote='Published eligibility specifies marks for Madhya Pradesh open and reserved categories; check exact route and selection conditions for your domicile rather than inferring an all-India board threshold.';
const btechNote='Verify the accepted group of qualifying Class XII subjects and admission test. The university publishes a subject-group marks rule, not a universal overall board threshold; no score equivalence is inferred.';
const base='https://www.iujharkhand.edu.in/programs/';
const parents='https://www.iujharkhand.edu.in/parent';
const calendar='https://iujharkhand.edu.in/admissions/admission-calendar';
const jh=(slug,program,streams,dom,non,admission,deposit,requirements,extra='',pg=false)=>({
 id:'iuj-2027-'+slug,institution:'The ICFAI University, Jharkhand, Ranchi',state:'Jharkhand',country:'India',program,streams,
 year:'2027-28',route:'Non-domicile · two semesters per academic year',amount:non*2,kind:'Published programme fee (non-domicile; two semesters)',source:base+(pg?'pgprograms/':'ugprograms/')+slug,requirements,
 additionalSources:[{url:parents,label:'Official programme and fee summary'},{url:calendar,label:'Official 2027 admission calendar'}],
 note:'Non-domicile semester amount '+money(non)+'; eligible domicile amount '+money(dom)+' per semester. Separate one-time admission '+money(admission)+' and refundable deposit '+money(deposit)+'; application, housing, meals, books and travel excluded. Programme-specific schedule and university general table may differ; obtain written fee confirmation before payment. For UG/PG the university calendar lists application 21 July, interviews from 26 July, admission fee by 4 August and semester fee 6 August 2027. Verify dates and scholarship conditions directly. '+extra
});
const screening='Screening and interview still apply.';
const law='The university assesses the best five Class XII subjects including English; 45% is the published threshold for that calculation. CLAT/LSAT results receive consideration; no overall-board or rank cutoff inferred.';
export const CENTRAL_ADMISSIONS=Object.freeze([
 ...[['bfsim','MBA Banking, Financial Services & Insurance Management'],['digital','MBA Digital Marketing'],['lscm','MBA Logistics & Supply Chain Management']].map(([id,p])=>suas('mba-'+id,p,['business','research'],655000,mbaRequirements,mbaNote,true)),
 ...[['bfsim','BBA Banking, Financial Services & Insurance Management',275000],['retail','BBA Retail & E-Commerce',275000],['media','BBA Digital Media & Marketing',275000],['lscm','BBA Logistics & Supply Chain Management',260000]].map(([id,p,a])=>suas('bba-'+id,p,['business'],a,[],bbaNote)),
 suas('mtech-csit','M.Tech Computer Science & Information Technology',['engineering','research'],100000,[{exam:'gradPercent',min:60,partial:true}],'Relevant engineering degree and GATE/university entrance or other applicable selection required; verify the specific reserved-category provisions.'),
 ...[['csit','B.Tech Computer Science & Information Technology',290000],['aiml','B.Tech Artificial Intelligence & Machine Learning',290000],['robotics','B.Tech Automation & Robotics',275000]].map(([id,p,a])=>suas('btech-'+id,p,['engineering'],a,[],btechNote)),
 suas('bsc-ds','B.Sc Data Science',['sciences','engineering'],200000,[],'Check the current Class XII and mathematics requirements; applicants without mathematics may need the prescribed bridge course.'),
 jh('btech','B.Tech (listed engineering branches)',['engineering'],35000,38000,20000,10000,[{exam:'board',min:45,partial:true}],'Requires passes in Mathematics, Physics, Chemistry and English as well as 45% aggregate. Branches include CSE, Data Science & AI, Mechanical, Mining and Computational Mathematics; confirm branch availability. '+screening),
 jh('bba','BBA',['business'],35000,38000,10000,5000,board(40),screening),
 jh('bba-business-analytics','BBA Business Analytics',['business'],35000,38000,10000,5000,board(40),screening),
 jh('bca','BCA',['engineering','sciences'],35000,38000,10000,5000,board(40),screening),
 jh('bca-cyber-security','BCA Cyber Security',['engineering','sciences'],35000,38000,10000,5000,board(40),screening),
 jh('bca-data-science-ai','BCA Data Science & AI',['engineering','sciences'],35000,38000,10000,5000,board(40),screening),
 jh('bcom-hons','B.Com (Hons)',['business'],15000,17000,5000,5000,board(50),screening),
 jh('bsc-actuarial-science','B.Sc Actuarial Science',['sciences','business'],33000,35000,5000,5000,[{exam:'board',min:40,partial:true}],'Mathematics must also be a qualifying subject. '+screening),
 jh('bba-llb-hons','BBA LLB (Hons) integrated',['law','business'],35000,38000,10000,5000,[],law),
 jh('ba-llb-hons','BA LLB (Hons) integrated',['law','arts'],35000,38000,10000,5000,[],law),
 jh('llb','LLB',['law'],37000,40000,10000,5000,[{exam:'gradPercent',min:45,partial:true}],'Confirm current Bar Council and university age, educational and category conditions; screening applies.'),
 jh('ba-economics-hons','BA Economics (Hons)',['arts','business'],15000,17000,5000,5000,board(50),screening),
 jh('ba-english-hons','BA English (Hons)',['arts'],15000,17000,5000,5000,[],'Published programme and general page differ on marks wording; verify directly. '+screening),
 jh('mca','MCA',['engineering','research'],25000,27500,10000,5000,[{exam:'gradPercent',min:50,partial:true}],'Mathematics in Class XII or degree is an additional condition. '+screening,true),
 jh('mba','MBA',['business','research'],60000,66000,10000,5000,grad(45),screening,true),
 jh('llm-one-year','LLM (one year)',['law','research'],35000,40000,10000,5000,[{exam:'gradPercent',min:55,partial:true}],'A qualifying law degree is required; verify the degree route and eligibility. '+screening,true)
]);
