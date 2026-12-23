import {costFactors,factorsToEstimate,FACTOR_KEYS,COST_SOURCES} from './cost-factors.mjs';
const t=(en,mr,hi)=>({en,mr,hi});
const labels=[
 t('Tuition per term (₹)','प्रति सत्र शिक्षण शुल्क (₹)','प्रति सत्र शिक्षण शुल्क (₹)'),
 t('Terms per year','वर्षातील सत्रे','प्रति वर्ष सत्र'),
 t('Rent or hostel per month (₹)','मासिक भाडे किंवा वसतिगृह (₹)','मासिक किराया या छात्रावास (₹)'),
 t('Months charged per year','वर्षातील शुल्काचे महिने','वर्ष में शुल्क के महीने'),
 t('Food per day (₹)','दररोज भोजन (₹)','प्रतिदिन भोजन (₹)'),
 t('Days paying for food per year','वर्षातील भोजनाचे दिवस','वर्ष में भोजन के दिन'),
 t('Daily return bus/train fare (₹)','रोजचे ये-जा भाडे (₹)','दैनिक आने-जाने का किराया (₹)'),
 t('Attendance travel days per year','वर्षातील प्रवासाचे दिवस','वर्ष में यात्रा के दिन'),
 t('Monthly travel pass (₹)','मासिक प्रवास पास (₹)','मासिक यात्रा पास (₹)'),
 t('Pass months per year','वर्षातील पासचे महिने','वर्ष में पास के महीने'),
 t('Return fare per home visit (₹)','प्रति घरभेट ये-जा भाडे (₹)','प्रति घर यात्रा आने-जाने का किराया (₹)'),
 t('Home visits per year','वर्षातील घरभेटी','वर्ष में घर यात्राएँ')
];
export function renderCostFactors(container,lang,months,onApply){
 const L=x=>x[lang]||x.en,el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n};
 const form=el('div'),grid=el('div');grid.className='fee-grid';const fields={};
 container.replaceChildren(el('h2',L(t('Calculate costs from actual rates','प्रत्यक्ष दरांवरून खर्च मोजा','वास्तविक दरों से खर्च निकालें'))),el('p',L(t('Enter written college/hostel quotes and actual bus or train fares. Enter 0 only when the expense genuinely does not apply. This replaces five amounts in the full-course budget below; all other expenses remain editable.','महाविद्यालय/वसतिगृहाचे लेखी दर व प्रत्यक्ष बस/रेल्वे भाडे भरा. खर्च लागू नसल्यासच ० भरा. खालील बजेटमधील पाच रकमा बदलतात; बाकी खर्च बदलता येतात.','कॉलेज/छात्रावास के लिखित दर और वास्तविक बस/रेल किराया भरें। खर्च लागू न हो तभी 0 भरें। नीचे के बजट की पाँच रकमें बदलेंगी; बाकी खर्च संपादन योग्य हैं।'))));
 const select=el('select');for(const [key,caption] of [['daily',t('Pay per trip','प्रति प्रवास भाडे','प्रति यात्रा किराया')],['pass',t('Monthly concession pass','मासिक सवलत पास','मासिक रियायती पास')]]){const o=el('option',L(caption));o.value=key;select.append(o)}
 const mode=el('label',L(t('Travel payment method','प्रवास भरणा पद्धत','यात्रा भुगतान तरीका')));mode.append(select);grid.append(mode);
 FACTOR_KEYS.forEach((k,i)=>{const label=el('label',L(labels[i])),input=el('input');input.type='number';input.min='0';input.step='1';input.inputMode='numeric';input.value='';fields[k]={input,label};label.append(input);grid.append(label)});
 const toggle=()=>{for(const k of ['roundTripFare','attendanceDays','passMonthly','passMonths']){const hidden=select.value==='daily'?k.startsWith('pass'):!k.startsWith('pass');fields[k].label.hidden=hidden;fields[k].label.style.display=hidden?'none':'';fields[k].input.disabled=hidden}};select.addEventListener('change',toggle);toggle();
 const button=el('button',L(t('Apply actual rates to my budget','माझ्या बजेटमध्ये प्रत्यक्ष दर लागू करा','मेरे बजट में वास्तविक दर लगाएँ')));button.type='button';const status=el('p');status.setAttribute('role','status');
 button.addEventListener('click',()=>{try{const f=costFactors(Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.input.value])),select.value);onApply(factorsToEstimate(f,Number(months())));status.textContent=L(t('Rates applied. Review the expense breakdown below.','दर लागू झाले. खाली खर्च तपासा.','दर लागू हुए। नीचे खर्च की सूची देखें।'))}catch{status.textContent=L(t('Complete every applicable field with a valid amount.','लागू सर्व रकमा वैध स्वरूपात भरा.','हर लागू फ़ील्ड में सही राशि भरें।'))}});
 const links=el('details'),summary=el('summary',L(t('Official fee, travel and scholarship references','अधिकृत शुल्क, प्रवास व शिष्यवृत्ती संदर्भ','आधिकारिक फीस, यात्रा व छात्रवृत्ति संदर्भ')));links.append(summary);const ul=el('ul');for(const [title,url] of COST_SOURCES){const li=el('li'),a=el('a',title);a.href=url;li.append(a);ul.append(li)}links.append(ul);
 form.append(grid,button,status,links);container.append(form);
}
