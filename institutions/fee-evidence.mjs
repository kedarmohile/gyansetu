// Reviewed official observations, not institution availability or personal eligibility.
// Keep academic year and quota separate; never substitute a different campus/route.
const kleSource='https://www.kletech.ac.in/admission/domestic-admission/fee-structure';
const comedkSource='https://mail.comedk.org/uploads/Engineering-Final-Seat-Availability%20%26%20Fee-before-start-of-Round-1.%20Notified-on-14.07.2026.pdf#page=19';
const kle=[['Civil Engineering',112410,228000,228000],['Mechanical Engineering',112410,228000,228000],['Electronics & Communication Engineering',112410,304100,325000],['Computer Science and Engineering',112410,304100,400000],['Computer Science and Engineering (Artificial Intelligence)',112410,304100,325000],['Electrical & Electronics Engineering',112410,304100,304100],['Automation & Robotics',112410,228000,228000],['Biotechnology',112410,147000,147000],['Electronics Engineering (VLSI Design & Technology)',112410,304100,304100],['Architecture',116060,203000,203000]];
const degree=[['BCA',90000],['BBA',76000],['B.Com.',35000],['B.Com. with ACCA',75000],['BSc Fashion & Apparel Design',53000],['Integrated MCA',90000]];
const comedk=[['E065','KLE Technological University, Belagavi campus','Electrical & Electronics Engineering',200000,20000],['E065','KLE Technological University, Belagavi campus','Mechanical Engineering',160000,20000],['E066','KLE College of Engineering and Technology, Chikodi','AI & Data Science',215000,20000],['E066','KLE College of Engineering and Technology, Chikodi','Computer Science & Engineering',215000,20000],['E066','KLE College of Engineering and Technology, Chikodi','Civil Engineering',215000,20000],['E066','KLE College of Engineering and Technology, Chikodi','Mechanical Engineering',215000,20000],['E067','K.S. School of Engineering and Management, Bengaluru','AI & Data Science',215000,20000],['E067','K.S. School of Engineering and Management, Bengaluru','Computer Science & Engineering',215000,20000],['E068','K.S. Institute of Technology, Bengaluru','AI & Machine Learning',215000,20000],['E068','K.S. Institute of Technology, Bengaluru','Computer Science & Engineering',215000,20000],['E068','K.S. Institute of Technology, Bengaluru','Electronics & Communication Engineering',215000,20000]];
export const FEE_QUOTES=Object.freeze([
 ...kle.flatMap(([program,...amounts],i)=>amounts.map((amount,j)=>({id:'kle-'+i+'-'+j,institution:'KLE Technological University (university published schedule; confirm campus)',program,year:'2025-26',route:['KCET','COMEDK','Management'][j],amount,source:kleSource,kind:'published annual fee',state:'Karnataka'}))),
 ...degree.map(([program,amount],i)=>({id:'kle-degree-'+i,institution:'KLE Technological University (university published schedule; confirm campus)',program,year:'2025-26',route:'Published non-engineering fee',amount,source:kleSource,kind:'published annual fee',state:'Karnataka'})),
 ...comedk.map(([code,institution,program,tuition,other],i)=>({id:'comedk26-'+i,code,institution,program,year:'2026-27',route:'COMEDK Round 1 (14 July 2026)',tuition,other,amount:tuition+other,source:comedkSource,kind:'tuition + other fees',state:'Karnataka'}))
]);
export function getFeeQuote(id,records=FEE_QUOTES){return records.find(x=>x.id===id)||null}
export function filterFeeQuotes({year='',query=''}={},records=FEE_QUOTES){const q=query.trim().toLowerCase();return records.filter(x=>(!year||x.year===year)&&(!q||[x.institution,x.program,x.route,x.code,x.district].join(' ').toLowerCase().includes(q)))}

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
 return data;
}
