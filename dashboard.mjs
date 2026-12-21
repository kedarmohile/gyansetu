import {PROFILES} from './knowledge/catalog.mjs';
import {SOURCES} from './knowledge/sources.mjs';
import {validSnapshot} from './ticketing/metrics-policy.mjs';
const copy={
mr:{tag:"ज्ञान, संधी आणि प्रगती.",title:"उपक्रमाची प्रगती",intro:"मोफत मार्गदर्शन, शिक्षण व संधी यासाठीचा समुदाय उपक्रम.",paths:"मार्गदर्शनाचे पर्याय",sources:"माहितीचे संदर्भ",languages:"भाषा","impact-title":"समुदायाची प्रगती","impact-status":"उपक्रम सुरू आहे. पुरेशी आणि गोपनीयता जपणारी एकत्रित माहिती मिळाल्यानंतर प्रगती प्रकाशित केली जाईल.",reported:"एकत्रित प्रगती अहवाल — ",requests:"नोंदलेल्या विनंत्या","resolved-label":"सोडविलेल्या विनंत्या",privacy:"व्यक्तिगत तिकीट क्रमांक, प्रश्न, संपर्क किंवा ओळख दर्शवणारी माहिती सार्वजनिक केली जात नाही.",start:"मार्गदर्शन सुरू करा",credit:"Shantiniketan Education Society — ज्ञानसेतू हा समुदायाच्या प्रगतीसाठी मोफत उपक्रम आहे.",owner:"मालकाचे डॅशबोर्ड स्वतंत्र व खाजगी आहे."},
hi:{tag:"ज्ञान, अवसर और प्रगति।",title:"पहल की प्रगति",intro:"निःशुल्क मार्गदर्शन, शिक्षा और अवसरों के लिए सामुदायिक पहल।",paths:"मार्गदर्शन के रास्ते",sources:"जानकारी के स्रोत",languages:"भाषाएँ","impact-title":"समुदाय की प्रगति","impact-status":"पहल शुरू हो गई है। पर्याप्त और गोपनीयता-सुरक्षित सामूहिक जानकारी उपलब्ध होने पर प्रगति प्रकाशित होगी।",reported:"सामूहिक प्रगति रिपोर्ट — ",requests:"दर्ज अनुरोध","resolved-label":"सुलझाए गए अनुरोध",privacy:"व्यक्तिगत टिकट, सवाल, संपर्क या पहचान की जानकारी सार्वजनिक नहीं होती।",start:"मार्गदर्शन शुरू करें",credit:"Shantiniketan Education Society — ज्ञानसेतु समुदाय की प्रगति के लिए निःशुल्क पहल है।",owner:"मालिक का डैशबोर्ड अलग और निजी है।"},
en:{tag:"Knowledge, Opportunity and Progress.",title:"Community progress",intro:"A free community initiative for practical guidance, education and opportunity.",paths:"Guidance pathways",sources:"Knowledge references",languages:"Languages","impact-title":"Community outcomes","impact-status":"Public reporting will begin when enough privacy-safe aggregate data is available. Individual requests remain private.",reported:"Aggregate progress report — ",requests:"Registered requests","resolved-label":"Resolved requests",privacy:"Individual ticket IDs, questions, contact details and identifying information are never published.",start:"Start guided help",credit:"Powered by Shantiniketan Education Society — a free initiative for community progress.",owner:"The owner dashboard is separate and private."}
};
let lang=new URL(location.href).searchParams.get("lang");if(!copy[lang])lang="mr";let snapshot=null;
function render(){
  document.documentElement.lang=lang;const c=copy[lang];
  for(const [key,value] of Object.entries(c)){const el=document.getElementById(key);if(el)el.textContent=value;}
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));
  document.getElementById("start").href="guide.html?lang="+lang;
  document.getElementById("path-count").textContent=String(PROFILES.length);
  document.getElementById("sources-count").textContent=String(Object.keys(SOURCES).length);
  const valid=snapshot&&snapshot.state==="reported";
  document.getElementById("impact-stats").hidden=!valid;
  if(valid){document.getElementById("impact-status").textContent=c.reported+snapshot.period;document.getElementById("total").textContent=snapshot.requests;document.getElementById("resolved-card").hidden=snapshot.resolved===null;document.getElementById("resolved").textContent=snapshot.resolved||"";}
}
document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>{lang=b.dataset.lang;render();}));
render();
fetch("./public-progress.json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).then(s=>{if(validSnapshot(s)){snapshot=s;render();}}).catch(()=>{});
