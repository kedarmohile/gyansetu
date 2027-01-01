import {NATIONAL_FEE_QUOTES,NATIONAL_COST_RECORDS} from './national-fee-evidence-2027.mjs?v=20261227-2';
export {NATIONAL_COST_RECORDS};
import {GOA_FEE_QUOTES} from './goa-fees.mjs?v=20261224-1';
// Reviewed official observations, not institution availability or personal eligibility.
// Keep academic year and quota separate; never substitute a different campus/route.
const kleSource='https://www.kletech.ac.in/admission/domestic-admission/fee-structure';
const comedkSource='https://mail.comedk.org/uploads/Engineering-Final-Seat-Availability%20%26%20Fee-before-start-of-Round-1.%20Notified-on-14.07.2026.pdf#page=19';
const kle=[['Civil Engineering',112410,228000,228000],['Mechanical Engineering',112410,228000,228000],['Electronics & Communication Engineering',112410,304100,325000],['Computer Science and Engineering',112410,304100,400000],['Computer Science and Engineering (Artificial Intelligence)',112410,304100,325000],['Electrical & Electronics Engineering',112410,304100,304100],['Automation & Robotics',112410,228000,228000],['Biotechnology',112410,147000,147000],['Electronics Engineering (VLSI Design & Technology)',112410,304100,304100],['Architecture',116060,203000,203000]];
const degree=[['BCA',90000],['BBA',76000],['B.Com.',35000],['B.Com. with ACCA',75000],['BSc Fashion & Apparel Design',53000],['Integrated MCA',90000]];
const comedk=[['E065','KLE Technological University, Belagavi campus','Electrical & Electronics Engineering',200000,20000],['E065','KLE Technological University, Belagavi campus','Mechanical Engineering',160000,20000],['E066','KLE College of Engineering and Technology, Chikodi','AI & Data Science',215000,20000],['E066','KLE College of Engineering and Technology, Chikodi','Computer Science & Engineering',215000,20000],['E066','KLE College of Engineering and Technology, Chikodi','Civil Engineering',215000,20000],['E066','KLE College of Engineering and Technology, Chikodi','Mechanical Engineering',215000,20000],['E067','K.S. School of Engineering and Management, Bengaluru','AI & Data Science',215000,20000],['E067','K.S. School of Engineering and Management, Bengaluru','Computer Science & Engineering',215000,20000],['E068','K.S. Institute of Technology, Bengaluru','AI & Machine Learning',215000,20000],['E068','K.S. Institute of Technology, Bengaluru','Computer Science & Engineering',215000,20000],['E068','K.S. Institute of Technology, Bengaluru','Electronics & Communication Engineering',215000,20000]];
export const FEE_QUOTES=Object.freeze([
 ...GOA_FEE_QUOTES,
 ...NATIONAL_FEE_QUOTES,
 ...kle.flatMap(([program,...amounts],i)=>amounts.map((amount,j)=>({id:'kle-'+i+'-'+j,institution:'KLE Technological University (university published schedule; confirm campus)',program,year:'2025-26',route:['KCET','COMEDK','Management'][j],amount,source:kleSource,kind:'published annual fee',state:'Karnataka'}))),
 ...degree.map(([program,amount],i)=>({id:'kle-degree-'+i,institution:'KLE Technological University (university published schedule; confirm campus)',program,year:'2025-26',route:'Published non-engineering fee',amount,source:kleSource,kind:'published annual fee',state:'Karnataka'})),
 ...comedk.map(([code,institution,program,tuition,other],i)=>({id:'comedk26-'+i,code,institution,program,year:'2026-27',route:'COMEDK Round 1 (14 July 2026)',tuition,other,amount:tuition+other,source:comedkSource,kind:'tuition + other fees',state:'Karnataka'}))
]);
export function getFeeQuote(id,records=FEE_QUOTES){return records.find(x=>x.id===id)||null}
export function filterFeeQuotes({year='',query=''}={},records=FEE_QUOTES){const q=query.trim().toLowerCase();return records.filter(x=>(!year||x.year===year)&&(!q||[x.institution,x.program,x.route,x.code,x.district,x.state].join(' ').toLowerCase().includes(q)))}

