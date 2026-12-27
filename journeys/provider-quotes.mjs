import {QUOTE_ITEMS} from './provider-quote-data.mjs';
const tr=(en,mr,hi)=>({en,mr,hi});
const common={
 base:tr('Quoted base fee / cost (exclude loan principal)','मूळ लेखी शुल्क / खर्च (कर्जाची मूळ रक्कम वगळा)','लिखित मूल शुल्क / लागत (ऋण मूलधन छोड़ें)'),
 living:tr('Other living and travel, not counted above','वरील रकमेबाहेरील निर्वाह व प्रवास','ऊपर नहीं गिने गए अन्य निवास और यात्रा'),
 other:tr('Other non-refundable extras and reserve','इतर न परतणारे खर्च व राखीव रक्कम','अन्य गैर-वापसी खर्च और आरक्षित राशि'),
 deposit:tr('Refundable deposits (cash blocked)','परत मिळणारी अनामत (अडकणारी रक्कम)','वापसी योग्य जमा (अटकी नकदी)')
};
const localized=(v,lang)=>v[lang]||v.en;
export function quoteRows(profileId,lang='en'){
 const items=QUOTE_ITEMS[profileId];if(!items)return [];
 return [['base',common.base],...items.map((v,i)=>['extra'+i,v]),['living',common.living],['other',common.other],['deposit',common.deposit]].map(([key,value])=>({key,label:localized(value,lang)}));
}
export function quoteTotals(values,profileId){
 const rows=quoteRows(profileId);
 if(!rows.length)return null;
 const amounts={};
 for(const {key} of rows){
  const raw=values?.[key];if(raw===null||raw===undefined||String(raw).trim()==='')return null;
  if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(String(raw).trim()))return null;
  const cents=Math.round(Number(raw)*100);if(!Number.isSafeInteger(cents)||cents<0)return null;
  amounts[key]=cents;
 }
 const deposit=amounts.deposit,expense=Object.entries(amounts).filter(([k])=>k!=='deposit').reduce((sum,[,v])=>sum+v,0);
 return {expense:expense/100,cash:(expense+deposit)/100,extras:(expense-amounts.base)/100,deposit:deposit/100};
}
export function compareQuotes(a,b,id){
 const first=quoteTotals(a,id),second=quoteTotals(b,id);
 return {first,second,difference:first&&second?Math.round((second.cash-first.cash)*100)/100:null};
}
export function createProviderQuote(React){
 const h=React.createElement;
 return function ProviderQuote({profileId,lang}){
  const pick=(en,mr,hi)=>localized(tr(en,mr,hi),lang);
  const [values,setValues]=React.useState(()=>({a:{},b:{}}));
  const rows=quoteRows(profileId,lang);if(!rows.length)return null;
  const {first,second,difference}=compareQuotes(values.a,values.b,profileId);
  const fmt=n=>new Intl.NumberFormat(lang==='mr'?'mr-IN':lang==='hi'?'hi-IN':'en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n);
  const labelA=pick('Option A','पर्याय अ','विकल्प अ'),labelB=pick('Option B','पर्याय ब','विकल्प ब');
  const totals=(label,result)=>h('article',{className:'progression-card'},h('h4',null,label),
   result?h('dl',null,...[
    [pick('Estimated expenses','अंदाजित खर्च','अनुमानित खर्च'),result.expense],
    [pick('Extras above quoted amount','मूळ शुल्कापेक्षा अतिरिक्त','मूल शुल्क के ऊपर अतिरिक्त'),result.extras],
    [pick('Cash needed with refundable deposit','अनामत धरून रोख गरज','जमा सहित नकद जरूरत'),result.cash]
   ].flatMap(([k,v])=>[h('dt',{key:k+'d'},k),h('dd',{key:k+'v'},fmt(v))])):h('p',null,pick('Incomplete — fill every row (0 only if included or not applicable).','अपूर्ण — प्रत्येक रक्कम भरा (समाविष्ट किंवा लागू नसल्यासच ०).','अधूरा — हर राशि भरें (शामिल या लागू न होने पर ही 0).')));
  return h('details',{className:'record',id:'provider-quote-compare'},
   h('summary',null,pick('Compare two real written quotes — hidden costs','दोन लेखी खर्चपत्रके तुलना करा — अतिरिक्त खर्च','दो लिखित शुल्क प्रस्तावों की तुलना — छिपे खर्च')),
   h('div',{className:'record-body'},
   h('p',null,pick('Use the same full course or business period for both options. Enter only amounts not already included in the base fee; use INR after currency conversion. These prompts are not published fees or mandatory purchases. No data is sent or saved.','दोन्ही पर्यायांसाठी संपूर्ण अभ्यासक्रम किंवा व्यवसायाचा समान कालावधी घ्या. मूळ शुल्कात नसलेल्याच रकमा, चलन रूपांतरानंतर रुपयांत भरा. हे प्रकाशित शुल्क किंवा अनिवार्य खरेदी नाही. माहिती पाठवली किंवा साठवली जात नाही.','दोनों विकल्पों में पूरे पाठ्यक्रम या व्यवसाय की समान अवधि लें। मूल शुल्क में शामिल न की गई रकम ही रुपये में भरें। ये प्रकाशित शुल्क या अनिवार्य खरीद नहीं हैं। डेटा भेजा या सहेजा नहीं जाता।')),
   ...rows.map(({key,label})=>h('div',{key,className:'progression-card'},
    h('h4',null,label),
    h('div',{className:'economics-grid'},...['a','b'].map(side=>h('label',{key:side,className:'economics-field'},
     h('span',null,side==='a'?labelA:labelB),
     h('input',{type:'number',min:0,step:'0.01',inputMode:'decimal',value:values[side][key]??'',id:'quote-'+side+'-'+key,'aria-label':(side==='a'?labelA:labelB)+' — '+label,
      onChange:e=>setValues(old=>({...old,[side]:{...old[side],[key]:e.target.value}}))})))))),
   h('div',{className:'progression-grid','aria-live':'polite'},totals(labelA,first),totals(labelB,second)),
   difference!==null?h('p',{'aria-live':'polite'},pick('Cash difference (B minus A): ','रोख फरक (ब वजा अ): ','नकद अंतर (ब घटा अ): ')+fmt(difference)):null,
   h('button',{type:'button',className:'action alt',onClick:()=>setValues({a:{},b:{}})},pick('Clear quotes','खर्चपत्रके साफ करा','प्रस्ताव साफ करें')),
   h('p',null,pick('Confirm the provider’s year, approval and inclusions, refund terms, training completion conditions and payment schedule before committing. Lower cash cost does not establish better quality.','संस्थेचे वर्ष, मान्यता, समाविष्ट खर्च, परतावा, प्रशिक्षण पूर्ण होण्याच्या अटी व हप्ते तपासा. कमी खर्च म्हणजे चांगली गुणवत्ता असे नाही.','संस्था का वर्ष, मान्यता, शामिल खर्च, वापसी नियम, प्रशिक्षण पूरा करने की शर्तें और भुगतान कार्यक्रम जाँचें। कम नकद लागत बेहतर गुणवत्ता की गारंटी नहीं है।'))));
 };
}
