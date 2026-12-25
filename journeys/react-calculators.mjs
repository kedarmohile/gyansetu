import {careerCashflow, evidenceFor, ECONOMICS_FIELDS} from './career-economics.mjs';
import {hourPlan,PILOT_HOUR_ROUTES,HOUR_FIELDS,HOUR_REFERENCES} from './pilot-hour-building.mjs';

export function calculatorComponents(React){
 const {createElement:h,Fragment,useState}=React;
 const links=(text,url,key)=>h('a',{href:url,target:'_blank',rel:'noopener noreferrer',key},text);
 function CareerEconomics({profileId,lang}){
  const t=(en,mr,hi)=>lang==='mr'?mr:lang==='hi'?hi:en;
  const [values,setValues]=useState({});const [result,setResult]=useState(null);const [invalid,setInvalid]=useState(false);
  const fmt=n=>new Intl.NumberFormat(lang==='mr'?'mr-IN':lang==='hi'?'hi-IN':'en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
  function calculate(){try{setResult(careerCashflow(values));setInvalid(false)}catch{setResult(null);setInvalid(true)}}
  const vals=result?[
   [t('Peak cash needed','कमाल रोख गरज','अधिकतम नकद जरूरत'),fmt(result.peak)],
   [t('Funding gap after savings','बचतीनंतर निधीची कमतरता','बचत के बाद धन की कमी'),fmt(result.gap)],
   [t('Monthly surplus after bills and debt','खर्च व कर्जानंतर शिल्लक','खर्च और कर्ज के बाद बचत'),fmt(result.surplus)],
   [t('Stress: 3 months more, 20% lower income','ताण: ३ महिने अधिक, २०% कमी उत्पन्न','तनाव: 3 महीने अधिक, 20% कम आय'),fmt(result.stressGap)+' / '+fmt(result.stressSurplus)],
   [t('Indicative months to recover net outlay','निव्वळ खर्च भरून निघण्याचे महिने','शुद्ध खर्च की भरपाई के अनुमानित महीने'),result.recovery===null?t('No positive surplus','शिल्लक नाही','धन शेष नहीं'):String(result.recovery)]]:[];
  const records=evidenceFor(profileId);
  return h(Fragment,null,h('h3',null,t('Your financial runway: training to income','आर्थिक नियोजन: प्रशिक्षण ते उत्पन्न','आर्थिक योजना: प्रशिक्षण से आय तक')),
   h('p',null,t('Enter written quotes and your household figures in INR. Leave unknown values blank until verified; enter 0 only for an expense that does not apply. Estimates stay on this page.','लेखी शुल्क आणि कुटुंबाचे खर्च रुपयांत भरा. अज्ञात रक्कम रिकामी ठेवा; लागू नसल्यासच ० भरा.','लिखित शुल्क और परिवार के खर्च रुपये में भरें। अज्ञात राशि खाली रखें; केवल लागू न होने पर 0 भरें।')),
   h('div',{className:'economics-grid'},...ECONOMICS_FIELDS.map(([key,en,mr,hi])=>h('label',{key,className:'economics-field',htmlFor:'economics-'+key},h('span',null,t(en,mr,hi)),h('input',{id:'economics-'+key,type:'number',min:0,step:['months','delay','paidMonths'].includes(key)?1:.01,inputMode:'decimal',value:values[key]??'',onChange:e=>{setValues(v=>({...v,[key]:e.target.value}));setResult(null);setInvalid(false)}})))),
   h('button',{type:'button',className:'action',onClick:calculate},t('Calculate funding gap','निधीची कमतरता मोजा','धन की कमी की गणना करें')),
   h('div',{className:'economics-results','aria-live':'polite'},invalid?h('p',null,t('Complete all fields with nonnegative numbers; paid months cannot exceed training months, and durations must be whole months (0–240).','सर्व रकमा भरा; विद्यावेतनाचे महिने प्रशिक्षणापेक्षा अधिक नसावेत. पूर्ण महिने (०–२४०) भरा.','सभी राशियाँ भरें; वजीफा अवधि प्रशिक्षण से अधिक न हो। पूरे महीने (0–240) भरें.')):null,...vals.map(([a,b])=>h('article',{className:'progression-card',key:a},h('h4',null,a),h('strong',null,b)))),
   h('p',null,t('Assumptions: one-time costs paid first; grant received upfront; stipend paid in final training months. Income is after tax or operating costs. Recovery excludes interest beyond entered repayment, future inflation and unexpected costs. Not a loan approval, salary promise or advice to borrow. Confirm written offers first.','गृहीतके: सुरुवातीला एकरकमी खर्च व अनुदान; शेवटच्या प्रशिक्षण महिन्यांत विद्यावेतन. हे कर्ज मंजुरी किंवा उत्पन्नाची हमी नाही.','मान्यताएँ: एकमुश्त लागत और अनुदान शुरुआत में; अंतिम प्रशिक्षण महीनों में वजीफा। यह ऋण मंजूरी या आय की गारंटी नहीं है.')),
   records.length?h(Fragment,null,h('h4',null,t('Official fee and income references — do not auto-fill estimates','अधिकृत शुल्क व उत्पन्न संदर्भ (इंग्रजी)','आधिकारिक शुल्क और आय संदर्भ (अंग्रेज़ी)')),...records.map(e=>h('article',{className:'progression-card',key:e.title},h('h4',null,e.title),h('p',null,e.detail),links(t('Open official reference','अधिकृत संदर्भ','आधिकारिक संदर्भ'),e.url)))):null)
 }
 function HourBuilding(){
  const [values,setValues]=useState({current:'250',target:'1500'}),[currency,setCurrency]=useState('INR'),[work,setWork]=useState('unknown'),[touched,setTouched]=useState(false);
  const plan=hourPlan({...values,work});
  const fmt=x=>new Intl.NumberFormat('en-IN',{style:'currency',currency,maximumFractionDigits:0}).format(x);
  return h(Fragment,null,h('h3',null,'After your CPL: build hours, earn and qualify for work'),h('p',null,'Choose the country in which you can legally fly and work, not simply the cheapest licence. Get written training, conversion and hiring conditions. A 1,500-hour target applies to the standard US airplane ATP pathway, not all countries.'),
   ...PILOT_HOUR_ROUTES.map(([title,body,url])=>h('details',{className:'record',key:title},h('summary',null,title),h('p',null,body),links('Source / provider',url))),
   h('p',null,...HOUR_REFERENCES.map(([name,url])=>h(Fragment,{key:name},links(name,url),' · '))),
   h('h3',null,'Compare earning hours with buying hours'),h('p',null,'Example: 250 → 1,500 hours = 1,250 hours left. At 60 actual loggable hours/month, allow 21 flying months plus delays. These are scenarios, not promised employment, pay or airline eligibility. Enter one currency consistently.'),
   h('p',null,h('label',{htmlFor:'hour-currency'},'Currency '),h('select',{id:'hour-currency',value:currency,onChange:e=>{setCurrency(e.target.value);setTouched(true)}},...['INR','USD','GBP','EUR','SGD','CAD','AUD','ZAR'].map(c=>h('option',{key:c,value:c},c)))),
   h('p',null,h('label',{htmlFor:'hour-work'},'Paid flight work eligibility '),h('select',{id:'hour-work',value:work,onChange:e=>{setWork(e.target.value);setTouched(true)}},h('option',{value:'unknown'},'No / not verified'),h('option',{value:'confirmed'},'I have verified work authorization and a viable paid role'))),
   h('div',{className:'progression-grid'},...HOUR_FIELDS.map(([key,label])=>h('div',{key},h('label',{htmlFor:'hour-'+key},label),h('input',{type:'number',min:0,step:'any',id:'hour-'+key,inputMode:'decimal',value:values[key]??'',onChange:e=>{setValues(v=>({...v,[key]:e.target.value}));setTouched(true)}})))),
   h('p',{'aria-live':'polite'},plan?'Hours remaining: '+plan.remaining+' · Flying months: '+plan.months+' · Total months incl. delays: '+plan.elapsed+' · Paid hours: '+Math.round(plan.paidHours)+' · Rental hours: '+Math.round(plan.rentalHours)+' · Gross outlay: '+fmt(plan.gross)+' · Gross earnings: '+fmt(plan.income)+' · Net outlay before actual taxes: '+fmt(plan.net):touched?'Enter all non-negative values; target must be at least current hours, monthly hours must be positive, and paid hours require confirmed work eligibility.':'Fill all fields, including zero for confirmed non-applicable costs.'),
   h('p',null,'Keep a signed and backed-up logbook, rating/medical expiry register, training invoices and monthly actual-versus-planned hours. Compare paid flight hours and paid ground hours separately; wages here count only entered flight pay. Check actual tax, licensing, employer and aircraft requirements before making financial commitments.'))
 }
 return {CareerEconomics,HourBuilding}
}