const FRA_SOURCE='https://ay26-27.mahafraportal.org/ssi_prp_25/admin/reports/ajax/get_report_ajax.php?district=all&institute=&sub_type=ENGG&type=HT';
export async function fetchFRAFees(fetcher=fetch){
 const response=await fetcher('https://raw.githubusercontent.com/kedarmohile/gyansetu/fee-evidence-data/fra-fees.json');
 if(!response.ok)throw Error('Fee snapshot unavailable');
 const data=await response.json(),seen=new Set();
 if(data.schema!==1||data.academicYear!=='2026-27'||data.source!==FRA_SOURCE||!/^\d{4}-\d{2}-\d{2}$/.test(data.observed)||!Array.isArray(data.rows)||data.rows.length<250||data.rows.length>3000)throw Error('Invalid fee snapshot');
 for(const r of data.rows){
  if(!/^fra26-[a-z0-9]{4,12}$/.test(r.id)||seen.has(r.id)||r.source!==FRA_SOURCE||r.year!==data.academicYear||r.state!=='Maharashtra'||!Number.isSafeInteger(r.amount)||r.amount<=0||r.amount>10000000||![r.institution,r.program,r.route,r.district].every(v=>typeof v==='string'&&v.length>0&&v.length<300)||!((r.tuition===null&&r.other===null)||(Number.isSafeInteger(r.tuition)&&Number.isSafeInteger(r.other)&&r.tuition>=0&&r.other>=0&&r.tuition+r.other===r.amount)))throw Error('Invalid fee quote');
  seen.add(r.id);
 }
 return {...data,rows:data.rows.filter(r=>/\p{L}/u.test(r.institution)),excludedInvalidNames:data.rows.filter(r=>!/\p{L}/u.test(r.institution)).length};
}

const COMEDK_SOURCE='https://comedk.org/uploads/Engineering-Final-Seat-Availability%20%26%20Fee-before-start-of-Round-1.%20Notified-on-14.07.2026.pdf';
export async function fetchCOMEDKFees(fetcher=fetch){
 const response=await fetcher('https://raw.githubusercontent.com/kedarmohile/gyansetu/comedk-fee-data/comedk-fees.json');
 if(!response.ok)throw Error('COMEDK snapshot unavailable');
 const d=await response.json(), seen=new Set(), totals=[0,0,0], pageSet=new Set();
 if(d.schema!==1||d.source!==COMEDK_SOURCE||d.academicYear!=='2026-27'||d.noticeDate!=='2026-07-14'||d.round!==1||d.inputType!=='pdf'||!(/^[a-f0-9]{64}$/).test(d.inputSha256)||d.pageCount!==51||d.seatTotal!==24576||!Array.isArray(d.records)||d.records.length!==d.rowCount||d.rowCount<500||d.rowCount>3000)throw Error('Invalid COMEDK snapshot');
 for(const r of d.records){
   const fields=[r.institution,r.program,r.route];
   if(!/^E\d{3}$/.test(r.code)||!(/^[A-Z][A-Z0-9]{1,5}$/).test(r.courseCode)||r.id!=='comedk-2026-27-2026-07-14-'+r.code+'-'+r.courseCode||seen.has(r.id)||r.year!==d.academicYear||r.noticeDate!==d.noticeDate||r.state!=='Karnataka'||r.round!==1||r.currency!=='INR'||r.period!=='year'||!Number.isSafeInteger(r.page)||r.page<1||r.page>51||r.source!==COMEDK_SOURCE+'#page='+r.page||fields.some(v=>typeof v!=='string'||!v.trim()||v.length>300)||[r.amount,r.tuition,r.other,r.seats,r.gmSeats,r.kkrSeats].some(n=>!Number.isSafeInteger(n)||n<0||n>10000000)||r.tuition<=0||r.amount!==r.tuition+r.other||r.seats<=0||r.seats!==r.gmSeats+r.kkrSeats)throw Error('Invalid COMEDK record');
   seen.add(r.id);pageSet.add(r.page);totals[0]+=r.seats;totals[1]+=r.gmSeats;totals[2]+=r.kkrSeats;
 }
 if(pageSet.size!==51||totals[0]!==24576||totals[1]!==20837||totals[2]!==3739)throw Error('Incomplete COMEDK snapshot');
 return {...d,records:d.records.map(r=>({...r,note:'Dated COMEDK Round 1 annual fee, not current seat availability. Skill-lab, university and living expenses may be extra.'}))};
}
export function combineFeeQuotes({fra=[],comedk=[]}={}){
 return [...FEE_QUOTES.filter(r=>!comedk.length||!r.id.startsWith('comedk26-')),...fra,...comedk];
}


